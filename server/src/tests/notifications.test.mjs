import assert from 'node:assert/strict'
import {
  meetsSeverityThreshold,
  formatAlertNotificationBody,
} from '../notifications/notificationService.js'

import { MockNotificationProvider as DirectMockProvider } from '../notifications/MockNotificationProvider.js'

let passed = 0
let failed = 0

async function test(name, fn) {
  try {
    await fn()
    passed++
    console.log(`  ✓ ${name}`)
  } catch (err) {
    failed++
    console.error(`  ✗ ${name}: ${err.message}`)
  }
}

console.log('\n📲 Notification Provider & Dispatch Tests\n')

await test('meetsSeverityThreshold respects MEDIUM / HIGH / CRITICAL ordering', () => {
  assert.equal(meetsSeverityThreshold('LOW', 'HIGH'), false)
  assert.equal(meetsSeverityThreshold('MEDIUM', 'HIGH'), false)
  assert.equal(meetsSeverityThreshold('HIGH', 'HIGH'), true)
  assert.equal(meetsSeverityThreshold('CRITICAL', 'HIGH'), true)
  assert.equal(meetsSeverityThreshold('MEDIUM', 'MEDIUM'), true)
})

await test('formatAlertNotificationBody localizes for en, hi, and gu', () => {
  const en = formatAlertNotificationBody({ farmName: 'Bhavnagar A', severity: 'CRITICAL', title: 'Salinity Surge', message: 'EC 8.2 dS/m', language: 'en' })
  const hi = formatAlertNotificationBody({ farmName: 'Bhavnagar A', severity: 'CRITICAL', title: 'लवणता चेतावनी', message: 'EC 8.2 dS/m', language: 'hi' })
  const gu = formatAlertNotificationBody({ farmName: 'Bhavnagar A', severity: 'CRITICAL', title: 'ખારાશ ચેતવણી', message: 'EC 8.2 dS/m', language: 'gu' })
  assert.ok(en.includes('Alert'))
  assert.ok(hi.includes('चेतावनी'))
  assert.ok(gu.includes('ચેતવણી'))
})

await test('MockNotificationProvider records SMS and WHATSAPP dispatches as MOCKED', async () => {
  const provider = new DirectMockProvider()
  const r1 = await provider.send({ to: '+919876543210', channel: 'SMS', body: 'Test SMS' })
  const r2 = await provider.send({ to: '+919876543210', channel: 'WHATSAPP', body: 'Test WA' })
  assert.equal(r1.ok, true)
  assert.equal(r1.status, 'MOCKED')
  assert.equal(r2.status, 'MOCKED')
  assert.equal(provider.sentMessages.length, 2)
})

console.log(`\n📊 Notification Results: ${passed} passed, ${failed} failed\n`)
if (failed > 0) process.exit(1)
