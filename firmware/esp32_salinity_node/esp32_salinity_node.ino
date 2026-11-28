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

// ── Configuration (fill from IoT Device Onboarding page) ──
const char* WIFI_SSID       = "YOUR_WIFI_SSID";
const char* WIFI_PASSWORD   = "YOUR_WIFI_PASSWORD";
const char* SERVER_URL      = "http://YOUR_SERVER_HOST:5000/api/iot/telemetry";
const char* HEARTBEAT_URL   = "http://YOUR_SERVER_HOST:5000/api/iot/devices/YOUR_DEVICE_ID/heartbeat";
const char* DEVICE_ID       = "YOUR_DEVICE_ID";
const char* FARM_ID         = "YOUR_FARM_ID";
const char* DEVICE_API_KEY  = "YOUR_ONE_TIME_DEVICE_API_KEY";

const unsigned long POLL_INTERVAL_MS = 300000; // 5 minutes
unsigned long seqCounter = 1;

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
  WiFi.begin(WIFI_SSID, WIFI_PASSWORD);
  Serial.print("Connecting Wi-Fi");
  while (WiFi.status() != WL_CONNECTED) {
    delay(500);
    Serial.print(".");
  }
  Serial.println("\nWi-Fi connected.");
}

void loop() {
  // PLACEHOLDER: Replace with actual RS485/Modbus sensor polling per probe datasheet
  float soilEC = 0.0;
  float groundwaterEC = 0.0;
  float tds = 0.0;
  float soilPH = 7.0;
  float moisture = 0.0;
  float waterLevel = 0.0;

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
