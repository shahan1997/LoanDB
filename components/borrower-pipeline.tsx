"use client"

import { useState } from "react"

import { useEffect } from "react"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Badge } from "@/components/ui/badge"
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group"
import { Label } from "@/components/ui/label"
import { Card, CardContent } from "@/components/ui/card"
import { useDashboardStore } from "@/lib/store"
import type { Borrower, BorrowerPipeline } from "@/types"

interface BorrowerPipelineProps {
  pipeline: BorrowerPipeline
  onBorrowerSelect: (borrower: Borrower) => void
  selectedBorrowerId?: string
}

export function BorrowerPipelineComponent({ pipeline, onBorrowerSelect, selectedBorrowerId }: BorrowerPipelineProps) {
  const { activeTab, setActiveTab } = useDashboardStore()

  // Keep filter mode as local state since it's component-specific
  const [filterMode, setFilterMode] = useState("active")

  useEffect(() => {
    console.log("[v0] BorrowerPipeline activeTab from store:", activeTab)
  }, [activeTab])

  const safeNew = pipeline?.new || []
  const safeInReview = pipeline?.in_review || []
  const safeApproved = pipeline?.approved || []

  const getStatusColor = (status: string) => {
    switch (status.toLowerCase()) {
      case "new":
        return "bg-blue-100 text-blue-800 hover:bg-blue-200"
      case "in review":
        return "bg-yellow-100 text-yellow-800 hover:bg-yellow-200"
      case "renew":
        return "bg-green-100 text-green-800 hover:bg-green-200"
      case "approved":
        return "bg-emerald-100 text-emerald-800 hover:bg-emerald-200"
      default:
        return "bg-gray-100 text-gray-800 hover:bg-gray-200"
    }
  }

  const formatAmount = (amount: number) => {
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: "USD",
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(amount)
  }

  const BorrowerCard = ({ borrower }: { borrower: Borrower }) => (
    <Card
      className={`cursor-pointer transition-all hover:shadow-md ${
        selectedBorrowerId === borrower.id ? "ring-2 ring-primary" : ""
      }`}
      onClick={() => {
        console.log("[v0] BorrowerCard clicked:", borrower)
        onBorrowerSelect(borrower)
      }}
    >
      <CardContent className="p-4">
        <div className="flex items-start justify-between mb-2">
          <div className="flex-1">
            <h4 className="font-medium text-sm">{borrower.name}</h4>
            <p className="text-xs text-muted-foreground mt-1">{borrower.loan_type}</p>
          </div>
          <div className="text-right">
            <p className="font-semibold text-sm">{formatAmount(borrower.amount)}</p>
          </div>
        </div>
        <Badge variant="secondary" className={getStatusColor(borrower.status)}>
          {borrower.status}
        </Badge>
      </CardContent>
    </Card>
  )

  const handleTabChange = (value: string) => {
    console.log("[v0] Tab changed to:", value)
    setActiveTab(value as "new" | "in_review" | "approved")
  }

  return (
    <div className="space-y-4">
      <Tabs value={activeTab} onValueChange={handleTabChange} className="w-full">
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="new">New ({safeNew.length})</TabsTrigger>
          <TabsTrigger value="in_review">In Review ({safeInReview.length})</TabsTrigger>
          <TabsTrigger value="approved">Approved ({safeApproved.length})</TabsTrigger>
        </TabsList>

        <TabsContent value="new" className="space-y-3 mt-4">
          {safeNew.map((borrower) => (
            <BorrowerCard key={borrower.id} borrower={borrower} />
          ))}
          {safeNew.length === 0 && (
            <p className="text-sm text-muted-foreground text-center py-4">No new applications</p>
          )}
        </TabsContent>

        <TabsContent value="in_review" className="space-y-3 mt-4">
          {safeInReview.map((borrower) => (
            <BorrowerCard key={borrower.id} borrower={borrower} />
          ))}
          {safeInReview.length === 0 && (
            <p className="text-sm text-muted-foreground text-center py-4">No applications in review</p>
          )}
        </TabsContent>

        <TabsContent value="approved" className="space-y-3 mt-4">
          {safeApproved.map((borrower) => (
            <BorrowerCard key={borrower.id} borrower={borrower} />
          ))}
          {safeApproved.length === 0 && (
            <p className="text-sm text-muted-foreground text-center py-4">No approved applications</p>
          )}
        </TabsContent>
      </Tabs>

      <div className="pt-4 border-t">
        <Label className="text-xs font-semibold text-muted-foreground uppercase tracking-wide mb-3 block">
          F-SANATISED ACTIVE
        </Label>
        <RadioGroup value={filterMode} onValueChange={setFilterMode}>
          <div className="flex items-center space-x-2">
            <RadioGroupItem value="active" id="active" />
            <Label htmlFor="active" className="text-sm">
              Active
            </Label>
          </div>
          <div className="flex items-center space-x-2">
            <RadioGroupItem value="all" id="all" />
            <Label htmlFor="all" className="text-sm">
              All
            </Label>
          </div>
        </RadioGroup>
      </div>
    </div>
  )
}
