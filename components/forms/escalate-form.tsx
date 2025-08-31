"use client"

import { useState } from "react"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { Button } from "@/components/ui/button"
import { Textarea } from "@/components/ui/textarea"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form"
import { ArrowUp, Loader2 } from "lucide-react"
import { escalateSchema, type EscalateInput } from "@/lib/validation"
import { escalateToCommittee } from "@/lib/api"

interface EscalateFormProps {
  borrowerId: string
  borrowerName: string
  onSuccess?: () => void
}

export function EscalateForm({ borrowerId, borrowerName, onSuccess }: EscalateFormProps) {
  const [open, setOpen] = useState(false)
  const [isSubmitting, setIsSubmitting] = useState(false)

  const form = useForm<EscalateInput>({
    resolver: zodResolver(escalateSchema),
    defaultValues: {
      borrowerId,
      escalationReason: "high_risk",
      priority: "medium",
      additionalContext: "",
      reason: "",
      notes: "",
    },
  })

  const onSubmit = async (data: EscalateInput) => {
    console.log("[v0] Escalate form submitted:", data)
    setIsSubmitting(true)

    try {
      const result = await escalateToCommittee(borrowerId)
      console.log("[v0] Escalation successful:", result)

      setOpen(false)
      form.reset()
      onSuccess?.()
    } catch (error) {
      console.error("[v0] Escalation failed:", error)
      form.setError("root", {
        message: "Failed to escalate case. Please try again.",
      })
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button className="w-full" variant="destructive">
          <ArrowUp className="h-4 w-4 mr-2" />
          Escalate to Credit Committee
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle>Escalate to Credit Committee</DialogTitle>
        </DialogHeader>

        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            <div className="text-sm text-muted-foreground">
              Escalating case for: <strong>{borrowerName}</strong>
            </div>

            <FormField
              control={form.control}
              name="escalationReason"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Escalation Reason</FormLabel>
                  <Select onValueChange={field.onChange} defaultValue={field.value}>
                    <FormControl>
                      <SelectTrigger>
                        <SelectValue placeholder="Select reason" />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      <SelectItem value="high_risk">High Risk Assessment</SelectItem>
                      <SelectItem value="complex_case">Complex Case</SelectItem>
                      <SelectItem value="policy_exception">Policy Exception Required</SelectItem>
                      <SelectItem value="large_amount">Large Loan Amount</SelectItem>
                      <SelectItem value="other">Other</SelectItem>
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="priority"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Priority Level</FormLabel>
                  <Select onValueChange={field.onChange} defaultValue={field.value}>
                    <FormControl>
                      <SelectTrigger>
                        <SelectValue placeholder="Select priority" />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      <SelectItem value="low">Low</SelectItem>
                      <SelectItem value="medium">Medium</SelectItem>
                      <SelectItem value="high">High</SelectItem>
                      <SelectItem value="urgent">Urgent</SelectItem>
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="additionalContext"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Additional Context</FormLabel>
                  <FormControl>
                    <Textarea
                      placeholder="Provide detailed context for the escalation..."
                      className="min-h-[80px]"
                      {...field}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="notes"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Internal Notes (Optional)</FormLabel>
                  <FormControl>
                    <Textarea
                      placeholder="Any additional notes for the committee..."
                      className="min-h-[60px]"
                      {...field}
                    />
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
                Escalate Case
              </Button>
            </div>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  )
}
