import { NextResponse } from 'next/server';
import { GoogleGenerativeAI } from '@google/generative-ai';

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);

export async function POST(req) {
  try {
    const { imageBase64, mimeType } = await req.json();
    const base64Data = imageBase64.split(',')[1];

    const model = genAI.getGenerativeModel({ model: "gemini-2.5-flash" });
    
    const prompt = "You are a highly precise OCR system. Extract the handwritten code or pseudocode from this image. Preserve all formatting, indentation, and logic exactly as written. Output strictly the raw code without any markdown formatting, backticks, or conversational text.";
    
    const imagePart = {
      inlineData: { data: base64Data, mimeType: mimeType }
    };

    const result = await model.generateContent([prompt, imagePart]);
    const response = await result.response;
    
    return NextResponse.json({ extractedCode: response.text().trim() });
  } catch (error) {
    console.error("OCR API Error:", error);
    return NextResponse.json({ error: "Failed to extract text from image" }, { status: 500 });
  }
}