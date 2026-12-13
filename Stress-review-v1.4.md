# Smart Eleventh Finger v1.4 | Stress test review

**The v1.3 design does not maintain its simulated clearance when the earlier assumptions are relaxed.** The 25 cm review line and 27 cm stop trigger were kept unchanged. Neither is an approved clearance. The simulation is isolated from equipment.

## Results

Each row uses the same 271 cases. Review takes precedence over a failed check when both apply. Overlaps are a subset of gaps under 25 cm. The last column is a separate 13-check suite.

| Inputs | Pass | Review | Other mismatch | Gap under 25 cm | Projected overlap | Supplemental passes |
|---|---:|---:|---:|---:|---:|---:|
| v1.3 baseline | 271 | 0 | 0 | 0 | 0 | 13 |
| Walking only | 211 | 60 | 0 | 60 | 0 | 11 |
| Sensor errors only | 256 | 15 | 0 | 13 | 0 | 11 |
| Brake lag only | 186 | 41 | 44 | 41 | 0 | 11 |
| Combined | 172 | 68 | 31 | 66 | 25 | 11 |
| Severe combined | 141 | 108 | 22 | 106 | 34 | 9 |

The combined run produced two weak-grip grants at 39% true force against a 40% threshold. These are two tests of the same boundary. There were no positive wet-pad grants without a hand in the original 13 flagged sensor cases. The other 17 previously flagged cases crossed the review line again.

In the combined run, 27 of the 31 other mismatches concern stopping distances based on the old no-lag assumption. Four involve stopping deadlines after loss of communication, power, corrupt packets or excess latency. These are separate from the 68 review cases. The CSV retains the old check result, including 63 failures that also received a review flag. The supplemental left and right protective-stop checks did not maintain their required margin. Severe conditions also missed two supplemental stop deadlines.

## Reproduce

1. Select Combined, Toward guide, 0.6 m/s and 0.6 m/s². Use the overhead view and run the trial. The yellow rings represent estimates. The other outlines are the true simulated footprints. The minimum true gap was −6.8 cm compared with +27.7 cm in the baseline.
2. Select Grip release, 0.6 m/s and 1.2 m/s². Compare baseline against combined. Time to rest rose from 550 to 730 ms. Trolley travel rose from 18.0 to 28.8 cm. The release preceded the stop request by 50 ms in both runs. A further 180 ms at 0.6 m/s adds 10.8 cm. The remaining 15 cm is modeled deceleration.
3. In Test Reports select a condition and run the suite. Filter by Overlap, Weak grip or Original 30. Replay is available for the 117 profile rows. The downloadable CSV matrix contains every condition.

## Assumptions and limits

- The guide and operator move toward the coil aisle by 32 and 54 cm. They start at 0.65 and 1.00 s, reach their inward positions at 2.45 and 2.90 s, then return. Their paths repeat every eight seconds. Severe doubles the movement. Workers follow scripted paths regardless of the stop state.
- Tracking is 120 ms late with a sinusoidal outward bias of 4–8 cm. The force reading has a positive error of 1.5–4.5 percentage points. The moisture reference has a small downward bias. Severe doubles these errors and tracking delay. These deterministic stress inputs illustrate possible failure modes. They are not measured distributions or failure probabilities.
- Command withdrawal causes a constant-speed coast of 180 ms, or 350 ms in severe mode, before the original deceleration model engages. This includes stop requests from the protective logic. The simulation retains ideal drive limits. A fresh command can cancel the coasting phase. Torque buildup, brake wear, varying loads and mechanical compliance are omitted.
- The v1.3 predictor still assumes immediate braking and freezes the last reported position for the forecast. The true gap is computed separately each 10 ms. A negative gap means a plan-view overlap, not proven contact. The test windows differ and the short controller checks do not cover an entire walking cycle.
- No real braking measurements were provided. To calibrate the simulation, obtain manufacturer or qualified test records with synchronized brake request, speed, deceleration onset, stop time, travel, axis and load. Do not perform live worker-proximity trials.

The next design iteration should account for motion during tracking and brake delay, position uncertainty, residual sway after stopping and force-sensor uncertainty. It also needs independent separation controls because people can approach a stationary suspended load. Actual implementation requires qualified crane and functional-safety engineering.
