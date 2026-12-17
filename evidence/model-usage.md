# Model and Reasoning-Effort Usage Register

Track model selection, reasoning effort, capabilities used and observed outcomes for future Codex runs.

## Historical evidence

This register applies prospectively from adoption. Preserve historical records in their original files. Do not recover or backfill historical settings.

## Verification sources

- **User-confirmed** means the project owner explicitly supplied the value for this run.
- **Runtime metadata** means verified runtime metadata supplied the value for this run.
- **Unconfirmed** means the value is unavailable or unverifiable.

Verify the model and reasoning effort independently. If sources differ, label each field's source in the verification column.

## Recording conventions

Append one row per run after execution. Start at `RUN-001` and increment sequentially. Use a new ID whenever the model or reasoning effort changes. Mark unknown values as `Unconfirmed`, including an unknown selection rationale.

Record only capabilities actually used and results observed, including failures and limitations. Link to task evidence using a relative Markdown link.

## Usage register

| Run ID | Lifecycle stage | Task | Model | Reasoning effort | Selection rationale | Codex capabilities used | Verification source | Outcome | Evidence reference |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| RUN-001 | 01 Understand | Assess live webcam relighting | GPT -6.3 Astra | High | Owner wanted a strong model and more reasoning for the foundation of the project lifecycle | Workspace inspection, web research, Markdown editing, Git checks | User-confirmed model and effort | Conditional feasibility for a desktop demo. Performance and compatibility untested | [003](01-understand/003-webcam-lighting.md) |
| RUN-002 | 01 Understand | Desktop feasibility | Unconfirmed | Unconfirmed | Unconfirmed | PowerShell hardware and profile inspection, web research, Markdown | Settings unverified | 1080p30 profile confirmed, processing untested | [004](01-understand/004-desktop.md) |
| RUN-003 | 01 Understand | Local 1080p lighting prototype | GPT-6.3 Astra | Medium | Owner selected Medium because this is a demo | PowerShell, local browser test, code editing, Node checks, timing analysis | User-confirmed model and effort | 16.91 FPS lit vs 16.92 baseline. 30 FPS target missed. Perceived quality unresolved | [005](01-understand/005-lighting-test.md) |
| RUN-004 | 01 Understand | Diagnose webcam FPS and retest | GPT - 6.3 | light | Unconfirmed | PowerShell, code editing, Edge camera diagnostics, Node tests | User-confirmed model and effort | Manual exposure reached 29.99 FPS with darker input. Partial run | [006](01-understand/006-camera-fps.md) |
| RUN-005 | 01 Understand | Restore brightness at 1080p30 | GPT 6.3 Astra | light | Owner considered this a normal conversation | PowerShell, shader editing, Edge camera measurement, Node checks | User-confirmed model and effort | Brightness matched near 30 FPS. Adaptive retest partial. Detail equivalence unresolved. Exposure restored on retry | [007](01-understand/007-brightness.md) |
| RUN-006 | 01 Understand | Reduce noise and flicker at automatic FPS | GPT 6.3 Astra | Medium | Owner considered light to medium effort appropriate for a prototype | PowerShell, WebGL editing, local Edge camera and synthetic diagnostics, Node checks | User-confirmed model and effort | Initial frame copy failed. Fixed and measured 60.02 s at 16.91 FPS, 96.66% sampled edge contrast. Visual equivalence unresolved | [008](01-understand/008-auto.md) |
| RUN-007 | 01 Understand | Test auto FPS through OBS and Google Meet | Unconfirmed | Unconfirmed | Unconfirmed | PowerShell, temporary Node diagnostics, web documentation, computer use, WebRTC statistics | No settings supplied for this run | 1080p virtual camera, severe relay latency, 540p Meet sample, no received audio samples for sync | [009](01-understand/009-meet-obs.md) |
| RUN-008 | 01 Understand | Freeze prototype and evaluate options | GPT -6.3 | Light | Owner chose Light because this is a prototype | Workspace inspection, evidence synthesis, Markdown editing and Git checks | User-confirmed model and effort | Recommend pre-call diagnostic pivot. Owner decision pending | [010](01-understand/010-conclusion.md) |
| RUN-009 | 01 Understand | Close camera candidate and reopen discovery | Unconfirmed | Unconfirmed | Unconfirmed | Workspace inspection, Markdown editing and Git checks | Settings requested, no verification available | Owner rejected diagnostic pivot. No replacement selected | [011](01-understand/011-discovery.md) |
| RUN-010 | 01 Understand | Compare candidate originality and feasibility | GPT -6.3 | Light | Brainstorming | Parallel web research, repository inspection and Markdown editing | User-confirmed model and effort | Recommend break recovery. Existing overlap and behavior change risk remain | [012](01-understand/012-comparison.md) |
| RUN-011 | 01 Understand | Record project approval and close Stage 01 | Unconfirmed | Unconfirmed | Unconfirmed | Workspace inspection, documentation editing and checks | No settings supplied for this closure | Owner selected Smart Break Recovery and deferred planning | [013](01-understand/013-closure.md) |
| RUN-012 | 02 Plan | Define MVP, acceptance criteria and milestones | GPT -6.3 | Medium | Planning phase | Repository inspection, planning, Markdown editing and verification | Owner confirmed both settings for this run | Draft ready for review. No code or trials | [014](02-plan/014-plan.md) |
| RUN-013 | 02 Plan | Close approved plan and prepare GitHub publication | GPT -6.3 | Light | Just simple dialog | Repository inspection, Markdown editing and Git checks | Owner confirmed both settings for this run | Owner approved plan and closed Stage 02. Design deferred | [015](02-plan/015-closure.md) |
| RUN-014 | 03 Design | Define Smart Break Recovery architecture, permissions and data flow | GPT -6.3 | High | Owner considers design and architecture the backbone of this project | Repository inspection, Chrome documentation research, Markdown editing and verification | Owner confirmed both settings for this run | Design proposed for review. Alert timing and safe return untested. No code | [016](03-design/016-design.md) |
| RUN-015 | 02 Plan and 03 Design | Add Brave as secondary to Chrome | GPT -6.3 | Light | normal dialog | Repository inspection, Markdown editing and verification | Owner confirmed both settings for this run | Browser scope updated. Compatibility untested | [017](03-design/017-browsers.md) |
| RUN-016 | 03 Design | Close approved design and publish documentation | GPT -6.3 | Light | normal dialog | Repository review, Markdown editing, PowerShell checks and Git | Owner confirmed both settings for this run | Stage 03 approved and closed. Build deferred | [018](03-design/018-closure.md) |
| RUN-017 | 04 Build | Initial Build stage for Smart Break Recovery R1–R3 | GPT -6.3 | Extra High | Build Section | Repository review, Chrome documentation, extension development, PowerShell, Node tests, headless Chrome and Brave checks, popup inspection and Markdown | Owner confirmed both settings for this run | 17 tests passed. Corrected headless harness failures. Both browsers retained and cancelled breaks and listed one matching expiry notice on repeat. Setup clicks simulated. Visible timing unverified. R4–R7 deferred | [019](04-build/019-initial-build.md) |
