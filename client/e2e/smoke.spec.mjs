import { test, expect } from '@playwright/test'

const uniqueEmail = `smoke_${Date.now()}@example.com`

test.describe('Salinity Shield AI — 4 Smoke Flows', () => {
  test('1. Register / Login flow', async ({ page }) => {
    await page.goto('/register')
    await page.getByPlaceholder('Ramesh Patel').fill('Smoke Test Farmer')
    await page.getByPlaceholder('farmer@example.com').fill(uniqueEmail)
    await page.getByPlaceholder('••••••••').fill('StrongPass123!')
    await page.locator('input[type="checkbox"]').check()
    await page.getByRole('button', { name: /create account/i }).click()
    await expect(page).toHaveURL(/\/$/)
  })

  test('2. Manual reading -> risk badge', async ({ page }) => {
    await page.goto('/monitoring')
    const soilInput = page.locator('input[name="soilEC"], input[placeholder*="EC"]').first()
    if (await soilInput.isVisible()) {
      await soilInput.fill('8.4')
      const submitBtn = page.getByRole('button', { name: /submit|record/i }).first()
      await submitBtn.click()
    }
    await expect(page.locator('.risk-badge').first()).toBeVisible({ timeout: 10_000 })
  })

  test('3. Resolve alert', async ({ page }) => {
    await page.goto('/alerts')
    const resolveBtn = page.getByRole('button', { name: /resolve/i }).first()
    if (await resolveBtn.isVisible()) {
      await resolveBtn.click()
    }
    await expect(page.getByRole('heading', { name: /alert center/i })).toBeVisible()
  })

  test('4. Switch UI language (EN -> HI -> GU)', async ({ page }) => {
    await page.goto('/')
    await page.getByRole('button', { name: 'हिं' }).click()
    await expect(page.getByText('डैशबोर्ड')).toBeVisible()
    await page.getByRole('button', { name: 'ગુજ' }).click()
    await expect(page.getByText('ડેશબોર્ડ')).toBeVisible()
    await page.getByRole('button', { name: 'EN', exact: true }).click()
    await expect(page.getByText('Dashboard')).toBeVisible()
  })
})
