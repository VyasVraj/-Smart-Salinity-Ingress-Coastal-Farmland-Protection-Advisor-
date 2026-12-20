# Farmer Alert Notifications (SMS & WhatsApp)

## 1. Provider Modes
- `NOTIFICATION_PROVIDER=mock` (default): Uses `MockNotificationProvider`; records every dispatch in `NotificationLog` with `status = 'MOCKED'` without external network calls.
- `NOTIFICATION_PROVIDER=twilio`: Uses `TwilioProvider` via Twilio REST API (`TWILIO_ACCOUNT_SID`, `TWILIO_AUTH_TOKEN`, `TWILIO_FROM_SMS`, `TWILIO_FROM_WHATSAPP`). **Live delivery has NOT been verified in this repo.**

## 2. WhatsApp Pre-Approved Template Requirement
- Meta/Twilio WhatsApp Business API requires pre-approved message templates for business-initiated notifications.
- Set `TWILIO_WHATSAPP_TEMPLATE_SID` when an approved WhatsApp template is configured.
- If a user's `notifyChannel` is `WHATSAPP` and `TWILIO_WHATSAPP_TEMPLATE_SID` is empty, `notificationService.js` automatically falls back to `SMS` and records the fallback in `NotificationLog`.

## 3. India TRAI DLT Registration (Required for Production SMS in India)
Before sending live commercial/service SMS to Indian farmers (`+91`), operators must:
1. Register as a **Principal Entity** on an Indian telecom DLT portal (Jio, Airtel, Vodafone Idea, BSNL, or Videocon).
2. Register a 6-character **Sender ID (Header)** for agricultural alerts.
3. Register and get approval for localized **SMS Content Templates** (English, Hindi, Gujarati) with exact variable placeholders (`{#var#}`).
4. Pass the approved DLT Template ID / PE ID via your SMS aggregator / Twilio India configuration.
