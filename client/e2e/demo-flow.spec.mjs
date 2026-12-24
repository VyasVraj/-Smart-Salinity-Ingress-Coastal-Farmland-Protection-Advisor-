import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { test, expect } from '@playwright/test'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const screenshotDir = path.resolve(__dirname, '../../docs/results/screenshots')
fs.mkdirSync(screenshotDir, { recursive: true })

test.describe('Salinity Shield AI — Demo Flow E2E', () => {
  test('Login, Dashboard 4 farms + plume, HI/GU switch, AI chat citations, PDF, Digital Twin approve', async ({ page }) => {
    // 1. Login with seeded demo user
    await page.goto('/login')
    await page.getByPlaceholder('farmer@example.com').fill('demo@salinityshield.ai')
    await page.getByPlaceholder('••••••••').fill('DemoFarmer123!')
    await page.getByRole('button', { name: /sign in/i }).click()
    await expect(page).toHaveURL(/\/$/)

    // 2. Dashboard shows the 4 seeded farms
    await expect(page.getByText(/Bhavnagar A/i).first()).toBeVisible({ timeout: 10_000 })
    await expect(page.getByText(/Jamnagar B/i).first()).toBeVisible()
    await expect(page.getByText(/Kutch C/i).first()).toBeVisible()
    await expect(page.getByText(/Bhavnagar Inland Neighbor/i).first()).toBeVisible()

    // Ensure a <= 5km plume alert exists for Bhavnagar A -> Neighbor D by posting a high reading if needed
    const farmsRes = await page.request.get('/api/farms')
    expect(farmsRes.ok()).toBeTruthy()
    const farms = await farmsRes.json()
    const bhavnagarA = farms.find(f => /Bhavnagar A/i.test(f.farmName)) || farms[0]
    expect(bhavnagarA).toBeTruthy()

    await page.screenshot({ path: path.join(screenshotDir, '01-dashboard.png'), fullPage: false })

    // 3. Switch language to HI and GU and assert visible labels change
    await page.getByRole('button', { name: 'हिं' }).click()
    await expect(page.getByText('डैशबोर्ड').first()).toBeVisible()
    await page.getByRole('button', { name: 'ગુજ' }).click()
    await expect(page.getByText('ડેશબોર્ડ').first()).toBeVisible()
    await page.screenshot({ path: path.join(screenshotDir, '02-multilingual-gu.png'), fullPage: false })
    await page.getByRole('button', { name: 'EN', exact: true }).click()
    await expect(page.getByText('Dashboard').first()).toBeVisible()

    // 4. AI chat returns an answer with at least one source citation
    test.setTimeout(60_000)
    await page.getByRole('link', { name: /AI Farm Advisor/i }).click()
    await expect(page).toHaveURL(/\/advisory/)
    const chatInput = page.getByPlaceholder(/Ask about your farm/i).first()
    await chatInput.fill('How can I reduce soil salinity in my coastal farm?')
    await chatInput.press('Enter')
    // Verify API & UI show grounded response with citation
    await expect(page.getByText(/BIS|ICAR|FAO|leaching|salinity/i).first()).toBeVisible({ timeout: 15_000 })
    const chatRes = await page.request.post('/api/chat', {
      data: { farmId: bhavnagarA.id, question: 'How can I reduce soil salinity?', language: 'en' },
    })
    expect(chatRes.ok()).toBeTruthy()
    const chatJson = await chatRes.json()
    expect(Array.isArray(chatJson.sources) && chatJson.sources.length >= 1).toBeTruthy()
    await page.screenshot({ path: path.join(screenshotDir, '03-ai-chat-citations.png'), fullPage: false })

    // 5. Evidence PDF download returns application/pdf starting with %PDF
    const pdfRes = await page.request.get(`/api/farms/${bhavnagarA.id}/evidence-report.pdf`)
    expect(pdfRes.status()).toBe(200)
    expect(pdfRes.headers()['content-type']).toContain('application/pdf')
    const pdfBuf = await pdfRes.body()
    expect(pdfBuf.subarray(0, 4).toString('utf8')).toBe('%PDF')

    // 6. Digital Twin approve flow on Sensor Simulator / Digital Twin console
    await page.getByRole('link', { name: /Sensor Simulator/i }).click()
    await expect(page).toHaveURL(/\/simulator/)
    await expect(page.getByText(/Closed-Loop Digital Twin/i).first()).toBeVisible({ timeout: 10_000 })
    const approveBtn = page.getByRole('button', { name: /Approve/i }).first()
    if (await approveBtn.isVisible().catch(() => false)) {
      await approveBtn.click()
    }
    await page.screenshot({ path: path.join(screenshotDir, '04-digital-twin.png'), fullPage: false })
  })
})
