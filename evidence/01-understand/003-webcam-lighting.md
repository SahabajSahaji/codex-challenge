# 003 · Live webcam lighting feasibility

16 December 2026 · Stage 01 Understand · [RUN-001](../model-usage.md)

The owner reports poor room lighting and concerns about the cost and portability of lights. Frequency, recent examples, workarounds and broader demand remain unknown. The authorized task was to assess realism, real-time output and call compatibility against five build days.

## Findings

- [Meet](https://support.google.com/meet/answer/14441737?hl=en) offers two movable lights on eligible plans. [Zoom](https://support.zoom.com/hc/en/article?id=zm_kb&sysparm_article=KB0060352) offers low-light adjustment and portrait lighting. [NVIDIA](https://www.nvidia.com/en-us/geforce/news/gfecnt/20251/nvidia-app-update-dlss-overrides-and-more/) described demanding GPU recommendations at the Virtual Key Light beta launch. Test whether easier access on the owner's laptop matters.
- [Face Landmarker](https://ai.google.dev/edge/mediapipe/solutions/vision/face_landmarker/web_js) provides approximate 3D landmarks. Estimate surface orientation from adjacent mesh triangles and softly brighten regions facing a movable light. Smooth tracking and fade the edges. Existing shadows, glasses, occlusion and sensor noise may expose the approximation.
- [Canvas capture](https://developer.mozilla.org/en-US/docs/Web/API/HTMLCanvasElement/captureStream) produces a browser stream. It does not register a camera device. Test a clean output window through [OBS Virtual Camera](https://obsproject.com/kb/virtual-camera-guide) in one desktop client. Installation adds friction. WhatsApp, mobile and universal compatibility remain unverified.

## Proposed decision test

First compare an actual difficult call setup with available built-in controls. If those suffice, reconsider the idea. Otherwise a one-person desktop demo is plausible. Defer room lighting, ring reflections and custom camera drivers. No dependency or implementation approved.

Proposed targets on the owner's laptop with the call running include 720p at an average of at least 24 rendered fps over 60 seconds, under 100 ms extra local preview delay versus raw video, and a remote participant seeing the intended side brighten without controls or obvious edge jumps during head turns. Compare raw, built-in and prototype views under identical conditions. These are unmeasured targets.

## Verification and review

PowerShell Get-ChildItem and Get-Content inspected status, competition brief, evidence index, template, register and discovery. Git status --short was initially clean. Web search and page review supported the comparisons above. The first search result formatter failed and a retry returned usable sources. Markdown edits cover this record, STATUS.md, evidence/README.md and evidence/model-usage.md. Checks include git diff --check, Test-Path and Select-String. No camera access, prototype, benchmarks or calls. Owner review pending in Understand.
