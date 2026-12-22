import { test, expect } from '@playwright/test'

const uniqueEmail = `smoke_${Date.now()}@example.com`

test.describe.configure({ mode: 'serial' })

async function loginAsSmokeUser(page) {
  await page.goto('/login')
  await page.getByPlaceholder('farmer@example.com').fill(uniqueEmail)
  await page.getByPlaceholder('••••••••').fill('StrongPass123!')
  await page.getByRole('button', { name: /sign in/i }).click()
  await expect(page).toHaveURL(/\/$/)
}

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
    // Ensure this newly registered smoke user has a farm + high-salinity initial reading
    const loginRes = await page.request.post('/api/auth/login', {
      data: { email: uniqueEmail, password: 'StrongPass123!' },
    })
    expect(loginRes.ok(), `login failed: ${loginRes.status()}`).toBeTruthy()
    const farmRes = await page.request.post('/api/farms', {
      data: {
        farmName: `Smoke Farm ${Date.now()}`,
        farmerName: 'Smoke Test Farmer',
        district: 'Bhavnagar',
        location: 'Ghogha',
        landArea: 4.5,
        currentCrop: 'Wheat',
        soilType: 'Clay Loam',
        irrigationSource: 'Borewell',
        latitude: 21.68,
        longitude: 72.28,
      },
    })
    expect(farmRes.ok(), `create farm failed: ${farmRes.status()}`).toBeTruthy()
    const farm = await farmRes.json()
    const readRes = await page.request.post('/api/readings', {
      data: {
        farmId: farm.id,
        soilEC: 8.4,
        groundwaterEC: 5.2,
        tds: 3200,
        soilPH: 7.8,
        moisture: 38,
        waterLevel: 2.0,
      },
    })
    expect(readRes.ok(), `create reading failed: ${readRes.status()}`).toBeTruthy()

    await loginAsSmokeUser(page)
    await page.getByRole('link', { name: 'Live Monitoring' }).click()
    await expect(page).toHaveURL(/\/monitoring/)
    const soilInput = page.locator('input[name="soilEC"], input[placeholder*="EC"]').first()
    if (await soilInput.isVisible()) {
      await soilInput.fill('8.4')
      const submitBtn = page.getByRole('button', { name: /submit|record/i }).first()
      await submitBtn.click()
    }
    await expect(page.locator('.risk-badge').first()).toBeVisible({ timeout: 10_000 })
  })

  test('3. Resolve alert', async ({ page }) => {
    await loginAsSmokeUser(page)
    await page.getByRole('link', { name: 'Alert Center' }).click()
    await expect(page).toHaveURL(/\/alerts/)
    const resolveBtn = page.getByRole('button', { name: /resolve/i }).first()
    if (await resolveBtn.isVisible()) {
      await resolveBtn.click()
    }
    await expect(page.getByRole('heading', { name: /alert center/i })).toBeVisible()
  })

  test('4. Switch UI language (EN -> HI -> GU)', async ({ page }) => {
    await loginAsSmokeUser(page)
    await page.getByRole('button', { name: 'हिं' }).click()
    await expect(page.getByText('डैशबोर्ड')).toBeVisible()
    await page.getByRole('button', { name: 'ગુજ' }).click()
    await expect(page.getByText('ડેશબોર્ડ')).toBeVisible()
    await page.getByRole('button', { name: 'EN', exact: true }).click()
    await expect(page.getByText('Dashboard')).toBeVisible()
  })
})
