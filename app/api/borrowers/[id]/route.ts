import { type NextRequest, NextResponse } from "next/server";
import { mockApiData } from "@/lib/api";

export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const { id } = params;

    await new Promise((resolve) => setTimeout(resolve, 150));

    const borrowerDetail =
      mockApiData.borrowerDetails[
        id as keyof typeof mockApiData.borrowerDetails
      ];

    if (!borrowerDetail) {
      return NextResponse.json(
        { error: "Borrower not found" },
        { status: 404 }
      );
    }

    // Ensure safe structure with default empty array for ai_flags
    const safeResponse = {
      ...borrowerDetail,
      ai_flags: borrowerDetail.ai_flags || [],
    };

    return NextResponse.json(safeResponse);
  } catch (error) {
    console.error("Borrower detail API error:", error);
    return NextResponse.json(
      {
        error: "Failed to fetch borrower details",
        ai_flags: [],
      },
      { status: 500 }
    );
  }
}
