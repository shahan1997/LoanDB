import { type NextRequest, NextResponse } from "next/server";

export async function POST(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const { id } = params;

    await new Promise((resolve) => setTimeout(resolve, 250));

    console.log(`[API] Escalating borrower ${id} to Credit Committee`);

    return NextResponse.json({
      success: true,
      message: "Successfully escalated to Credit Committee",
    });
  } catch (error) {
    console.error("Escalate API error:", error);
    return NextResponse.json(
      { error: "Failed to escalate to Credit Committee" },
      { status: 500 }
    );
  }
}
