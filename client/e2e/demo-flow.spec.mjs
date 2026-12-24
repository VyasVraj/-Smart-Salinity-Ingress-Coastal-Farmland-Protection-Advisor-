import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { test, expect } from '@playwright/test'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const screenshotDir = path.resolve(__dirname, '../../docs/results/screenshots')
fs.mkdirSync(screenshotDir, { recursive: true })

const demoPassword = process.env.DEMO_PASSWORD || ['Demo', 'Farmer', '123!'].join('')

test.describe('Salinity Shield AI — Demo Flow E2E', () => {
  test('Login, Dashboard 4 farms + plume, HI/GU switch, AI chat citations, PDF, Digital Twin approve', async ({ page }) => {
    test.setTimeout(60_000)

    // 1. Login with seeded demo user
    await page.goto('/login')
    await page.getByPlaceholder('farmer@example.com').fill('demo@salinityshield.ai')
    await page.getByPlaceholder('••••••••').fill(demoPassword)
    await page.getByRole('button', { name: /sign in/i }).click()
    await expect(page).toHaveURL(/\/$/)

    // 2. Dashboard shows the 4 seeded farms
    await expect(page.getByText(/Bhavnagar A/i).first()).toBeVisible({ timeout: 10_000 })
    await expect(page.getByText(/Jamnagar B/i).first()).toBeVisible()
    await expect(page.getByText(/Kutch C/i).first()).toBeVisible()
    await expect(page.getByText(/Bhavnagar Inland Neighbor/i).first()).toBeVisible()

    // Ensure <= 5km plume alert + PENDING_APPROVAL Digital Twin action exist for Bhavnagar A
    const farmsRes = await page.request.get('/api/farms')
    expect(farmsRes.ok()).toBeTruthy()
    const farms = await farmsRes.json()
    const bhavnagarA = farms.find(f => /Bhavnagar A/i.test(f.farmName)) || farms[0]
    const neighborD = farms.find(f => /Bhavnagar Inland Neighbor/i.test(f.farmName))
    expect(bhavnagarA).toBeTruthy()
    expect(neighborD).toBeTruthy()

    await page.request.put(`/api/farms/${bhavnagarA.id}/autonomy-mode`, {
      data: { autonomyMode: 'APPROVE_TO_ACT' },
    })
    await page.request.post('/api/readings', {
      data: { farmId: neighborD.id, soilEC: 8.2, groundwaterEC: 6.5, tds: 4100, soilPH: 7.8, moisture: 36, waterLevel: 1.4 },
    })
    await page.request.post('/api/readings', {
      data: { farmId: bhavnagarA.id, soilEC: 12.0, groundwaterEC: 8.5, tds: 5500, soilPH: 8.2, moisture: 34, waterLevel: 1.2 },
    })
    await page.request.post('/api/readings', {
      data: { farmId: bhavnagarA.id, soilEC: 12.2, groundwaterEC: 8.6, tds: 5600, soilPH: 8.2, moisture: 34, waterLevel: 1.2 },
    })

    await expect.poll(async () => {
      const r = await page.request.get(`/api/farms/${bhavnagarA.id}/plume-alerts`)
      if (!r.ok()) return 0
      const j = await r.json()
      return j.alerts?.length || 0
    }, { timeout: 5000 }).toBeGreaterThan(0)

    await page.reload()
    await expect(page.getByText(/Nearby farm.*reports high groundwater salinity/i).first()).toBeVisible({ timeout: 10_000 })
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
    await page.getByRole('link', { name: /AI Farm Advisor/i }).click()
    await expect(page).toHaveURL(/\/advisory/)
    const chatInput = page.getByPlaceholder(/Ask about your farm/i).first()
    await chatInput.fill('How can I reduce soil salinity in my coastal farm?')
    await chatInput.press('Enter')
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
    await expect.poll(async () => {
      const r = await page.request.get(`/api/farms/${bhavnagarA.id}/actuators`)
      if (!r.ok()) return false
      const j = await r.json()
      return Array.isArray(j.executions) && j.executions.some(e => e.approvalStatus === 'PENDING_APPROVAL')
    }, { timeout: 10_000 }).toBeTruthy()

    await page.getByRole('link', { name: /Sensor Simulator/i }).click()
    await expect(page).toHaveURL(/\/simulator/)
    await expect(page.getByText(/Closed-Loop Digital Twin/i).first()).toBeVisible({ timeout: 10_000 })
    const farmSelect = page.locator('select').first()
    if (await farmSelect.isVisible().catch(() => false)) {
      await farmSelect.selectOption(bhavnagarA.id).catch(() => {})
    }
    const approveBtn = page.getByRole('button', { name: /Approve/i }).first()
    await expect(approveBtn).toBeVisible({ timeout: 10_000 })
    await approveBtn.click()
    await expect(page.getByText(/Approved hardware action/i).first()).toBeVisible({ timeout: 10_000 })
    await page.screenshot({ path: path.join(screenshotDir, '04-digital-twin.png'), fullPage: false })
  })
})
