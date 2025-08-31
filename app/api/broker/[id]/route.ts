import { type NextRequest, NextResponse } from "next/server";
import { mockApiData } from "@/lib/api";

export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const { id } = params;

    await new Promise((resolve) => setTimeout(resolve, 100));

    return NextResponse.json(mockApiData.brokerInfo);
  } catch (error) {
    console.error("Broker info API error:", error);
    return NextResponse.json(
      { error: "Failed to fetch broker information" },
      { status: 500 }
    );
  }
}
