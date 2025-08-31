"use client"

import { useState } from "react"
import { Phone, Mail, MessageCircle, CheckCircle2 } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Switch } from "@/components/ui/switch"
import { Label } from "@/components/ui/label"
import { Separator } from "@/components/ui/separator"
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion"
import { useDashboardStore } from "@/lib/store"

interface BrokerOverviewProps {
  brokerId?: string
}

export function BrokerOverviewComponent({ brokerId = "1" }: BrokerOverviewProps) {
  const { brokerInfo, brokerLoading, workflowSteps, workflowLoading } = useDashboardStore()

  // Keep AI assistant toggle as local state since it's component-specific
  const [aiAssistantEnabled, setAiAssistantEnabled] = useState(true)

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: "USD",
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(amount)
  }

  const handleContact = (method: string) => {
    console.log(`[v0] Contacting broker via ${method}`)
  }

  if (brokerLoading || workflowLoading) {
    return <div className="text-sm text-muted-foreground">Loading broker info...</div>
  }

  if (!brokerInfo || !workflowSteps.length) {
    return <div className="text-sm text-muted-foreground">Failed to load broker data</div>
  }

  return (
    <div className="space-y-4 lg:space-y-6">
      {/* Broker Info */}
      <div className="space-y-4">
        <h3 className="text-lg font-semibold">{brokerInfo.name}</h3>

        <div className="grid grid-cols-3 gap-2 text-center lg:gap-4">
          <div className="space-y-1">
            <p className="text-xl font-bold text-primary lg:text-2xl">{brokerInfo.deals}</p>
            <p className="text-xs text-muted-foreground uppercase tracking-wide">Deals</p>
          </div>
          <div className="space-y-1">
            <p className="text-xl font-bold text-green-600 lg:text-2xl">{brokerInfo.approval_rate}</p>
            <p className="text-xs text-muted-foreground uppercase tracking-wide">Approval</p>
          </div>
          <div className="space-y-1">
            <p className="text-xl font-bold text-orange-600 lg:text-2xl">{formatCurrency(brokerInfo.pending)}</p>
            <p className="text-xs text-muted-foreground uppercase tracking-wide">Pending</p>
          </div>
        </div>

        <div className="flex flex-col gap-2 sm:flex-row">
          <Button
            variant="outline"
            size="sm"
            className="flex-1 justify-start bg-transparent"
            onClick={() => handleContact("call")}
          >
            <Phone className="h-4 w-4 mr-2" />
            Call
          </Button>
          <Button
            variant="outline"
            size="sm"
            className="flex-1 justify-start bg-transparent"
            onClick={() => handleContact("email")}
          >
            <Mail className="h-4 w-4 mr-2" />
            Email
          </Button>
          <Button
            variant="outline"
            size="sm"
            className="flex-1 justify-start bg-transparent"
            onClick={() => handleContact("chat")}
          >
            <MessageCircle className="h-4 w-4 mr-2" />
            Chat
          </Button>
        </div>
      </div>

      <Separator />

      <div className="block lg:hidden">
        <Accordion type="single" collapsible>
          <AccordionItem value="workflow">
            <AccordionTrigger>Onboarding Workflow</AccordionTrigger>
            <AccordionContent>
              <div className="space-y-3">
                {workflowSteps.map((step, index) => {
                  const isCompleted = index < 3
                  const isCurrent = index === 3

                  return (
                    <div key={index} className="flex items-center gap-3">
                      <div className="flex items-center justify-center w-6 h-6 rounded-full border-2 flex-shrink-0">
                        {isCompleted ? (
                          <CheckCircle2 className="h-4 w-4 text-green-600" />
                        ) : (
                          <div className={`w-2 h-2 rounded-full ${isCurrent ? "bg-primary" : "bg-muted-foreground"}`} />
                        )}
                      </div>
                      <div className="flex-1">
                        <p
                          className={`text-sm ${
                            isCompleted
                              ? "text-muted-foreground line-through"
                              : isCurrent
                                ? "font-medium text-foreground"
                                : "text-muted-foreground"
                          }`}
                        >
                          {index + 1}. {step}
                        </p>
                      </div>
                    </div>
                  )
                })}
              </div>
            </AccordionContent>
          </AccordionItem>
        </Accordion>
      </div>

      {/* Desktop workflow - always visible */}
      <div className="hidden space-y-4 lg:block">
        <h4 className="font-semibold">Onboarding Workflow</h4>
        <div className="space-y-3">
          {workflowSteps.map((step, index) => {
            const isCompleted = index < 3
            const isCurrent = index === 3

            return (
              <div key={index} className="flex items-center gap-3">
                <div className="flex items-center justify-center w-6 h-6 rounded-full border-2 flex-shrink-0">
                  {isCompleted ? (
                    <CheckCircle2 className="h-4 w-4 text-green-600" />
                  ) : (
                    <div className={`w-2 h-2 rounded-full ${isCurrent ? "bg-primary" : "bg-muted-foreground"}`} />
                  )}
                </div>
                <div className="flex-1">
                  <p
                    className={`text-sm ${
                      isCompleted
                        ? "text-muted-foreground line-through"
                        : isCurrent
                          ? "font-medium text-foreground"
                          : "text-muted-foreground"
                    }`}
                  >
                    {index + 1}. {step}
                  </p>
                </div>
              </div>
            )
          })}
        </div>
      </div>

      <Separator />

      {/* AI Assistant Toggle */}
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <Label htmlFor="ai-assistant" className="text-sm font-medium">
            AI Assistant
          </Label>
          <Switch id="ai-assistant" checked={aiAssistantEnabled} onCheckedChange={setAiAssistantEnabled} />
        </div>
        <p className="text-xs text-muted-foreground">
          Enable AI-powered assistance for loan processing and risk assessment
        </p>
      </div>
    </div>
  )
}
