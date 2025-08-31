import { type NextRequest, NextResponse } from "next/server";

export async function POST(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const { id } = params;

    await new Promise((resolve) => setTimeout(resolve, 200));

    console.log(`[API] Requesting documents for borrower ${id}`);

    return NextResponse.json({
      success: true,
      message: "Documents requested successfully",
    });
  } catch (error) {
    console.error("Request documents API error:", error);
    return NextResponse.json(
      { error: "Failed to request documents" },
      { status: 500 }
    );
  }
}
