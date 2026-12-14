// Arduino Uno, 16 MHz. Standalone handle demonstration, LED and telemetry only.
// D2 touch, D3 paddle, D4 wet: switches close to GND. A0: 10k pot wiper.
#include <avr/io.h>
#include <util/delay.h>

const uint8_t FORCE_PERCENT = 40;
const uint8_t HOLD_SAMPLES = 10; // about 20 ms per sample
volatile uint8_t settings[] = {0xAD, 0x72, FORCE_PERCENT, HOLD_SAMPLES, 0xB6};
uint8_t count = 0;

void sendByte(char value) {
  while (!(UCSR0A & _BV(UDRE0))) {}
  UDR0 = value;
}

void setup() {
  DDRD &= ~0x1C;
  PORTD |= 0x1C;
  DDRB |= _BV(PB5);  // onboard LED
  ADMUX = _BV(REFS0);
  ADCSRA = 0x87;
  UCSR0A = _BV(U2X0);
  UBRR0 = 16;        // 115200 baud
  UCSR0B = _BV(TXEN0);
  UCSR0C = _BV(UCSZ01) | _BV(UCSZ00);
}

void loop() {
  ADCSRA |= _BV(ADSC);
  while (ADCSRA & _BV(ADSC)) {}
  uint8_t force = (ADC * 100UL + 511) / 1023;
  bool touch = !(PIND & _BV(PD2));
  bool paddle = !(PIND & _BV(PD3));
  bool wet = !(PIND & _BV(PD4));
  bool valid = touch && paddle && !wet && force >= settings[2];
  if (!valid) count = 0;
  else if (count < settings[3]) count++;
  bool ready = count >= settings[3];
  if (ready) PORTB |= _BV(PB5);
  else PORTB &= ~_BV(PB5);

  // Fixed format: H + touch, paddle, wet, three force digits, ready
  sendByte('H');
  sendByte('0' + touch);
  sendByte('0' + paddle);
  sendByte('0' + wet);
  sendByte('0' + force / 100);
  sendByte('0' + force / 10 % 10);
  sendByte('0' + force % 10);
  sendByte('0' + ready);
  sendByte('\n');
  _delay_ms(19.3);
}

#ifndef ARDUINO
int main() {
  setup();
  for (;;) loop();
}
#endif
