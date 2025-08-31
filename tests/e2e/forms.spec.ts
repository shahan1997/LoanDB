import { test, expect } from "@playwright/test"

test.describe("Form Validation", () => {
  test.beforeEach(async ({ page }) => {
    await page.goto("/")

    // Wait for dashboard to load and select a borrower
    await page.waitForSelector('[data-testid="borrower-card"]', { timeout: 10000 })
    await page.locator('[data-testid="borrower-card"]').first().click()

    // Wait for borrower details to load
    await expect(page.locator('[data-testid="borrower-details"]')).toBeVisible()

    // Expand AI explainability section
    await page.locator('[data-testid="ai-explainability-trigger"]').click()
  })

  test("should validate escalate form", async ({ page }) => {
    // Click escalate button
    await page.locator("text=Escalate to Credit Committee").click()

    // Verify dialog opens
    await expect(page.locator("text=Escalate to Credit Committee").nth(1)).toBeVisible()

    // Try to submit without required fields
    await page.locator('button[type="submit"]').click()

    // Check for validation errors
    await expect(page.locator("text=Please provide additional context")).toBeVisible()

    // Fill in required fields
    await page
      .locator('textarea[placeholder*="Provide detailed context"]')
      .fill("This is a test escalation with sufficient context for validation.")

    // Submit form
    await page.locator('button[type="submit"]').click()

    // Verify form submission (dialog should close)
    await expect(page.locator("text=Escalate to Credit Committee").nth(1)).not.toBeVisible()
  })

  test("should validate request documents form", async ({ page }) => {
    // Click request documents button
    await page.locator("text=Request Documents").click()

    // Verify dialog opens
    await expect(page.locator("text=Request Documents").nth(1)).toBeVisible()

    // Try to submit without selecting documents
    await page.locator('button[type="submit"]').click()

    // Check for validation errors
    await expect(page.locator("text=At least one document type must be selected")).toBeVisible()

    // Select some document types
    await page.locator("text=Recent Payslips").click()
    await page.locator("text=Bank Statements").click()

    // Submit form
    await page.locator('button[type="submit"]').click()

    // Verify form submission (dialog should close)
    await expect(page.locator("text=Request Documents").nth(1)).not.toBeVisible()
  })

  test("should handle form loading states", async ({ page }) => {
    // Click escalate button
    await page.locator("text=Escalate to Credit Committee").click()

    // Fill in required fields
    await page.locator('textarea[placeholder*="Provide detailed context"]').fill("Test escalation context")

    // Submit form and check for loading state
    await page.locator('button[type="submit"]').click()

    // Should show loading spinner briefly
    await expect(page.locator(".animate-spin")).toBeVisible()
  })
})
