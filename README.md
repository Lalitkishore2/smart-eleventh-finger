# Smart Eleventh Finger v1.4

Open dist/index.html in a WebGL 2 browser. The app is bundled for offline use. See Stress-review-v1.4.md for results, assumptions and limitations.

Use Node 24, npm ci and node build.mjs. Run node run-matrix.mjs, node safeguards.mjs and node physics-check.mjs from the source directory. The matrix checks for regressions against baseline/v13.csv and writes CSV files to the parent directory. The baseline folder also preserves v1.2 data for comparison.

Run node audit.mjs after the matrix. This offline browser check compares the combined export with the Node run. Serve dist with python3 -m http.server 3000 -d dist and run node release-check.mjs to verify the baseline motion. Browser checks assume Chromium at /usr/bin/chromium. Repeating tests overwrites the output files.
