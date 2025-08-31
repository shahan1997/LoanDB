export const mockApiData = {
  pipeline: {
    new: [
      {
        id: "1",
        name: "Sarah Dunn",
        loan_type: "Home Loan",
        amount: 300000,
        status: "Renew",
      },
      {
        id: "3",
        name: "Lisa Carter",
        loan_type: "Home Loan",
        amount: 450000,
        status: "New",
      },
    ],
    in_review: [
      {
        id: "2",
        name: "Alan Matthews",
        loan_type: "Personal Loan",
        amount: 20000,
        status: "In Review",
      },
    ],
    approved: [],
  },
  borrowerDetails: {
    "1": {
      id: "1",
      name: "Sarah Dunn",
      email: "sarah.dunn@example.com",
      phone: "(355)123-4557",
      loan_amount: 300000,
      status: "In Review",
      employment: "At Tech Company",
      income: 120000,
      existing_loan: 240000,
      credit_score: 720,
      source_of_funds: "Declared",
      risk_signal: "Missing Source of Funds declaration",
      ai_flags: [
        "Income Inconsistent with Bank statements",
        "High Debt-to-Income Ratio detected",
      ],
    },
    "2": {
      id: "2",
      name: "Alan Matthews",
      email: "alan.matthews@example.com",
      phone: "(555)987-6543",
      loan_amount: 20000,
      status: "In Review",
      employment: "Freelance Consultant",
      income: 65000,
      existing_loan: 0,
      credit_score: 680,
      source_of_funds: "Savings Account",
      risk_signal: "Low credit score for loan amount",
      ai_flags: ["Irregular income pattern", "Limited credit history"],
    },
    "3": {
      id: "3",
      name: "Lisa Carter",
      email: "lisa.carter@example.com",
      phone: "(444)555-7890",
      loan_amount: 450000,
      status: "New",
      employment: "Senior Manager",
      income: 150000,
      existing_loan: 180000,
      credit_score: 750,
      source_of_funds: "Investment Portfolio",
      risk_signal: "High loan-to-income ratio",
      ai_flags: ["Complex investment portfolio", "Multiple income sources"],
    },
  },
  brokerInfo: {
    name: "Robert Turner",
    deals: 16,
    approval_rate: "75%",
    pending: 7660,
  },
  onboardingWorkflow: {
    steps: [
      "Deal Intake",
      "IDV & Credit Check",
      "Document Upload",
      "AI Validation",
      "Credit Committee",
      "Approval & Docs",
      "Funder Syndication",
    ],
  },
};

export async function getBorrowerPipeline() {
  try {
    console.log("Fetching borrower pipeline from API...");
    const response = await fetch("/api/borrowers/pipeline");
    console.log("Pipeline API response status:", response.status);

    if (!response.ok) {
      console.error("Pipeline API failed with status:", response.status);
      throw new Error(`Failed to fetch borrower pipeline: ${response.status}`);
    }

    const data = await response.json();
    console.log("Pipeline API data received:", data);

    const safeData = {
      new: data?.new || [],
      in_review: data?.in_review || [],
      approved: data?.approved || [],
    };

    console.log("Pipeline safe data structure:", safeData);
    return safeData;
  } catch (error) {
    console.error("getBorrowerPipeline error:", error);
    console.log("Using fallback mock data for pipeline");
    return {
      new: mockApiData.pipeline?.new || [],
      in_review: mockApiData.pipeline?.in_review || [],
      approved: mockApiData.pipeline?.approved || [],
    };
  }
}

export async function getBorrowerDetail(id: string) {
  try {
    console.log("Fetching borrower detail for ID:", id);
    const response = await fetch(`/api/borrowers/${id}`);
    console.log("Borrower detail API response status:", response.status);

    if (!response.ok) {
      console.error("Borrower detail API failed with status:", response.status);
      throw new Error(`Failed to fetch borrower detail: ${response.status}`);
    }

    const data = await response.json();
    console.log("Borrower detail API data received:", data);

    const safeData = {
      ...data,
      ai_flags: data?.ai_flags || [],
    };

    return safeData;
  } catch (error) {
    console.error("getBorrowerDetail error:", error);
    console.log("Using fallback mock data for borrower detail");
    const mockDetail =
      mockApiData.borrowerDetails[
        id as keyof typeof mockApiData.borrowerDetails
      ];
    if (mockDetail) {
      return {
        ...mockDetail,
        ai_flags: mockDetail.ai_flags || [],
      };
    }
    throw error;
  }
}

export async function getBrokerInfo(id: string) {
  try {
    console.log("Fetching broker info for ID:", id);
    const response = await fetch(`/api/broker/${id}`);
    console.log("Broker info API response status:", response.status);

    if (!response.ok) {
      console.error("Broker info API failed with status:", response.status);
      throw new Error(`Failed to fetch broker info: ${response.status}`);
    }

    const data = await response.json();
    console.log("Broker info API data received:", data);

    return data;
  } catch (error) {
    console.error("getBrokerInfo error:", error);
    console.log("Using fallback mock data for broker info");
    const mockBroker = mockApiData.brokerInfo;
    if (mockBroker) {
      return mockBroker;
    }
    throw error;
  }
}

export async function getOnboardingWorkflow() {
  try {
    console.log("Fetching onboarding workflow");
    const response = await fetch("/api/onboarding/workflow");
    console.log("Onboarding workflow API response status:", response.status);

    if (!response.ok) {
      console.error(
        "Onboarding workflow API failed with status:",
        response.status
      );
      throw new Error(
        `Failed to fetch onboarding workflow: ${response.status}`
      );
    }

    const data = await response.json();
    console.log("Onboarding workflow API data received:", data);

    return data;
  } catch (error) {
    console.error("getOnboardingWorkflow error:", error);
    console.log("Using fallback mock data for onboarding workflow");
    const mockWorkflow = mockApiData.onboardingWorkflow;
    if (mockWorkflow) {
      return mockWorkflow;
    }
    throw error;
  }
}

export async function requestDocuments(id: string) {
  try {
    console.log("Requesting documents for borrower ID:", id);
    const response = await fetch(`/api/borrowers/${id}/request-documents`, {
      method: "POST",
    });
    console.log("Request documents API response status:", response.status);

    if (!response.ok) {
      console.error(
        "Request documents API failed with status:",
        response.status
      );
      throw new Error(`Failed to request documents: ${response.status}`);
    }

    const data = await response.json();
    console.log("Request documents API data received:", data);

    return data;
  } catch (error) {
    console.error("requestDocuments error:", error);
    throw error;
  }
}

export async function sendToValuer(id: string) {
  try {
    console.log("Sending borrower ID:", id, "to valuer");
    const response = await fetch(`/api/borrowers/${id}/send-valuer`, {
      method: "POST",
    });
    console.log("Send to valuer API response status:", response.status);

    if (!response.ok) {
      console.error("Send to valuer API failed with status:", response.status);
      throw new Error(`Failed to send to valuer: ${response.status}`);
    }

    const data = await response.json();
    console.log("Send to valuer API data received:", data);

    return data;
  } catch (error) {
    console.error("sendToValuer error:", error);
    throw error;
  }
}

export async function approveLoan(id: string) {
  try {
    console.log("Approving loan for borrower ID:", id);
    const response = await fetch(`/api/borrowers/${id}/approve`, {
      method: "POST",
    });
    console.log("Approve loan API response status:", response.status);

    if (!response.ok) {
      console.error("Approve loan API failed with status:", response.status);
      throw new Error(`Failed to approve loan: ${response.status}`);
    }

    const data = await response.json();
    console.log("Approve loan API data received:", data);

    return data;
  } catch (error) {
    console.error("approveLoan error:", error);
    throw error;
  }
}

export async function escalateToCommittee(id: string) {
  try {
    console.log("Escalating borrower ID:", id, "to committee");
    const response = await fetch(`/api/borrowers/${id}/escalate`, {
      method: "POST",
    });
    console.log("Escalate to committee API response status:", response.status);

    if (!response.ok) {
      console.error(
        "Escalate to committee API failed with status:",
        response.status
      );
      throw new Error(`Failed to escalate to committee: ${response.status}`);
    }

    const data = await response.json();
    console.log("Escalate to committee API data received:", data);

    return data;
  } catch (error) {
    console.error("escalateToCommittee error:", error);
    throw error;
  }
}
