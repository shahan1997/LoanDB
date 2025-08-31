import { create } from "zustand";
import { devtools } from "zustand/middleware";
import type { Borrower, BorrowerPipeline, BorrowerDetail } from "@/types";
import {
  getBorrowerPipeline,
  getBrokerInfo,
  getOnboardingWorkflow,
  getBorrowerDetail,
  requestDocuments,
  sendToValuer,
  approveLoan,
  escalateToCommittee,
} from "@/lib/api";

export type TabType = "new" | "in_review" | "approved";

interface DashboardState {
  // Pipeline data
  pipeline: BorrowerPipeline | null;
  pipelineLoading: boolean;

  // Selected borrower
  selectedBorrower: Borrower | null;
  selectedBorrowerDetail: BorrowerDetail | null;
  borrowerDetailLoading: boolean;

  // Active tab
  activeTab: TabType;

  // Broker data
  brokerInfo: any | null;
  brokerLoading: boolean;

  // Onboarding workflow
  workflowSteps: string[];
  workflowLoading: boolean;

  toastMessage: string | null;
  toastType: "success" | "error" | null;

  // Actions
  setPipeline: (pipeline: BorrowerPipeline) => void;
  setPipelineLoading: (loading: boolean) => void;
  setSelectedBorrower: (borrower: Borrower | null) => void;
  setSelectedBorrowerDetail: (detail: BorrowerDetail | null) => void;
  setBorrowerDetailLoading: (loading: boolean) => void;
  setActiveTab: (tab: TabType) => void;
  setBrokerInfo: (info: any) => void;
  setBrokerLoading: (loading: boolean) => void;
  setWorkflowSteps: (steps: string[]) => void;
  setWorkflowLoading: (loading: boolean) => void;

  showToast: (message: string, type: "success" | "error") => void;
  hideToast: () => void;

  // Initialization actions for all APIs
  initializeApp: () => Promise<void>;
  fetchBorrowerDetail: (id: string) => Promise<void>;

  requestDocuments: (id: string) => Promise<void>;
  sendToValuer: (id: string) => Promise<void>;
  approveLoan: (id: string) => Promise<void>;
  escalateToCommittee: (id: string) => Promise<void>;

  // Computed getters
  getCurrentTabBorrowers: () => Borrower[];
  getTotalBorrowers: () => number;
}

export const useDashboardStore = create<DashboardState>()(
  devtools(
    (set, get) => ({
      // Initial state
      pipeline: null,
      pipelineLoading: false,
      selectedBorrower: null,
      selectedBorrowerDetail: null,
      borrowerDetailLoading: false,
      activeTab: "new",
      brokerInfo: null,
      brokerLoading: false,
      workflowSteps: [],
      workflowLoading: false,
      toastMessage: null,
      toastType: null,

      // Actions
      setPipeline: (pipeline) => set({ pipeline }),
      setPipelineLoading: (loading) => set({ pipelineLoading: loading }),
      setSelectedBorrower: (borrower) => set({ selectedBorrower: borrower }),
      setSelectedBorrowerDetail: (detail) =>
        set({ selectedBorrowerDetail: detail }),
      setBorrowerDetailLoading: (loading) =>
        set({ borrowerDetailLoading: loading }),
      setActiveTab: (tab) => set({ activeTab: tab }),
      setBrokerInfo: (info) => set({ brokerInfo: info }),
      setBrokerLoading: (loading) => set({ brokerLoading: loading }),
      setWorkflowSteps: (steps) => set({ workflowSteps: steps }),
      setWorkflowLoading: (loading) => set({ workflowLoading: loading }),

      showToast: (message, type) => {
        set({ toastMessage: message, toastType: type });
        // Auto-hide toast after 3 seconds
        setTimeout(() => {
          set({ toastMessage: null, toastType: null });
        }, 3000);
      },
      hideToast: () => set({ toastMessage: null, toastType: null }),

      // Comprehensive app initialization that calls all APIs
      initializeApp: async () => {
        console.log("Initializing dashboard app - calling all APIs...");

        // Set all loading states
        set({
          pipelineLoading: true,
          brokerLoading: true,
          workflowLoading: true,
        });

        try {
          // Call all APIs in parallel for faster loading
          const [pipelineData, brokerData, workflowData] = await Promise.all([
            getBorrowerPipeline(),
            getBrokerInfo("1"), // Default broker ID
            getOnboardingWorkflow(),
          ]);

          console.log("All APIs called successfully:");
          console.log("Pipeline data:", pipelineData);
          console.log("Broker data:", brokerData);
          console.log("Workflow data:", workflowData);

          // Update store with all data
          set({
            pipeline: pipelineData,
            brokerInfo: brokerData,
            workflowSteps: workflowData.steps || [],
            pipelineLoading: false,
            brokerLoading: false,
            workflowLoading: false,
          });

          // Auto-select first available borrower and fetch their details
          if (pipelineData?.new?.length > 0) {
            console.log(
              "Auto-selecting first borrower from new:",
              pipelineData.new[0]
            );
            const firstBorrower = pipelineData.new[0];
            set({ selectedBorrower: firstBorrower });
            await get().fetchBorrowerDetail(firstBorrower.id);
          } else if (pipelineData?.in_review?.length > 0) {
            console.log(
              "Auto-selecting first borrower from in_review:",
              pipelineData.in_review[0]
            );
            const firstBorrower = pipelineData.in_review[0];
            set({ selectedBorrower: firstBorrower });
            await get().fetchBorrowerDetail(firstBorrower.id);
          }

          console.log("Dashboard initialization complete!");
        } catch (error) {
          console.error("Dashboard initialization failed:", error);
          // Set loading states to false even on error
          set({
            pipelineLoading: false,
            brokerLoading: false,
            workflowLoading: false,
          });
        }
      },

      // Centralized borrower detail fetching
      fetchBorrowerDetail: async (id: string) => {
        console.log("Fetching borrower detail for ID:", id);
        set({ borrowerDetailLoading: true });

        try {
          const detail = await getBorrowerDetail(id);
          console.log("Borrower detail loaded:", detail);
          set({
            selectedBorrowerDetail: detail,
            borrowerDetailLoading: false,
          });
        } catch (error) {
          console.error("Failed to fetch borrower detail:", error);
          set({
            selectedBorrowerDetail: null,
            borrowerDetailLoading: false,
          });
        }
      },

      requestDocuments: async (id: string) => {
        try {
          console.log("Requesting documents for borrower:", id);
          const result = await requestDocuments(id);
          console.log("Request documents result:", result);

          if (result.success) {
            get().showToast(result.message, "success");
          } else {
            get().showToast("Failed to request documents", "error");
          }
        } catch (error) {
          console.error("Request documents failed:", error);
          get().showToast("Failed to request documents", "error");
        }
      },

      sendToValuer: async (id: string) => {
        try {
          console.log("Sending to valuer for borrower:", id);
          const result = await sendToValuer(id);
          console.log("Send to valuer result:", result);

          if (result.success) {
            get().showToast(result.message, "success");
          } else {
            get().showToast("Failed to send to valuer", "error");
          }
        } catch (error) {
          console.error("Send to valuer failed:", error);
          get().showToast("Failed to send to valuer", "error");
        }
      },

      approveLoan: async (id: string) => {
        try {
          console.log("Approving loan for borrower:", id);
          const result = await approveLoan(id);
          console.log("Approve loan result:", result);

          if (result.success) {
            get().showToast(result.message, "success");
          } else {
            get().showToast("Failed to approve loan", "error");
          }
        } catch (error) {
          console.error("Approve loan failed:", error);
          get().showToast("Failed to approve loan", "error");
        }
      },

      escalateToCommittee: async (id: string) => {
        try {
          console.log("Escalating to committee for borrower:", id);
          const result = await escalateToCommittee(id);
          console.log("Escalate to committee result:", result);

          if (result.success) {
            get().showToast(result.message, "success");
          } else {
            get().showToast("Failed to escalate to committee", "error");
          }
        } catch (error) {
          console.error("Escalate to committee failed:", error);
          get().showToast("Failed to escalate to committee", "error");
        }
      },

      // Computed getters
      getCurrentTabBorrowers: () => {
        const { pipeline, activeTab } = get();
        if (!pipeline) return [];
        return pipeline[activeTab] || [];
      },

      getTotalBorrowers: () => {
        const { pipeline } = get();
        if (!pipeline) return 0;
        return (
          (pipeline.new?.length || 0) +
          (pipeline.in_review?.length || 0) +
          (pipeline.approved?.length || 0)
        );
      },
    }),
    {
      name: "dashboard-store",
    }
  )
);
