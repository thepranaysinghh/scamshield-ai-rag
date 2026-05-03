import { NextRequest, NextResponse } from "next/server";
import { ragAnalyzeMessage } from "@/lib/rag-pipeline";

export async function POST(req: NextRequest) {
  try {
    const { message } = await req.json();

    if (!message || typeof message !== "string" || message.trim().length < 5) {
      return NextResponse.json({ error: "message is required (min 5 chars)" }, { status: 400 });
    }

    const result = await ragAnalyzeMessage(message.trim());
    return NextResponse.json(result);
  } catch (err) {
    console.error("/api/analyze-message error:", err);
    return NextResponse.json({ error: "Analysis failed" }, { status: 500 });
  }
}
