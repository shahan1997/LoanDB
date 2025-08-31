import { z } from "zod";

export const borrowerActionSchema = z.object({
  borrowerId: z.string().min(1, "Borrower ID is required"),
  reason: z.string().optional(),
  notes: z.string().optional(),
});

export const requestDocumentsSchema = borrowerActionSchema.extend({
  documentTypes: z
    .array(z.string())
    .min(1, "At least one document type must be selected"),
  urgency: z.enum(["low", "medium", "high"]).default("medium"),
  dueDate: z.date().optional(),
});

export const sendToValuerSchema = borrowerActionSchema.extend({
  propertyAddress: z.string().min(1, "Property address is required"),
  propertyType: z.enum(["residential", "commercial", "investment"]),
  estimatedValue: z.number().min(0, "Estimated value must be positive"),
  valuerPreference: z.string().optional(),
});

export const approveLoanSchema = borrowerActionSchema.extend({
  approvedAmount: z.number().min(1, "Approved amount must be greater than 0"),
  interestRate: z
    .number()
    .min(0)
    .max(100, "Interest rate must be between 0 and 100"),
  termMonths: z.number().min(1, "Term must be at least 1 month"),
  conditions: z.array(z.string()).optional(),
});

export const escalateSchema = borrowerActionSchema.extend({
  escalationReason: z.enum([
    "high_risk",
    "complex_case",
    "policy_exception",
    "large_amount",
    "other",
  ]),
  priority: z.enum(["low", "medium", "high", "urgent"]).default("medium"),
  additionalContext: z
    .string()
    .min(10, "Please provide additional context (minimum 10 characters)"),
});

export const searchSchema = z.object({
  query: z
    .string()
    .min(1, "Search query cannot be empty")
    .max(100, "Search query too long"),
  filters: z
    .object({
      status: z.array(z.string()).optional(),
      loanType: z.array(z.string()).optional(),
      amountRange: z
        .object({
          min: z.number().min(0).optional(),
          max: z.number().min(0).optional(),
        })
        .optional(),
    })
    .optional(),
});

export const borrowerSchema = z.object({
  name: z
    .string()
    .min(2, "Name must be at least 2 characters")
    .max(100, "Name too long"),
  email: z.string().email("Invalid email address"),
  phone: z
    .string()
    .regex(/^$$\d{3}$$\d{3}-\d{4}$/, "Phone must be in format (XXX)XXX-XXXX"),
  loan_amount: z.number().min(1000, "Loan amount must be at least $1,000"),
  loan_type: z.enum([
    "Home Loan",
    "Personal Loan",
    "Business Loan",
    "Auto Loan",
  ]),
  employment: z.string().min(2, "Employment information required"),
  income: z.number().min(0, "Income must be positive"),
  existing_loan: z.number().min(0, "Existing loan amount must be positive"),
  credit_score: z
    .number()
    .min(300)
    .max(850, "Credit score must be between 300 and 850"),
  source_of_funds: z.string().min(2, "Source of funds required"),
});

export type BorrowerActionInput = z.infer<typeof borrowerActionSchema>;
export type RequestDocumentsInput = z.infer<typeof requestDocumentsSchema>;
export type SendToValuerInput = z.infer<typeof sendToValuerSchema>;
export type ApproveLoanInput = z.infer<typeof approveLoanSchema>;
export type EscalateInput = z.infer<typeof escalateSchema>;
export type SearchInput = z.infer<typeof searchSchema>;
export type BorrowerInput = z.infer<typeof borrowerSchema>;
