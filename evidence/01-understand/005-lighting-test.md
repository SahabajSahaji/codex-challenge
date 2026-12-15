# 005 · Local 1080p lighting experiment

16 December 2026 · Stage 01 Understand · [RUN-003](../model-usage.md)

The owner authorized a small prototype and local camera test before choosing the idea, including MediaPipe for this demo. Assess 1920 × 1080 at 30 distinct frames/s with responsive lighting and preserved visual detail. Scope excludes recording, call integration, production dependencies and architecture decisions.

## Method

[Reproduction instructions](../../prototype/README.md). Edge renders the original image in WebGL 2, then shades the face mesh according to a movable directional light. A worker estimates geometry at 512 × 288, with only one request in flight. This keeps the picture full size but the mesh can trail a moving face. A soft gain preserves highlight headroom. It cannot restore missing detail. The mesh has openings around the eyes and mouth and may produce visible edges.

Test sequence is 3 seconds of warm-up, 10 seconds of original WebGL rendering without tracking and 60 seconds of lighting. No camera images, face coordinates or hardware identifiers were saved. The localhost server holds the latest aggregate timing report in memory.

## Work and checks

- Inspected project instructions, status, evidence index and usage register with Get-Content and git status. Checked browser, Node, Python and OBS availability with Get-Command, Test-Path, Get-Process and python -m pip list.
- Created prototype/{index.html,app.js,track.js,server.mjs,setup.ps1,check.mjs,README.md,.gitignore}, this record and updates to STATUS.md, evidence/README.md and evidence/model-usage.md. Used PowerShell and patches. Runtime assets excluded from Git.
- Invoke-WebRequest failed sandbox DNS. Approved desktop retry downloaded pinned browser assets. Get-FileHash and ./prototype/setup.ps1 verified local copies against initial hashes. Node module inspection confirmed triangle connections. node --check on app.js, track.js and server.mjs passed. node prototype/check.mjs passed synthetic topology, normals, boundary and frame statistics checks.
- node prototype/server.mjs initially listened in the sandbox but desktop access timed out. Checked netstat, Get-Process, curl.exe and Invoke-WebRequest. Stopped that server and used Start-Process outside the sandbox to run Node and Edge. Read /stats with curl.exe. git diff --check reported line-ending warnings only. The page loaded before the final stop-handler cleanup to clear the canvas and release the video element. Measurement code unchanged.

## Observed result

Edge negotiated 1920 × 1080 at 30 FPS. The canvas was 1920 × 1080.

| Metric | Original | Lighting |
| --- | ---: | ---: |
| Sample span (s) | 9.93 | 59.95 |
| Browser presentation rate (FPS) | 16.92 | 16.91 |
| Processed callbacks/s | 16.92 | 16.91 |
| Missed callbacks | 0 | 0 |
| Lit frames (%) | 0 | 99.9 |
| Frame interval p95 (ms) | 62.6 | 62.6 |
| GPU fence observation p95 (ms) | 13.6 | 16.0 |
| Fence samples | 169 | 1015 |
| Mesh age p95 (ms) | — | 62.6 |

Final report marked complete with WebGL error code 0. The demo missed 30 FPS even in the baseline. No evidence of additional callback losses with lighting at this lower rate. The two fence percentiles differ by 2.4 ms but do not establish added end-to-end delay. Browser capture, exposure, camera selection and room lighting were not independently controlled. The default camera was requested without pinning a device. No visual inspection, audio sync, remote call or long-duration testing. Repeat under controlled brighter lighting with a verified 30 FPS source and compare visible detail and motion before deciding. Owner review pending.
