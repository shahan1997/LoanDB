import { type NextRequest, NextResponse } from "next/server";

export async function POST(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const { id } = params;

    await new Promise((resolve) => setTimeout(resolve, 300));

    console.log(`[API] Approving loan for borrower ${id}`);

    return NextResponse.json({
      success: true,
      message: "Loan approved successfully",
    });
  } catch (error) {
    console.error("Approve loan API error:", error);
    return NextResponse.json(
      { error: "Failed to approve loan" },
      { status: 500 }
    );
  }
}
