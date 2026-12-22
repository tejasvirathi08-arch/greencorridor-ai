// Isolated tabletop model. Set to 1 for a separate peripheral-equipped ESP32.
#define EXPANDED 0
#if EXPANDED
#include <Wire.h>
#include <SPI.h>
#include <Adafruit_GFX.h>
#include <Adafruit_SSD1306.h>
#include <MFRC522.h>
#include <TinyGPSPlus.h>
Adafruit_SSD1306 screen(128,64,&Wire,-1);
MFRC522 reader(5,27);
TinyGPSPlus gps;
bool displayReady=false;
unsigned long lastTag=0,painted=0;
const byte modelTag[]={0xDE,0xAD,0xBE,0xEF}; // Replace with your toy tag ID.
#endif
const int greenPin=EXPANDED?25:18, redPin=EXPANDED?26:19;
unsigned long lastUpdate=0;
bool green=false,connected=false;

void setup(){
 Serial.begin(115200);
 pinMode(greenPin,OUTPUT);
 pinMode(redPin,OUTPUT);
 digitalWrite(redPin,HIGH);
#if EXPANDED
 pinMode(32,OUTPUT);
 Wire.begin(21,22);
 displayReady=screen.begin(SSD1306_SWITCHCAPVCC,0x3C);
 SPI.begin(18,19,23,5);
 reader.PCD_Init();
 Serial2.begin(9600,SERIAL_8N1,16,17);
#endif
}
void loop(){
 unsigned long now=millis();
 while(Serial.available()){
  green=Serial.read()=='G';
  connected=true;
  lastUpdate=now;
 }
#if EXPANDED
 while(Serial2.available())gps.encode(Serial2.read());
 if(reader.PICC_IsNewCardPresent() && reader.PICC_ReadCardSerial()){
  bool match=reader.uid.size==sizeof(modelTag);
  for(byte i=0;match&&i<sizeof(modelTag);i++)match=reader.uid.uidByte[i]==modelTag[i];
  if(match)lastTag=now;
  reader.PICC_HaltA();
 }
 digitalWrite(32,lastTag&&now-lastTag<100);
#endif
 if(now-lastUpdate>4000)green=false;
 bool light=green;
#if EXPANDED
 // Standalone RFID mode is disabled once the serial simulator takes control.
 if(!connected && lastTag && now-lastTag<3000)light=true;
 if(displayReady && now-painted>=300){
  painted=now;
  screen.clearDisplay();
  screen.setTextColor(SSD1306_WHITE);
  screen.setTextSize(1);
  screen.setCursor(0,0);
  screen.println("JAIPUR / MODEL ONLY");
  screen.println(light?"Priority green":"Normal red");
  screen.println(connected?"USB mode":"Toy tag mode");
  screen.println(gps.location.isValid()&&gps.location.age()<5000?"GPS fix":"Waiting for GPS");
  screen.display();
 }
#endif
 digitalWrite(greenPin,light);
 digitalWrite(redPin,!light);
 delay(10);
}
