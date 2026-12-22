/*
 * Salinity Shield AI — ESP32 / ESP32-S3 Sensor Node Firmware TEMPLATE
 *
 * IMPORTANT:
 * - This is a software integration template. Sensor-specific RS485/Modbus
 *   register addresses, baud rates, and calibration equations MUST be filled
 *   in from your specific probe manufacturer datasheet before field deployment.
 * - Never hardcode production credentials in version control.
 */

#include <WiFi.h>
#include <HTTPClient.h>
#include <esp_task_wdt.h>

// ── Configuration (fill from IoT Device Onboarding page) ──
const char* WIFI_SSID       = "YOUR_WIFI_SSID";
const char* WIFI_PASSWORD   = "YOUR_WIFI_PASSWORD";
const char* SERVER_URL      = "http://YOUR_SERVER_HOST:5000/api/iot/telemetry";
const char* HEARTBEAT_URL   = "http://YOUR_SERVER_HOST:5000/api/iot/devices/YOUR_DEVICE_ID/heartbeat";
const char* DEVICE_ID       = "YOUR_DEVICE_ID";
const char* FARM_ID         = "YOUR_FARM_ID";
const char* DEVICE_API_KEY  = "YOUR_ONE_TIME_DEVICE_API_KEY";

const unsigned long POLL_INTERVAL_MS = 300000; // 5 minutes
const unsigned long OFFLINE_FAILSAFE_MS = 60000; // 60s offline threshold for edge fail-safe
const unsigned long DRY_RUN_FAILSAFE_MS = 15000; // 15s zero-flow dry-run cut-off
const unsigned long MAX_PUMP_ON_SECONDS = 1800;  // Hard cap: 30 min max continuous pump run
unsigned long seqCounter = 1;
unsigned long highSalinityOfflineStartMs = 0;
unsigned long dryRunStartMs = 0;
unsigned long pumpOnStartMs = 0;
volatile unsigned long flowPulses = 0;

// ── Relay / Actuator / Sensor Pin Definitions (adjust for your relay board) ──
const int PUMP_RELAY_PIN = 26;         // Borewell pump relay (HIGH = ON, LOW = OFF)
const int INTAKE_VALVE_PIN = 27;       // Intake sluice valve relay (HIGH = OPEN, LOW = CLOSED)
const int SSD_SUMP_RELAY_PIN = 25;     // Sub-surface drainage sump pump relay (HIGH = ON, LOW = OFF)
const int FLOW_METER_PIN = 34;         // Hall-effect flow sensor pulse input
const int MANUAL_OVERRIDE_SW_PIN = 35; // Physical hardware override toggle switch

void IRAM_ATTR onFlowPulse() { flowPulses++; }

// Simple offline ring buffer (stores up to 12 unsent JSON payloads during Wi-Fi outages)
const int BUFFER_SIZE = 12;
String offlineBuffer[BUFFER_SIZE];
int bufHead = 0, bufCount = 0;

void enqueuePayload(const String& json) {
  int idx = (bufHead + bufCount) % BUFFER_SIZE;
  offlineBuffer[idx] = json;
  if (bufCount < BUFFER_SIZE) bufCount++;
  else bufHead = (bufHead + 1) % BUFFER_SIZE;
}

bool postJson(const char* url, const String& body) {
  if (WiFi.status() != WL_CONNECTED) return false;
  HTTPClient http;
  http.begin(url);
  http.addHeader("Content-Type", "application/json");
  http.addHeader("x-device-key", DEVICE_API_KEY);
  int code = http.POST(body);
  http.end();
  Serial.printf("[HTTP] POST %s -> %d\n", url, code);
  return code >= 200 && code < 300;
}

void flushOfflineBuffer() {
  while (bufCount > 0 && WiFi.status() == WL_CONNECTED) {
    if (postJson(SERVER_URL, offlineBuffer[bufHead])) {
      bufHead = (bufHead + 1) % BUFFER_SIZE;
      bufCount--;
    } else {
      break;
    }
  }
}

void setup() {
  Serial.begin(115200);
  pinMode(PUMP_RELAY_PIN, OUTPUT);
  pinMode(INTAKE_VALVE_PIN, OUTPUT);
  pinMode(SSD_SUMP_RELAY_PIN, OUTPUT);
  pinMode(FLOW_METER_PIN, INPUT_PULLUP);
  pinMode(MANUAL_OVERRIDE_SW_PIN, INPUT_PULLUP);
  attachInterrupt(digitalPinToInterrupt(FLOW_METER_PIN), onFlowPulse, RISING);
  digitalWrite(PUMP_RELAY_PIN, HIGH);
  digitalWrite(INTAKE_VALVE_PIN, HIGH);
  digitalWrite(SSD_SUMP_RELAY_PIN, LOW);
#if defined(ESP_IDF_VERSION) && ESP_IDF_VERSION >= ESP_IDF_VERSION_VAL(5, 0, 0)
  esp_task_wdt_config_t wdt_config = { .timeout_ms = 30000, .idle_core_mask = 0, .trigger_panic = true };
  esp_task_wdt_reconfigure(&wdt_config);
#else
  esp_task_wdt_init(30, true);
#endif
  esp_task_wdt_add(NULL);

  WiFi.begin(WIFI_SSID, WIFI_PASSWORD);
  Serial.print("Connecting Wi-Fi");
  while (WiFi.status() != WL_CONNECTED) {
    delay(500);
    Serial.print(".");
  }
  Serial.println("\nWi-Fi connected.");
}

// MQTT downlink /command callback stub (wire with PubSubClient::setCallback)
void onMqttCommand(const char* topic, byte* payload, unsigned int length) {
  String msg;
  for (unsigned int i = 0; i < length; i++) msg += (char)payload[i];
  Serial.printf("[MQTT] Command on %s: %s\n", topic, msg.c_str());

  if (digitalRead(MANUAL_OVERRIDE_SW_PIN) == LOW) {
    Serial.println("[MQTT] Hardware manual override switch active — command ignored.");
    return;
  }

  // Parse command & toggle relays safely (pump off before valve close)
  if (msg.indexOf("STOP_BOREWELL_PUMP") >= 0 || msg.indexOf("CUT_PUMP_RELAY_DRY_RUN") >= 0) {
    digitalWrite(PUMP_RELAY_PIN, LOW);
  }
  if (msg.indexOf("CLOSE_INTAKE_SLUICE_VALVE") >= 0 || msg.indexOf("PRECLOSE_INTAKE_SLUICE_VALVE") >= 0) {
    digitalWrite(PUMP_RELAY_PIN, LOW);
    digitalWrite(INTAKE_VALVE_PIN, LOW);
  }
  if (msg.indexOf("START_SSD_SUMP_PUMP") >= 0) {
    digitalWrite(SSD_SUMP_RELAY_PIN, HIGH);
  }
  // TODO: Publish JSON ack {"executionId":"...","deviceId":DEVICE_ID,"state":"OFF","status":"CONFIRMED"} to /ack
}

void evaluateDryRunFailSafe() {
  bool pumpOn = digitalRead(PUMP_RELAY_PIN) == HIGH;
  if (pumpOn && flowPulses == 0) {
    if (dryRunStartMs == 0) dryRunStartMs = millis();
    if (millis() - dryRunStartMs >= DRY_RUN_FAILSAFE_MS) {
      digitalWrite(PUMP_RELAY_PIN, LOW);
      Serial.println("[FAIL-SAFE] Dry-run zero-flow >= 15s: Borewell pump de-energized.");
    }
  } else {
    dryRunStartMs = 0;
  }
}

// Local Offline Edge Fail-Safe: shut down pump & intake if GW EC >= 4.0 dS/m persists for 60s offline
void evaluateOfflineEdgeFailSafe(float groundwaterEC) {
  if (WiFi.status() != WL_CONNECTED && groundwaterEC >= 4.0) {
    if (highSalinityOfflineStartMs == 0) {
      highSalinityOfflineStartMs = millis();
    } else if (millis() - highSalinityOfflineStartMs >= OFFLINE_FAILSAFE_MS) {
      digitalWrite(PUMP_RELAY_PIN, LOW);
      digitalWrite(INTAKE_VALVE_PIN, LOW);
      Serial.println("[FAIL-SAFE] Offline GW EC >= 4.0 dS/m for 60s — PUMP & VALVE shut off locally.");
    }
  } else {
    highSalinityOfflineStartMs = 0;
  }
}

void evaluateMaxPumpRunGuard() {
  if (digitalRead(PUMP_RELAY_PIN) == HIGH) {
    if (pumpOnStartMs == 0) pumpOnStartMs = millis();
    if (millis() - pumpOnStartMs >= MAX_PUMP_ON_SECONDS * 1000UL) {
      digitalWrite(PUMP_RELAY_PIN, LOW);
      Serial.println("[FAIL-SAFE] MAX_PUMP_ON_SECONDS exceeded — Pump forced OFF.");
    }
  } else {
    pumpOnStartMs = 0;
  }
}

void loop() {
  esp_task_wdt_reset();
  evaluateDryRunFailSafe();
  evaluateMaxPumpRunGuard();
  // PLACEHOLDER: Replace with actual RS485/Modbus sensor polling per probe datasheet
  float soilEC = 0.0;
  float groundwaterEC = 0.0;
  float tds = 0.0;
  float soilPH = 7.0;
  float moisture = 0.0;
  float waterLevel = 0.0;

  evaluateOfflineEdgeFailSafe(groundwaterEC);

  String payload = "{";
  payload += "\"deviceId\":\"" + String(DEVICE_ID) + "\",";
  payload += "\"farmId\":\"" + String(FARM_ID) + "\",";
  payload += "\"sequenceNumber\":" + String(seqCounter++) + ",";
  payload += "\"measurements\":{";
  payload += "\"soilEC\":{\"value\":" + String(soilEC, 2) + ",\"unit\":\"dS/m\"},";
  payload += "\"groundwaterEC\":{\"value\":" + String(groundwaterEC, 2) + ",\"unit\":\"dS/m\"},";
  payload += "\"tds\":{\"value\":" + String(tds, 0) + ",\"unit\":\"ppm\"},";
  payload += "\"soilPH\":{\"value\":" + String(soilPH, 2) + ",\"unit\":\"pH\"},";
  payload += "\"moisture\":{\"value\":" + String(moisture, 1) + ",\"unit\":\"%\"},";
  payload += "\"waterLevel\":{\"value\":" + String(waterLevel, 2) + ",\"unit\":\"m\"}";
  payload += "},";
  payload += "\"signalRssi\":" + String(WiFi.RSSI());
  payload += "}";

  flushOfflineBuffer();
  if (!postJson(SERVER_URL, payload)) {
    enqueuePayload(payload);
    Serial.println("[Buffer] Queued reading for retry.");
  }

  delay(POLL_INTERVAL_MS);
}
