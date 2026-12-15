# 006 · Owl Lite frame-rate diagnosis

16 December 2026 · Stage 01 Understand · [RUN-004](../model-usage.md)

Owner requested diagnosis and a 1080p30 retest. Compared continuous and temporary manual exposure in one Edge session at exact 1920 × 1080, 30 FPS without browser resizing. Counted camera track frames before drawing. No new dependencies or permanent driver change.

Continuous input measured 16.82 FPS. Requesting manual exposure 250 returned 312.5 in browser units and 30.02 FPS. The mean green channel of a single 32 × 18 sample fell from 101.87 to 30.29. Exposure mode is implicated. The reported automatic value of 156.25 does not establish the actual shutter duration. Scene movement and lighting were uncontrolled. No independent quality or remote delay measurement.

## Measured preview

| Metric | Manual, unlit | Manual, lighting enabled |
| --- | ---: | ---: |
| Observed span (s) | 8.62 | 47.69 |
| Input / presented / processed FPS | 30.05 | 29.99 |
| Missed callbacks | 0 | 0 |
| Lit frames (%) | 0 | 95.46 |
| Frame interval p95 (ms) | 34.8 | 34.8 |
| GPU fence observed p95 (ms) | 13.6 | 15.3 |
| Mesh age p95 (ms) | — | 69.5 |

The last available lighting report had 1430 fence samples and no WebGL error. The window disappeared before completion. This is a partial test. A later ordinary run reported 16.91 FPS unlit. No proof of distinct sensor frames, call performance or imperceptible lag. Recommend comparing with more room light before accepting the brightness trade-off.

## Verification

Inspected prototype sources and register with Get-Content and git status. Used patches and PowerShell for prototype/app.js, index.html, check.mjs and README.md plus this record, status, index and usage register. Launched Edge via Start-Process. Used Get-Process and curl.exe for window and local aggregate checks. node --check prototype/app.js and node prototype/check.mjs passed, including simulated exposure trial, restoration and unrelated camera guard. git diff --check reported line-ending warnings only. Opt-in checkbox and timeout added after launching the measured diagnostic. No dependency changes or saved camera images.

A temporary reset check initially encountered a busy camera, then concurrent reports obscured its result. A second diagnostic began in continuous mode at 16.66 FPS and reached 30.15 FPS manual, with green means 104.21 and 31.70. Only 5.10 seconds of lighting were reported at 30.01 FPS. Final separate check confirmed continuous mode before and after verification. Removed the temporary reset route. No complete 60-second manual lighting result.
