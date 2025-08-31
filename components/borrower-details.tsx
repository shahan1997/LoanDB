"use client";

import { useEffect } from "react";
import {
  AlertTriangle,
  FileText,
  Send,
  CheckCircle,
  ArrowUp,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Separator } from "@/components/ui/separator";
import { useDashboardStore } from "@/lib/store";
import type { Borrower, BorrowerDetail } from "@/types";

interface BorrowerDetailsProps {
  borrower: Borrower;
}

interface DetailedBorrower extends BorrowerDetail {
  email?: string;
  phone?: string;
  loan_amount?: number;
  employment?: string;
  income?: number;
  existing_loan?: number;
  credit_score?: number;
  source_of_funds?: string;
  risk_signal?: string;
  ai_flags?: string[];
  status: string;
}

export function BorrowerDetailsComponent({ borrower }: BorrowerDetailsProps) {
  const {
    selectedBorrowerDetail,
    borrowerDetailLoading,
    fetchBorrowerDetail,
    requestDocuments: storeRequestDocuments,
    sendToValuer: storeSendToValuer,
    approveLoan: storeApproveLoan,
    escalateToCommittee: storeEscalateToCommittee,
  } = useDashboardStore();

  useEffect(() => {
    console.log("[v0] Borrower changed, fetching details for:", borrower.id);
    fetchBorrowerDetail(borrower.id);
  }, [borrower.id, fetchBorrowerDetail]);

  const getStatusColor = (status: string) => {
    switch (status.toLowerCase()) {
      case "new":
        return "bg-blue-100 text-blue-800";
      case "in review":
        return "bg-yellow-100 text-yellow-800";
      case "approved":
        return "bg-emerald-100 text-emerald-800";
      case "renew":
        return "bg-green-100 text-green-800";
      default:
        return "bg-gray-100 text-gray-800";
    }
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: "USD",
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(amount);
  };

  const handleAction = async (action: string) => {
    if (!borrower?.id) return;

    try {
      switch (action) {
        case "request-documents":
          await storeRequestDocuments(borrower.id);
          break;
        case "send-valuer":
          await storeSendToValuer(borrower.id);
          break;
        case "approve":
          await storeApproveLoan(borrower.id);
          break;
        case "escalate":
          await storeEscalateToCommittee(borrower.id);
          break;
      }
    } catch (error) {
      console.error(`[v0] ${action} failed:`, error);
    }
  };

  if (borrowerDetailLoading) {
    return (
      <div className="text-sm text-muted-foreground">
        Loading borrower details...
      </div>
    );
  }

  if (!selectedBorrowerDetail) {
    return (
      <div className="text-sm text-muted-foreground">
        Failed to load borrower details
      </div>
    );
  }

  const detailedBorrower = selectedBorrowerDetail as DetailedBorrower;

  return (
    <div className="space-y-4 lg:space-y-6">
      {/* Header Section */}
      <div className="space-y-3">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
          <div className="min-w-0 flex-1">
            <h3 className="text-lg font-bold lg:text-xl">
              {detailedBorrower.name}
            </h3>
            <div className="mt-1 flex flex-col gap-1 text-sm text-muted-foreground sm:flex-row sm:items-center sm:gap-4">
              <span className="truncate">{detailedBorrower.email}</span>
              <span>{detailedBorrower.phone}</span>
            </div>
          </div>
          <div className="flex items-center justify-between sm:flex-col sm:items-end sm:text-right">
            <p className="text-lg font-semibold lg:text-xl">
              {formatCurrency(detailedBorrower.loan_amount ?? 0)}
            </p>
            <Badge className={getStatusColor(detailedBorrower.status)}>
              {detailedBorrower.status}
            </Badge>
          </div>
        </div>
      </div>

      <Separator />

      {/* AI Explainability Section */}
      <Accordion type="single" collapsible className="w-full">
        <AccordionItem value="ai-explainability">
          <AccordionTrigger className="text-left">
            <div className="flex items-center gap-2">
              <AlertTriangle className="h-4 w-4 text-red-500 flex-shrink-0" />
              <span>AI Explainability</span>
              {(detailedBorrower.ai_flags?.length || 0) > 0 && (
                <Badge variant="destructive" className="ml-2">
                  {detailedBorrower.ai_flags?.length || 0} issues
                </Badge>
              )}
            </div>
          </AccordionTrigger>
          <AccordionContent className="space-y-4">
            {(detailedBorrower.ai_flags || []).map((flag, index) => (
              <div key={index} className="flex items-start gap-2">
                <AlertTriangle className="h-4 w-4 text-red-500 mt-0.5 flex-shrink-0" />
                <span className="text-sm">{flag}</span>
              </div>
            ))}

            <div className="flex flex-col gap-2 pt-2 sm:flex-row sm:flex-wrap">
              <Button
                size="sm"
                variant="outline"
                onClick={() => handleAction("request-documents")}
                className="justify-start"
              >
                <FileText className="h-4 w-4 mr-2" />
                Request Documents
              </Button>
              <Button
                size="sm"
                variant="outline"
                onClick={() => handleAction("send-valuer")}
                className="justify-start"
              >
                <Send className="h-4 w-4 mr-2" />
                Send to Valuer
              </Button>
              <Button
                size="sm"
                onClick={() => handleAction("approve")}
                className="justify-start"
              >
                <CheckCircle className="h-4 w-4 mr-2" />
                Approve
              </Button>
            </div>
          </AccordionContent>
        </AccordionItem>
      </Accordion>

      {/* Loan Summary */}
      <div className="space-y-4">
        <h4 className="font-semibold">Loan Summary</h4>

        <div className="grid grid-cols-1 gap-4 text-sm sm:grid-cols-2">
          <div>
            <p className="text-muted-foreground">Employment</p>
            <p className="font-medium">{detailedBorrower.employment}</p>
          </div>
          <div>
            <p className="text-muted-foreground">Income</p>
            <p className="font-medium">
              {formatCurrency(detailedBorrower.income ?? 0)}
            </p>
          </div>
          <div>
            <p className="text-muted-foreground">Existing Loan</p>
            <p className="font-medium">
              {formatCurrency(detailedBorrower.existing_loan ?? 0)}
            </p>
          </div>
          <div>
            <p className="text-muted-foreground">Credit Score</p>
            <p className="font-medium">{detailedBorrower.credit_score}</p>
          </div>
          <div className="sm:col-span-2">
            <p className="text-muted-foreground">Source of Funds</p>
            <p className="font-medium">{detailedBorrower.source_of_funds}</p>
          </div>
        </div>

        {detailedBorrower.risk_signal && (
          <Alert className="border-yellow-200 bg-yellow-50">
            <AlertTriangle className="h-4 w-4 text-yellow-600" />
            <AlertDescription className="text-yellow-800">
              <strong>Risk Signal:</strong> {detailedBorrower.risk_signal}
            </AlertDescription>
          </Alert>
        )}

        <Button
          className="w-full"
          variant="destructive"
          onClick={() => handleAction("escalate")}
        >
          <ArrowUp className="h-4 w-4 mr-2" />
          Escalate to Credit Committee
        </Button>
      </div>
    </div>
  );
}
