import { NextRequest, NextResponse } from "next/server";
import { ragAnalyzePhone } from "@/lib/rag-pipeline";

export async function POST(req: NextRequest) {
  try {
    const { phoneNumber } = await req.json();

    if (!phoneNumber || typeof phoneNumber !== "string") {
      return NextResponse.json({ error: "phoneNumber is required" }, { status: 400 });
    }

    const result = await ragAnalyzePhone(phoneNumber.trim());
    return NextResponse.json(result);
  } catch (err) {
    console.error("/api/analyze-phone error:", err);
    return NextResponse.json({ error: "Analysis failed" }, { status: 500 });
  }
}
