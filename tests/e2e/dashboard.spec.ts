import { test, expect } from "@playwright/test"

test.describe("Loan Management Dashboard", () => {
  test.beforeEach(async ({ page }) => {
    // Navigate to the dashboard
    await page.goto("/")

    // Wait for the dashboard to load
    await expect(page.locator("h1")).toContainText("DemoApp")

    // Wait for pipeline data to load
    await page.waitForSelector('[data-testid="borrower-card"]', { timeout: 10000 })
  })

  test("should load dashboard with borrower pipeline", async ({ page }) => {
    // Check that the main sections are present
    await expect(page.locator("text=Borrower Pipeline")).toBeVisible()
    await expect(page.locator("text=Borrower Details")).toBeVisible()
    await expect(page.locator("text=Broker Overview")).toBeVisible()

    // Check that tabs are present
    await expect(page.locator("text=New")).toBeVisible()
    await expect(page.locator("text=In Review")).toBeVisible()
    await expect(page.locator("text=Approved")).toBeVisible()
  })

  test("should update center pane when borrower is selected", async ({ page }) => {
    // Get the first borrower card
    const firstBorrowerCard = page.locator('[data-testid="borrower-card"]').first()
    const borrowerName = await firstBorrowerCard.locator("h4").textContent()

    // Click on the borrower card
    await firstBorrowerCard.click()

    // Verify the center pane updates with borrower details
    await expect(page.locator('[data-testid="borrower-details"]')).toBeVisible()
    await expect(page.locator('[data-testid="borrower-details"] h3')).toContainText(borrowerName || "")

    // Verify borrower details are loaded
    await expect(page.locator("text=AI Explainability")).toBeVisible()
    await expect(page.locator("text=Loan Summary")).toBeVisible()
  })

  test("should expand and collapse AI explainability section", async ({ page }) => {
    // Wait for borrower details to load
    await expect(page.locator('[data-testid="borrower-details"]')).toBeVisible()

    // Find the AI Explainability accordion trigger
    const accordionTrigger = page.locator('[data-testid="ai-explainability-trigger"]')
    await expect(accordionTrigger).toBeVisible()

    // Check initial state (should be collapsed)
    const accordionContent = page.locator('[data-testid="ai-explainability-content"]')
    await expect(accordionContent).not.toBeVisible()

    // Click to expand
    await accordionTrigger.click()
    await expect(accordionContent).toBeVisible()

    // Verify action buttons are visible when expanded
    await expect(page.locator("text=Request Documents")).toBeVisible()
    await expect(page.locator("text=Send to Valuer")).toBeVisible()
    await expect(page.locator("text=Approve")).toBeVisible()

    // Click to collapse
    await accordionTrigger.click()
    await expect(accordionContent).not.toBeVisible()
  })

  test("should switch between pipeline tabs", async ({ page }) => {
    // Click on "In Review" tab
    await page.locator("text=In Review").click()

    // Verify tab content changes
    await expect(page.locator('[data-state="active"]')).toContainText("In Review")

    // Click on "New" tab
    await page.locator("text=New").click()

    // Verify tab content changes back
    await expect(page.locator('[data-state="active"]')).toContainText("New")
  })

  test("should log console messages for button clicks", async ({ page }) => {
    // Listen for console messages
    const consoleMessages: string[] = []
    page.on("console", (msg) => {
      if (msg.text().includes("[v0]")) {
        consoleMessages.push(msg.text())
      }
    })

    // Wait for borrower details to load
    await expect(page.locator('[data-testid="borrower-details"]')).toBeVisible()

    // Expand AI explainability section
    await page.locator('[data-testid="ai-explainability-trigger"]').click()

    // Click on "Request Documents" button
    await page.locator("text=Request Documents").click()

    // Wait a moment for console messages
    await page.waitForTimeout(1000)

    // Verify console messages were logged
    expect(consoleMessages.some((msg) => msg.includes("Request documents form"))).toBeTruthy()
  })

  test("should display broker information", async ({ page }) => {
    // Check broker overview section
    await expect(page.locator("text=Robert Turner")).toBeVisible()

    // Check broker stats
    await expect(page.locator("text=Deals")).toBeVisible()
    await expect(page.locator("text=Approval")).toBeVisible()
    await expect(page.locator("text=Pending")).toBeVisible()

    // Check contact buttons
    await expect(page.locator("text=Call")).toBeVisible()
    await expect(page.locator("text=Email")).toBeVisible()
    await expect(page.locator("text=Chat")).toBeVisible()
  })

  test("should handle mobile responsive layout", async ({ page }) => {
    // Set mobile viewport
    await page.setViewportSize({ width: 375, height: 667 })

    // Check that mobile menu button is visible
    await expect(page.locator('[data-testid="mobile-menu-trigger"]')).toBeVisible()

    // Check that desktop pipeline is hidden
    await expect(page.locator(".lg\\:block").first()).not.toBeVisible()

    // Open mobile menu
    await page.locator('[data-testid="mobile-menu-trigger"]').click()

    // Check that pipeline is accessible in mobile sheet
    await expect(page.locator("text=Borrower Pipeline")).toBeVisible()
  })
})
