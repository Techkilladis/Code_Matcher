import { NextResponse } from "next/server";

export async function POST(req) {
  try {
    const { text } = await req.json();

    if (!text || text.length < 50) {
      return NextResponse.json(
        { error: "Text too short to scan (min 50 chars)." },
        { status: 400 },
      );
    }

    const response = await fetch("https://api.gowinston.ai/v1/plagiarism", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${process.env.WINSTON_API_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        text: text,
        include_sources: true, // This gives you the URLs of where it found the matches
      }),
    });

    // ... inside your POST function after the fetch call
    const data = await response.json();

    // THIS IS THE MOST IMPORTANT LINE FOR DEBUGGING:
    console.log(
      "DEBUG: Full API Response Object:",
      JSON.stringify(data, null, 2),
    );

    // Update your return to be more flexible with naming
    return NextResponse.json({
      plagiarismScore: data.score || data.plagiarism_score || data.percent || 0,
      verdict:
        (data.score || 0) > 30 ? "Highly Suspicious" : "Likely Authentic",
      analysis:
        data.score > 0 ? "Match found in web database." : "No matches found.",
      sources: data.sources || [],
    });
  } catch (error) {
    console.error("API Error:", error.message);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
