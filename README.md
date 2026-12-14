# Smart Eleventh Finger v1.5

Open dist/index.html in a WebGL 2 browser. The app is bundled for offline use. See Stress-review-v1.4.md for results, assumptions and limitations.

Use Node 24, npm ci and node build.mjs. Run node run-matrix.mjs, node safeguards.mjs and node physics-check.mjs from the source directory. The matrix checks for regressions against baseline/v13.csv and writes CSV files to the parent directory. The baseline folder also preserves v1.2 data for comparison.

Run node audit.mjs after the matrix. This offline browser check compares the combined export with the Node run. Serve dist with python3 -m http.server 3000 -d dist and run node release-check.mjs to verify the baseline motion. Browser checks assume Chromium at /usr/bin/chromium. Repeating tests overwrites the output files.

## Hardware & Twin

Open the second tab to run the compiled ATmega328P firmware in AVR8js. Grip closes two switches. Adjust A0 and switch Wet on to test rejection. Use the arrow controls to move the virtual crane. Force and sample count are editable firmware parameters. Apply settings updates the AVR image's configuration and the exported sketch. Use sh hardware/compile.sh with avr-g++ and avr-objcopy to rebuild the image after source edits, then run npm run build. Run node twin-check.mjs to test the browser bench with simulated serial input.

The ESP32-S3 DevKitC-1 is the preferred bench target. Run pio run -d hardware/esp32s3 with PlatformIO to build it. The sketch averages eight ADC readings and reports at approximately 50 Hz. Each Wokwi ZIP contains sketch.ino and diagram.json for the selected target. Use a matching Wokwi Arduino project and replace those two files. The switches represent touch, opposing paddle and wet detection. The potentiometer represents force.

| Connection | ESP32-S3 | Uno |
| --- | --- | --- |
| Touch switch to ground | GPIO 4 | D2 |
| Paddle switch to ground | GPIO 5 | D3 |
| Wet switch to ground | GPIO 6 | D4 |
| 10 kΩ potentiometer wiper | GPIO 1 | A0 |
| Potentiometer ends | 3.3 V and GND | 5 V and GND |

For a physical board, flash the sketch separately, close the serial monitor, and select Connect USB board in a desktop browser supporting Web Serial. Use the UART USB port at 115200 baud. Lines such as H1100651 encode touch, paddle, wet, three force digits and the board's ready bit. Invalid frames are ignored. A 300 ms telemetry timeout clears the twin permission and remote command. The browser sends no motion commands to hardware. This is a simulated crane with an optional physical handle input. The rig assumes switches and a potentiometer. Real grip sensing, RF, safety interlocks and crane integration require separate engineering.

The 271-case matrix exercises the software controller. Hardware & Twin uses the external board decision or the AVR emulator with simulated radio transport and crane physics. See the stress review for the software controller's unresolved clearance and force errors.
