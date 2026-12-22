// Read-only ESP32 GNSS adapter for a closed exercise.
// The GNSS module must provide NMEA GGA and RMC sentences on UART2.
#include <TinyGPSPlus.h>
TinyGPSPlus gps;
unsigned long lastSend = 0;

void setup() {
  Serial.begin(115200);
  Serial2.begin(9600, SERIAL_8N1, 16, -1);
}

void loop() {
  while (Serial2.available()) gps.encode(Serial2.read());
  if (millis() - lastSend < 3000) return;
  if (!gps.location.isValid() || !gps.location.isUpdated() ||
      gps.location.age() > 2000 || !gps.hdop.isValid() || gps.hdop.age() > 3000 ||
      gps.hdop.hdop() <= 0 || gps.hdop.hdop() > 5) return;
  lastSend = millis();
  Serial.print("FIX,");
  Serial.print(gps.location.lat(), 6);
  Serial.print(',');
  Serial.print(gps.location.lng(), 6);
  Serial.print(',');
  Serial.println(gps.hdop.hdop(), 2);
}
