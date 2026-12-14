#!/bin/sh
set -eu
cd "$(dirname "$0")"
temp=$(mktemp)
trap 'unlink "$temp"' EXIT
avr-g++ -x c++ -mmcu=atmega328p -DF_CPU=16000000UL -Os sketch.ino -o "$temp"
avr-objcopy -O binary -R .eeprom "$temp" handle.bin
avr-objcopy -O ihex -R .eeprom "$temp" handle.hex
