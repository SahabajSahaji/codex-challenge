# Light study

Stage 01 feasibility experiment for one face. Use a current Edge browser with WebGL 2 and a SIMD-capable CPU. Run from the repository root in PowerShell with Node installed.

```powershell
./prototype/setup.ps1
node prototype/server.mjs
```

Open http://127.0.0.1:48371/ and start the camera. The setup script fetches the pinned MediaPipe browser files and model if missing. Hashes match the original demo downloads. No frame data goes to the server. The latest numeric report or error is held in memory at /stats. Stop the server with Ctrl+C.

Keep the window visible. Leave controls at defaults during measurement. Face the camera in normal room lighting, then turn slowly. Check cheeks, hairline, eyes and glasses for seams, flicker and trailing light. Repeat in dim conditions. In a separate run toggle Original to compare texture and noise. Stop ends capture and the worker. Reload for another run.

After 3 seconds of warm-up the test compares 10 seconds of unlit WebGL rendering against 60 seconds of active tracking and lighting. Untracked frames keep the base processing but omit face lighting. Lit percent indicates coverage. FPS counts processed video callbacks. Source FPS estimates video presentations from the browser counter. Missed callbacks do not count camera or display drops. GPU-ready p95 measures milliseconds from callback timestamp to observing a WebGL fence. Mesh age includes inference and reuse. Neither measures camera-to-screen or call delay. No audio, encoding, OBS or call integration is included.

## Default automatic mode

Leave the legacy checkbox off. The app requests native 1920 × 1080 with no frame rate constraint. The camera can choose its own exposure. The reported track setting can be higher than the measured frame rate. The default does not brighten the whole frame. It combines each pixel with the prior unlit result only when the color is similar. This preserves edges without averaging adjacent pixels. Small changes in face normals are smoothed, with a short grace period for missed detections. Original bypasses both effects. Keep the window visible. A sample span below 60 seconds or a callback gap above 500 ms counts as partial.

The paired report compares input and output during the lighting phase on a 160 × 90 grid of adjacent horizontal pixel pairs. Each array lists input first. Mean is luma on a 0–255 scale. Flat change measures mean absolute change in locally flat regions with small input changes. Mean change measures absolute changes in overall sampled brightness between frames. Edge percent compares total output contrast to input contrast at the same horizontal edges of at least 20 luma levels. These proxies include movement and the intended lighting. They do not isolate sensor noise, rolling bands, color fidelity, ghosting or subjective quality. Readback adds overhead. No frames are written to disk.

For a camera-free WebGL check open http://127.0.0.1:48371/?selftest while no other test is running. Expect equal sampled means of 100, 100 percent edge contrast and zero WebGL error. A single frame has no temporal measurements.

## Legacy Owl Lite input diagnostic

Select **Legacy 30 FPS test (manual exposure)** before starting. Keep the test visible and the room lighting steady. The extra probe takes roughly 11–17 seconds before preview, sampling incoming frames independently where MediaStreamTrackProcessor exists. A sampled frame per trial estimates brightness and texture. No probe image is saved.

If input is below 29 FPS in continuous exposure on a supported Owl Lite, the probe requests manual exposure, tries 250 then 125 in browser exposure units, and stops trying once measured input reaches 29 FPS. Hardware can round settings. The benchmark uses the last attempted setting. Manual exposure may darken the picture or affect other camera clients. Close other camera clients first. Let the run finish or use Stop to restore continuous exposure. Abrupt browser termination may interrupt that reset. Check settings.restored in the completed diagnostic report. Default mode requests continuous exposure if manual exposure is detected and continuous is available.

Run node prototype/check.mjs for synthetic checks including camera selection and exposure restoration.

## Legacy brightness correction

When switching from auto to manual, the demo measures a grid of native pixels and targets the earlier mean luma with a fixed, bounded tone curve. It keeps black and white endpoints and uses a small edge-aware smoothing pass in the shadows. The shader tries different smoothing weights on the same texture, choosing the lightest tested setting that meets the baseline residual, falling back to the strongest if necessary. Both benchmark phases use the correction. Original bypasses both correction and face lighting. Restart to recalibrate after changing the room lighting.

The report gives mean luma on a 0–255 scale, percentage of sampled pixels with any channel at least 254 (clip), percentage with a combined right/down green-channel change above 16 (edges), and the median absolute four-neighbor green Laplacian (residual). The last two respond to texture and noise. Neither isolates sensor noise or verifies preserved detail. Samples come from individual frames, with possible movement between phases. Measurements cover local rendering only.
