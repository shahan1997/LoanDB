import { type NextRequest, NextResponse } from "next/server";

export async function POST(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const { id } = params;

    await new Promise((resolve) => setTimeout(resolve, 200));

    console.log(`[API] Sending borrower ${id} to valuer`);

    return NextResponse.json({
      success: true,
      message: "Valuer notified successfully",
    });
  } catch (error) {
    console.error("Send to valuer API error:", error);
    return NextResponse.json(
      { error: "Failed to send to valuer" },
      { status: 500 }
    );
  }
}
