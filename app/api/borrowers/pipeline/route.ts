import { NextResponse } from "next/server";
import { mockApiData } from "@/lib/api";

export async function GET() {
  try {
    await new Promise((resolve) => setTimeout(resolve, 100));

    const safeResponse = {
      new: mockApiData.pipeline?.new || [],
      in_review: mockApiData.pipeline?.in_review || [],
      approved: mockApiData.pipeline?.approved || [],
    };

    return NextResponse.json(safeResponse);
  } catch (error) {
    console.error("Pipeline API error:", error);
    return NextResponse.json(
      {
        new: [],
        in_review: [],
        approved: [],
      },
      { status: 500 }
    );
  }
}
