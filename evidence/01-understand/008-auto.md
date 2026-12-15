# 008 · Automatic 1080p lighting and temporal noise

16 December 2026 · Stage 01 Understand · [RUN-006](../model-usage.md)

Owner requested a full 60 seconds of native 1080p with automatic FPS to retain brightness and fine detail while reducing visible noise and flicker. This remains a feasibility experiment. No new dependencies, recording or external calls.

## Implementation and checks

Default mode removes the exact frame rate constraint and retains continuous exposure. The prior manual option remains separate. Blend similar pixels over time before adding face light to avoid spatial blur and lighting feedback. Smooth normals for slow movement and tolerate isolated missed detections. Motion can still cause trails. A run is partial if the lighting phase spans under 60 seconds or any internal callback gap exceeds 500 ms. The first unlit phase uses temporal processing too. Raw comparison uses the same camera texture as the final output on each lighting frame. See [measurement definitions](../../prototype/README.md).

Get-Content, git status and Select-String inspected prototype and evidence. PowerShell and patches changed prototype/app.js, prototype/index.html, prototype/check.mjs, prototype/README.md, this record, STATUS.md, evidence/README.md and evidence/model-usage.md. Start-Process opened local Edge sessions and curl.exe read aggregate reports. First attempt failed with WebGL 1282 and zero output samples. Discarded. Enabled alpha for matching RGBA copies and added a copy error check. The camera-free stripe test then returned equal sampled luma 100, 100% edge contrast and no GL error. node --check prototype/app.js and node prototype/check.mjs passed including paired brightness, edge, temporal variation and callback gap tests. git diff --check reported line-ending warnings only.

## Completed live run

Edge confirmed Owl Lite, 1920 × 1080 and continuous exposure. Track setting 30 FPS with no requested rate constraint. Measured unlit 16.90 FPS over 9.94 s. Lighting phase 60.02 s, 1,016 paired frames, 16.91 FPS, lighting active 95.08%, zero missed callbacks, maximum gap 69.6 ms, p95 mesh age 62.6 ms and p95 GPU observation 17.9 ms including measurement work. Final WebGL error 0. Camera stop ran before the completed report.

Input to output mean luma 110.82 to 111.43. Flat-area frame change 2.47 to 0.96 (about 61% lower), mean brightness change 0.21 to 0.14 (about 33% lower). Sampled horizontal edge contrast retained 96.66%. The measurements suggest better temporal stability with slightly lower edge contrast. They cannot prove unchanged original quality, eliminate all flicker or establish performance in a call. Review fast motion, fine texture and visible bands in the room before choosing scope.
