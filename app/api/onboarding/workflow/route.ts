import { NextResponse } from "next/server";
import { mockApiData } from "@/lib/api";

export async function GET() {
  try {
    await new Promise((resolve) => setTimeout(resolve, 80));

    return NextResponse.json(mockApiData.onboardingWorkflow);
  } catch (error) {
    console.error("Onboarding workflow API error:", error);
    return NextResponse.json(
      { error: "Failed to fetch onboarding workflow" },
      { status: 500 }
    );
  }
}
