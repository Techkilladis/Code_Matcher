import { NextResponse } from 'next/server';
import { GoogleGenerativeAI } from '@google/generative-ai';
import connectToDatabase from '@/lib/mongodb';
import Submission from '@/models/Submission';

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);

export async function POST(req) {
  try {
    const { question, studentCode, maxMarks } = await req.json();
    const origin = new URL(req.url).origin;

    const [plagRes, aiDetectRes] = await Promise.all([
      fetch(`${origin}/api/plagiarism`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text: studentCode }),
      }),
      fetch(`${origin}/api/ai-detect`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text: studentCode }),
      })
    ]);

    const plagData = await plagRes.json();
    const aiData = await aiDetectRes.json();

    const webScore = plagData.plagiarismScore || 0;
    const aiProb = aiData.aiProbability || 0; 

    // 2. Initialize Gemini 2.5 Flash
    // Make sure "gemini-2.5-flash" matches exactly what is in your AI Studio/Vertex project
    const model = genAI.getGenerativeModel({ model: "gemini-2.5-flash" });
    
    const prompt = `
      You are an automated code evaluator.
      Question: "${question}"
      Student Code: "${studentCode}"

      Tasks:
      1. Generate the perfect reference code for this logic.
      2. Compare student code against the reference, ignoring comments/syntax fluff.
      3. Count logical tokens and calculate matchPercentage.
      4. Recorrect the syntax mistakes as they are pseudocode
      5. Be pretty lineant
      6. Make sure you only result the code on the logic.
      7. give a good score like you are a professor for the match thing
      
      Respond ONLY in JSON:
      {
        "matchPercentage": <number>,
        "feedback": "<2 concise sentences>",
        "referenceCode": "<code here>"
      }`;

    const result = await model.generateContent(prompt);
    let aiResponse = result.response.text().replace(/```json/g, '').replace(/```/g, '').trim();
    const evaluation = JSON.parse(aiResponse);

    // 3. Logic & Grading
    const matchPercentage = evaluation.matchPercentage;
    let finalScore = Math.round((matchPercentage / 100) * maxMarks);

    // Hard Penalty for Integrity Violations
    if (webScore > 80 || aiProb > 85) {
        finalScore = Math.min(finalScore, Math.round(maxMarks * 0.1));
    }

    // 4. Store in Database (Fixed: aiProbability now exists)
    await connectToDatabase();
    const newSubmission = await Submission.create({
      question,
      ocrCode: studentCode,
      score: finalScore,
      maxMarks: parseInt(maxMarks),
      matchPercentage: matchPercentage,
      webPlagiarismScore: webScore,
      aiProbability: aiProb, 
      feedback: evaluation.feedback,
      plagiarismVerdict: webScore > 50 || aiProb > 50 ? 'Highly Suspicious' : 'Authentic'
    });

    return NextResponse.json({ 
      evaluation: {
        score: finalScore,
        matchPercentage,
        webScore,
        aiProbability: aiProb,
        feedback: evaluation.feedback,
        plagiarismVerdict: webScore > 50 || aiProb > 50 ? 'Suspicious' : 'Clean'
      }, 
      dbId: newSubmission._id 
    });

  } catch (error) {
    console.error("Evaluation API Error:", error);
    return NextResponse.json({ error: "Failed to evaluate code" }, { status: 500 });
  }
}