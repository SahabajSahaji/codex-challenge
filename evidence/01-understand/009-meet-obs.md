# 009 · Google Meet and OBS Virtual Camera

16 December 2026 · Stage 01 Understand · [RUN-007](../model-usage.md)

The owner authorized a private two-session camera and microphone test without recording. Assess lag, audio sync and received quality with automatic FPS and 1920 × 1080 input. No third-party invite, video file, audio recording, WebRTC dump, meeting link or private diagnostic URL retained as evidence.

## Setup and limitations

The installed OBS Studio 32.2.2 virtual camera was registered. A separate portable test copy kept the usual scenes isolated. The 1600 × 1200 display made ordinary window capture unsuitable for a native 1080p comparison. A temporary relay copied the WebGL output into a 1920 × 1080 canvas, marked frames with a sequence number, converted them to JPEG at quality 0.97 and served the latest frame in memory to a local OBS browser source. The source polled and decoded the frame, showing standby after a second without updates. OBS used a 1080p canvas and output at 30 ticks/s. This is additional processing and can repeat or skip frames. A simultaneous 1080p virtual-camera reader decoded sequence numbers and compared a narrow central strip. Local delay runs from the prototype video callback through this reader, excluding prior sensor exposure and subsequent Meet transport. The camera stayed on continuous exposure. Two Meet sessions and monitoring ran on the same computer.

The guest join failed. Meet's Join here too option provided a second session with its camera and mic off. The receiving session visibly showed the standby card and live camera. The host used OBS Virtual Camera and briefly enabled the Owl Lite microphone. [Google Meet video requirements](https://support.google.com/meet/answer/9302964?hl=en) restrict full-HD sending. The actual host menu offered Auto, 720p and 360p. Selected 720p and restored Auto. No 1080p end-to-end result.

## Observations

- During the call the first 61.15 s virtual-camera sample returned 0.96 distinct marked frames/s, with median 1427.69 ms and p95 2750.30 ms. This already fails smooth real-time use. The relay, repeated readbacks, browser scheduling and two simultaneous sessions confound attribution.
- Final partial report spanned 300.25 s of the lighting phase including teardown, with a 47.49 s gap. Camera presentations 14.12 FPS, processed 3.81 FPS, 3,096 callbacks missed, lighting active 22.55%. Virtual camera 1920 × 1080, 194 markers read of 198 sent. Latest periodic summary at 302.09 s was 0.63 distinct FPS, 1951.6 ms median and 2833.7 ms p95. These are not steady-state or end-to-end call timings.
- Receiver WebRTC UI showed VP9 at 960 × 540. One snapshot showed 8 decoded FPS, 5,227 decoded frames, 786 dropped, 77 freezes totaling 73.629 seconds and zero reported video packets lost. Counters cover the connection including standby. Repeated frames can decode without conveying new motion. Resolution loss confirmed, exact perceptual detail loss unmeasured.
- Receiver audio total samples and energy were both zero at inspection. No valid clap or lip-sync offset. Same-account audio handling was not isolated. Retest with a separate consenting receiver and a lower-overhead transfer before judging feasibility. Keep account eligibility separate from the local bottleneck.

## Checks and changes

Used Get-Content, git status, Get-Command, Test-Path, Get-ItemProperty, Get-CimInstance, Get-Process and Get-NetTCPConnection for project, device and runtime checks. Used official web documentation, provisional Node scripts, node --check, Copy-Item, Start-Process with [OBS portable and virtual camera flags](https://obsproject.com/kb/launch-parameters), curl.exe, and computer use for Meet and browser statistics. Closed both sessions, verified a stop report, stopped scoped test processes via Stop-Process and removed the temporary copies and scripts via Remove-Item after path checks. Permanent edits limited to this evidence, evidence/README.md, evidence/model-usage.md and STATUS.md. git diff --check and Select-String used for documentation verification. No product implementation or dependency change.
