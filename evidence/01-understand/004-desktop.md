# 004 · Desktop feasibility

16 December 2026 · Stage 01 Understand · [RUN-002](../model-usage.md)

Assess whether a single face can be relit at 1080p30 during calls. Owner requested hardware inspection. Model, effort and rationale await owner confirmation.

PowerShell Get-CimInstance initially failed in the sandbox. Approved read-only retry found six cores, twelve threads, roughly 16 GB RAM and integrated graphics with [Intel Quick Sync](https://www.intel.com/content/www/us/en/products/sku/134586/intel-core-i512400-processor-18m-cache-up-to-4-40-ghz/specifications.html). Get-Command found no ffmpeg on PATH. Web lookup checked CPU and camera specifications. WinRT MediaFrameSourceGroup.FindAllAsync failed with direct GetResults. AsTask returned camera profiles including 1080p30 and 1080p5. No frames captured.

Lower-resolution tracking and a simple directional shader at full output resolution look plausible. Heavy neural relighting is riskier. Compare raw and processed calls for sustained frame rate, added latency, lip sync and artifacts before claiming success. No benchmark or scope approval.

Inspected register with Get-Content and working tree with git status --short. Added this record and updated evidence index and register. Checks include git diff --check and Test-Path.
