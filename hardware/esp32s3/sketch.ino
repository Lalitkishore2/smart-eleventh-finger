// ESP32-S3 DevKitC-1. USB serial bench instrument, no actuator outputs.
// GPIO 4/5/6 each have a switch to ground. GPIO 1 reads a 0–3.3 V pot.
#include <Arduino.h>

const uint8_t FORCE_PERCENT = 40;
const uint8_t HOLD_SAMPLES = 10; // nominal 20 ms ticks
const int TOUCH_INPUT = 4;
const int PADDLE_INPUT = 5;
const int WET_INPUT = 6;
const int FORCE_INPUT = 1;

void setup() {
  Serial.begin(115200);
  pinMode(TOUCH_INPUT, INPUT_PULLUP);
  pinMode(PADDLE_INPUT, INPUT_PULLUP);
  pinMode(WET_INPUT, INPUT_PULLUP);
  analogReadResolution(12);
}

void loop() {
  static unsigned long last = 0;
  static uint8_t count = 0;
  unsigned long now = millis();
  if (now - last < 20) {
    delay(1);
    return;
  }
  if (now - last > 50) count = 0;
  last = now;
  bool touch = digitalRead(TOUCH_INPUT) == LOW;
  bool paddle = digitalRead(PADDLE_INPUT) == LOW;
  bool wet = digitalRead(WET_INPUT) == LOW;
  uint32_t sum = 0;
  for (int i = 0; i < 8; i++) sum += analogRead(FORCE_INPUT);
  unsigned int force = (sum * 100UL + 16380) / 32760;
  bool valid = touch && paddle && !wet && force >= FORCE_PERCENT;
  if (!valid) count = 0;
  else if (count < HOLD_SAMPLES) count++;
  Serial.printf("H%d%d%d%03u%d\n", touch, paddle, wet, force, count >= HOLD_SAMPLES);
}
