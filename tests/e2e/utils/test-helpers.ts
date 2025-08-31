import { type Page, expect } from "@playwright/test"

export class DashboardPage {
  constructor(private page: Page) {}

  async goto() {
    await this.page.goto("/")
    await expect(this.page.locator("h1")).toContainText("DemoApp")
  }

  async waitForPipelineLoad() {
    await this.page.waitForSelector('[data-testid="borrower-card"]', { timeout: 10000 })
  }

  async selectFirstBorrower() {
    const firstBorrower = this.page.locator('[data-testid="borrower-card"]').first()
    await firstBorrower.click()
    await expect(this.page.locator('[data-testid="borrower-details"]')).toBeVisible()
    return firstBorrower
  }

  async expandAIExplainability() {
    await this.page.locator('[data-testid="ai-explainability-trigger"]').click()
    await expect(this.page.locator('[data-testid="ai-explainability-content"]')).toBeVisible()
  }

  async switchToTab(tabName: "New" | "In Review" | "Approved") {
    await this.page.locator(`text=${tabName}`).click()
    await expect(this.page.locator('[data-state="active"]')).toContainText(tabName)
  }

  async openMobileMenu() {
    await this.page.locator('[data-testid="mobile-menu-trigger"]').click()
  }

  async getConsoleMessages(): Promise<string[]> {
    const messages: string[] = []
    this.page.on("console", (msg) => {
      if (msg.text().includes("[v0]")) {
        messages.push(msg.text())
      }
    })
    return messages
  }
}

export class FormHelpers {
  constructor(private page: Page) {}

  async fillEscalateForm(context: string, reason?: string) {
    await this.page.locator('textarea[placeholder*="Provide detailed context"]').fill(context)

    if (reason) {
      await this.page.locator("select").first().selectOption(reason)
    }
  }

  async selectDocumentTypes(types: string[]) {
    for (const type of types) {
      await this.page.locator(`text=${type}`).click()
    }
  }

  async submitForm() {
    await this.page.locator('button[type="submit"]').click()
  }

  async expectValidationError(message: string) {
    await expect(this.page.locator(`text=${message}`)).toBeVisible()
  }

  async expectFormClosed(dialogTitle: string) {
    await expect(this.page.locator(`text=${dialogTitle}`).nth(1)).not.toBeVisible()
  }
}
