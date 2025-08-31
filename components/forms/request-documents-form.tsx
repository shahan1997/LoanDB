"use client"

import { useState } from "react"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { Button } from "@/components/ui/button"
import { Checkbox } from "@/components/ui/checkbox"
import { Textarea } from "@/components/ui/textarea"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form"
import { FileText, Loader2 } from "lucide-react"
import { requestDocumentsSchema, type RequestDocumentsInput } from "@/lib/validation"
import { requestDocuments } from "@/lib/api"

interface RequestDocumentsFormProps {
  borrowerId: string
  borrowerName: string
  onSuccess?: () => void
}

const documentTypes = [
  { id: "payslips", label: "Recent Payslips" },
  { id: "bank_statements", label: "Bank Statements" },
  { id: "tax_returns", label: "Tax Returns" },
  { id: "employment_letter", label: "Employment Letter" },
  { id: "property_valuation", label: "Property Valuation" },
  { id: "insurance_documents", label: "Insurance Documents" },
  { id: "identification", label: "Identification Documents" },
]

export function RequestDocumentsForm({ borrowerId, borrowerName, onSuccess }: RequestDocumentsFormProps) {
  const [open, setOpen] = useState(false)
  const [isSubmitting, setIsSubmitting] = useState(false)

  const form = useForm<RequestDocumentsInput>({
    resolver: zodResolver(requestDocumentsSchema),
    defaultValues: {
      borrowerId,
      documentTypes: [],
      urgency: "medium",
      reason: "",
      notes: "",
    },
  })

  const onSubmit = async (data: RequestDocumentsInput) => {
    console.log("[v0] Request documents form submitted:", data)
    setIsSubmitting(true)

    try {
      const result = await requestDocuments(borrowerId)
      console.log("[v0] Document request successful:", result)

      setOpen(false)
      form.reset()
      onSuccess?.()
    } catch (error) {
      console.error("[v0] Document request failed:", error)
      form.setError("root", {
        message: "Failed to request documents. Please try again.",
      })
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button size="sm" variant="outline" className="justify-start bg-transparent">
          <FileText className="h-4 w-4 mr-2" />
          Request Documents
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-[500px]">
        <DialogHeader>
          <DialogTitle>Request Documents</DialogTitle>
        </DialogHeader>

        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            <div className="text-sm text-muted-foreground">
              Requesting documents from: <strong>{borrowerName}</strong>
            </div>

            <FormField
              control={form.control}
              name="documentTypes"
              render={() => (
                <FormItem>
                  <FormLabel>Document Types</FormLabel>
                  <div className="grid grid-cols-2 gap-2">
                    {documentTypes.map((docType) => (
                      <FormField
                        key={docType.id}
                        control={form.control}
                        name="documentTypes"
                        render={({ field }) => {
                          return (
                            <FormItem key={docType.id} className="flex flex-row items-start space-x-3 space-y-0">
                              <FormControl>
                                <Checkbox
                                  checked={field.value?.includes(docType.id)}
                                  onCheckedChange={(checked) => {
                                    return checked
                                      ? field.onChange([...field.value, docType.id])
                                      : field.onChange(field.value?.filter((value) => value !== docType.id))
                                  }}
                                />
                              </FormControl>
                              <FormLabel className="text-sm font-normal">{docType.label}</FormLabel>
                            </FormItem>
                          )
                        }}
                      />
                    ))}
                  </div>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="urgency"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Urgency Level</FormLabel>
                  <Select onValueChange={field.onChange} defaultValue={field.value}>
                    <FormControl>
                      <SelectTrigger>
                        <SelectValue placeholder="Select urgency" />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      <SelectItem value="low">Low - 7 days</SelectItem>
                      <SelectItem value="medium">Medium - 3 days</SelectItem>
                      <SelectItem value="high">High - 1 day</SelectItem>
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="notes"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Additional Notes (Optional)</FormLabel>
                  <FormControl>
                    <Textarea placeholder="Any specific instructions or notes..." className="min-h-[60px]" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            {form.formState.errors.root && (
              <div className="text-sm text-red-600">{form.formState.errors.root.message}</div>
            )}

            <div className="flex justify-end gap-2 pt-4">
              <Button type="button" variant="outline" onClick={() => setOpen(false)} disabled={isSubmitting}>
                Cancel
              </Button>
              <Button type="submit" disabled={isSubmitting}>
                {isSubmitting && <Loader2 className="h-4 w-4 mr-2 animate-spin" />}
                Send Request
              </Button>
            </div>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  )
}
