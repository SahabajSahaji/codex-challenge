# 007 · Brightness at 1080p30

16 December 2026 · Stage 01 Understand · [RUN-005](../model-usage.md)

Owner requested brightness recovery with no quality regression at 1920 × 1080 and 30 FPS. Tested an Owl Lite in Edge. No new dependency, stored frames, remote calls or permanent exposure changes intended.

## Decision and measurement

Automatic exposure had already reduced the input rate. Keep the temporary manual exposure from 006 and calibrate a monotone GPU tone curve against sampled automatic luma. A simple multiplier risks clipping. The bounded curve compresses highlights and can change saturation. An edge-aware pass limits noise amplification at the cost of some texture. No generated detail. Calibration remains fixed until restart. Face tracking still uses the camera input.

[Method and reproduction](../../prototype/README.md). Brightness, near-clipping, edge and high-frequency residual are sparse single-frame indicators. Motion, lighting, noise and camera processing can all change them. No controlled chart, independent visual rating or isolated sensor noise measurement. GPU timings exclude display and transport.

## First live run

Auto 17.01 FPS, mean 105.29. Manual probe 29.8 FPS, mean 30.43. Corrected mean 104.89 and lit sample 107.00. Edge percentage fell from 7.28 auto to 1.00 corrected. Residual fell from 2 to 1. Near-clipping went from 1.88% to 0%. The fixed 0.65 smoothing run completed 59.95 seconds at 29.99 FPS with zero missed callbacks. Lighting active on 57.2% of frames. Automatic exposure restoration confirmed. Added a same-texture comparison with lighter smoothing to reduce potential softness.

## Adaptive comparison

The next launch stopped reporting during calibration. The retry started in continuous mode. Its auto probe gave 16.97 FPS, mean 107.22. Manual gave 29.99 FPS, mean 29.82. Both smoothing settings produced mean 106.94 on the same texture. Residual 2 with weight 0.25 versus 1 with 0.65. Selected 0.25 against auto residual 3. Strong edges measured 0% in both corrected calibration samples and the uncorrected manual sample, versus 10.98% in auto. The later lit sample had mean 109.34, 0% near-clipping and 1.04% strong edges. The comparison cannot establish equivalent detail or color fidelity. Check against a stationary textured subject in consistent light before relying on the setting.

## Verification

Inspected prototype code, README, status and register via Get-Content and git status. Patches and PowerShell updated prototype/app.js, prototype/check.mjs, prototype/index.html, prototype/README.md, STATUS.md, evidence/README.md, the usage register and this record. Start-Process launched Edge, curl.exe read local statistics, Get-Process checked window availability. node --check prototype/app.js and node prototype/check.mjs passed, including synthetic tone target, endpoint, monotonicity, mesh, timing and reset checks. Select-String found no trailing whitespace in the changed prototype files. git diff --check emitted line-ending warnings only.

The timer reported completion with only 8.47 seconds of lighting samples at 30 FPS, 98.82% lit, zero missed callbacks and GPU observation p95 of 17.8 ms. Treat as partial. Initial exposure restoration failed. A separate check found manual mode and successfully restored continuous exposure. Added partial labeling for spans below 59 seconds and an explicit restore button for failed resets. These final UI guards were syntax checked without another live run.
