# Isolated tabletop demonstrator

Use only a miniature display with a toy ambulance. The board has no connection to public infrastructure. The firmware defaults to the existing two-LED model. In expanded mode the LED assignments change because SPI uses the original pins.

## Signal and peripheral diagram

    Browser dashboard -- USB serial, 115200 baud --> ESP32
                                                       |
    Toy ambulance tag ~~ RC522 SPI --------------------+
    GPS UART TX ---------------------------------------+
                                                       +--> OLED I2C
                                                       +--> buzzer module input
                                                       +--> resistor-limited red and green indicators
    USB camera --> computer --> prototype/traffic.py --> training density API

| Function | ESP32 pins in expanded mode |
| --- | --- |
| Red / green indicator inputs | 26 / 25 |
| OLED SDA / SCL | 21 / 22 |
| RC522 SCK / MISO / MOSI / SS / RST | 18 / 19 / 23 / 5 / 27 |
| GPS RX on ESP32 / optional TX | 16 / 17 |
| Logic input of active buzzer module | 32 |

Use compatible 3.3 V logic modules with their rated power supplies, common reference ground and prewired current-limited indicators. Check your exact board pinout before assembly. The diagram describes signal connections only. The default build has green on 18 and red on 19.

Install Arduino ESP32 support. For expanded mode also install Adafruit GFX, Adafruit SSD1306, MFRC522 and TinyGPSPlus. Set EXPANDED to 1. Replace the example tag bytes with your toy tag identifier. Load SignalDemo/SignalDemo.ino. The tag is a prop, never an authentication credential.

1. On a fresh power-up, test that the red indicator is on. In expanded mode present the toy tag. Expect a short buzzer pulse, green for three seconds, then red. The display reports GPS freshness without sending coordinates.
2. For USB mode, sign into Traffic control and select a junction. Use USB LED demo in a Web Serial browser. The selected simulated junction controls green. A four-second timeout returns to red. Reset the board to restore standalone toy mode.
3. For camera input record a local training clip with a USB camera. Use the computer vision instructions in TRAINING.md. Use --camera 0 instead of --video training.mp4 to sample 150 frames from a local camera with consent. The computer counts detections. No camera firmware or weights are bundled.

These are expected outcomes. No physical assembly, compilation or bench measurements were available in the development environment.
