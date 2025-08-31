"use client";

import { useEffect } from "react";
import { Search, HelpCircle, Bell, Menu } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card } from "@/components/ui/card";
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet";
import { BorrowerPipelineComponent } from "@/components/borrower-pipeline";
import { BorrowerDetailsComponent } from "@/components/borrower-details";
import { BrokerOverviewComponent } from "@/components/broker-overview";
import { UserMenu } from "@/components/auth/user-menu";
import { useDashboardStore } from "@/lib/store";
import { useAuthStore } from "@/lib/auth-store";
import type { Borrower } from "@/types";

export default function DashboardPage() {
  const { user, hasPermission } = useAuthStore();

  const {
    pipeline,
    pipelineLoading,
    selectedBorrower,
    brokerLoading,
    workflowLoading,
    initializeApp,
    fetchBorrowerDetail,
    setSelectedBorrower,
  } = useDashboardStore();

  useEffect(() => {
    console.log("[v0] Dashboard page mounted - starting initialization...");
    initializeApp();
  }, [initializeApp]);

  const handleBorrowerSelect = async (borrower: Borrower) => {
    console.log("[v0] Borrower selected:", borrower);
    setSelectedBorrower(borrower);
    await fetchBorrowerDetail(borrower.id);
  };

  if (!hasPermission("read:borrowers") && !hasPermission("read:all")) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="text-center space-y-4">
          <h1 className="text-2xl font-bold text-destructive">Access Denied</h1>
          <p className="text-muted-foreground">
            You don't have permission to view borrower data.
          </p>
        </div>
      </div>
    );
  }

  const isLoading = pipelineLoading || brokerLoading || workflowLoading;

  return (
    <div className="min-h-screen bg-background">
      <header className="border-b bg-card px-4 py-4 lg:px-6">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Sheet>
              <SheetTrigger asChild>
                <Button
                  variant="ghost"
                  size="icon"
                  className="lg:hidden"
                  data-testid="mobile-menu-trigger"
                >
                  <Menu className="h-5 w-5" />
                </Button>
              </SheetTrigger>
              <SheetContent side="left" className="w-80 p-0">
                <div className="p-6">
                  <h2 className="text-lg font-semibold mb-4">
                    Borrower Pipeline
                  </h2>
                  {isLoading ? (
                    <div className="text-sm text-muted-foreground">
                      Loading pipeline...
                    </div>
                  ) : pipeline ? (
                    <BorrowerPipelineComponent
                      pipeline={pipeline}
                      onBorrowerSelect={handleBorrowerSelect}
                      selectedBorrowerId={selectedBorrower?.id}
                    />
                  ) : (
                    <div className="text-sm text-muted-foreground">
                      No pipeline data available
                    </div>
                  )}
                </div>
              </SheetContent>
            </Sheet>
            <h1 className="text-xl font-bold text-foreground lg:text-2xl">
              DemoApp
            </h1>
            {user && (
              <div className="hidden sm:block text-sm text-muted-foreground">
                Welcome, {user.name} ({user.role})
              </div>
            )}
          </div>
          <div className="flex items-center gap-2 lg:gap-3">
            <div className="relative hidden sm:block">
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <Input placeholder="Search..." className="w-48 pl-10 lg:w-64" />
            </div>
            <Button variant="ghost" size="icon" className="sm:hidden">
              <Search className="h-5 w-5" />
            </Button>
            <Button variant="ghost" size="icon">
              <HelpCircle className="h-5 w-5" />
            </Button>
            <Button variant="ghost" size="icon">
              <Bell className="h-5 w-5" />
            </Button>
            <UserMenu />
          </div>
        </div>
      </header>

      <main className="p-4 lg:p-6">
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-3 lg:gap-6">
          <Card className="hidden p-6 lg:block">
            <h2 className="text-lg font-semibold mb-4">Borrower Pipeline</h2>
            {isLoading ? (
              <div className="text-sm text-muted-foreground">
                Loading pipeline...
              </div>
            ) : pipeline ? (
              <BorrowerPipelineComponent
                pipeline={pipeline}
                onBorrowerSelect={handleBorrowerSelect}
                selectedBorrowerId={selectedBorrower?.id}
              />
            ) : (
              <div className="text-sm text-muted-foreground">
                No pipeline data available
              </div>
            )}
          </Card>

          <Card className="p-4 lg:p-6">
            <h2 className="text-lg font-semibold mb-4">Borrower Details</h2>
            {selectedBorrower ? (
              <BorrowerDetailsComponent borrower={selectedBorrower} />
            ) : (
              <div className="text-sm text-muted-foreground">
                Select a borrower to view details
              </div>
            )}
          </Card>

          <Card className="p-4 lg:p-6">
            <h2 className="text-lg font-semibold mb-4">Broker Overview</h2>
            <BrokerOverviewComponent />
          </Card>
        </div>
      </main>
    </div>
  );
}
