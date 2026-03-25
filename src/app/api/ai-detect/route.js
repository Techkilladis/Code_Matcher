import { NextResponse } from "next/server";
import { GoogleGenerativeAI } from "@google/generative-ai";

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);

export async function POST(req) {
  try {
    const { text } = await req.json();
    const origin = new URL(req.url).origin;

    // --- 1. RUN TASKS IN PARALLEL (Saves Time!) ---
    // We fire both requests at once instead of waiting for one to finish
    const [plagiarismResponse, aiResponse] = await Promise.all([
      // Fetch from your existing plagiarism route
      fetch(`${origin}/api/plagiarism`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text }),
      }).then((res) => res.json()),

      // Run the local Gemini AI Detection logic
      detectAIContent(text)
    ]);

    // --- 2. COMPILE THE FINAL REPORT ---
    const finalReport = {
      aiProbability: aiResponse.aiProbability,
      aiReasoning: aiResponse.reasoning,
      webPlagiarismScore: plagiarismResponse.plagiarismScore || 0,
      sources: plagiarismResponse.sources || [],
      verdict: calculateFinalVerdict(aiResponse.aiProbability, plagiarismResponse.plagiarismScore),
      analysis: plagiarismResponse.analysis || "Scan complete."
    };

    return NextResponse.json(finalReport);
  } catch (error) {
    console.error("Master Detection Error:", error);
    return NextResponse.json({ 
      error: "Unified scan failed",
      aiProbability: 50,
      webPlagiarismScore: 0 
    }, { status: 500 });
  }
}

// --- HELPER: AI DETECTION LOGIC ---
async function detectAIContent(text) {
  try {
    const model = genAI.getGenerativeModel({ model: "gemini-2.5-flash" });
    const prompt = `
      Analyze this code for AI markers (perfect formatting, variable naming like 'res', 'temp', 'data').
      Code: ${text}
      Respond ONLY with JSON: {"aiProbability": <0-100>, "reasoning": "<1 sentence>"}
    `;
    const result = await model.generateContent(prompt);
    const responseText = result.response.text().replace(/```json|```/g, "").trim();
    return JSON.parse(responseText);
  } catch (e) {
    return { aiProbability: 50, reasoning: "AI detection service error." };
  }
}

// --- HELPER: FINAL VERDICT LOGIC ---
function calculateFinalVerdict(ai, web) {
  if (web > 70) return "Confirmed Plagiarism (Web Match)";
  if (ai > 80) return "Highly Likely AI Generated";
  if (ai > 50 || web > 30) return "Suspicious Content";
  return "Likely Authentic";
}