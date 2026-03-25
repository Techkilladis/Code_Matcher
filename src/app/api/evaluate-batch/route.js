import { NextResponse } from 'next/server';
import { GoogleGenerativeAI } from '@google/generative-ai';

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);

export async function POST(req) {
  try {
    const { pdfBase64, question, maxMarks } = await req.json();

    const model = genAI.getGenerativeModel({ 
      model: "gemini-2.5-flash",
      // We give the AI a persona that prioritizes partial marks
      systemInstruction: "You are an encouraging Professor. You extract handwritten code. Even if syntax is slightly wrong, you award marks for correct logic, algorithms, and keywords (like if, for, while). Never return 0 if there is a valid attempt."
    });

    const prompt = `
      EXAM QUESTION: "${question}"
      MAX MARKS: ${maxMarks}

      YOUR EVALUATION PROTOCOL:
      1. First, internally determine the correct logic for this question.
      2. Analyze every page of the PDF (1 Page = 1 Student).
      3. OCR the handwriting carefully.
      4. Compare the student's logic to the correct logic.
      5. Award marks based on: 
         - 40% for correct approach/algorithm.
         - 40% for correct logic flow.
         - 20% for syntax/keywords.
      
      OUTPUT ONLY A JSON ARRAY:
      [{"studentId": 1, "score": 45, "webScore": 10}]
    `;

    const result = await model.generateContent([
      { inlineData: { data: pdfBase64.split(",")[1], mimeType: "application/pdf" } },
      prompt
    ]);

    const rawText = result.response.text().trim();
    const jsonMatch = rawText.match(/\[[\s\S]*\]/);
    
    if (!jsonMatch) throw new Error("AI response was not in JSON format.");
    
    let students = JSON.parse(jsonMatch[0]);

    // Ensure scores are treated as numbers, not strings
    const validatedResults = students.map(s => ({
      ...s,
      score: Math.min(maxMarks, Number(s.score) || 0),
      webScore: Number(s.webScore) || 0
    }));

    return NextResponse.json({ results: validatedResults });
  } catch (error) {
    console.error("Batch Error:", error);
    return NextResponse.json({ error: "Evaluation failed. Try again." }, { status: 500 });
  }
}