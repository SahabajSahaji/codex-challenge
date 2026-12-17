# 010 · Stage 01 conclusion

17 December 2026 · Understand · [RUN-008](../model-usage.md) · Analysis complete, owner decision pending

**Freeze the prototype and pivot to a local pre-call webcam check.** Retire the universal relighting proposal for this competition. The pivot is a recommendation, not approved scope.

## Problem and evidence

The owner wants usable video in a dim room without buying or carrying lights. In this setup a camera reporting 1080p30 delivered about 17 FPS. Changing exposure recovered motion at a substantial brightness cost. The practical decision is whether a change to the room or camera actually improves the picture before a call.

- [Exposure trials](006-camera-fps.md) measured 16.82 FPS on automatic exposure and 30.02 FPS on manual exposure. The sampled green mean fell from 101.87 to 30.29. [Brightness correction](007-brightness.md) recovered average brightness but did not establish equivalent texture.
- [Local automatic mode](008-auto.md) sustained 16.91 FPS over 60.02 seconds, very close to the unlit 16.90 FPS. Lighting was active on 95.08% of frames. Sampled edge contrast retention of 96.66% is not a percentage of overall image quality.
- [Meet trial](009-meet-obs.md) confirmed a picture could reach a second session. The temporary JPEG path measured 1,428 ms median local delay in the first minute. Meet offered at most 720p sending and the receiver reported 540p. Audio sync was unverified. The relay and competing workloads limit attribution.
- The interrupted direct-capture experiment in the session showed about 146 ms median over a partial 35-second local return sample. Lighting coverage was zero in that sample and no second Meet trial completed. It cannot establish the performance of the full product.
- [Alternatives](003-webcam-lighting.md) already address parts of lighting correction. There is no controlled user preference comparison, evidence of repeat demand or proof that existing camera checks leave a meaningful gap. The [brief](../../docs/competition.md) accepts personal annoyance. Wider demand is not a prerequisite.

## Options under the same constraints

| Choice | Evidence of benefit | Delivery risk in five build days | Recommendation |
| --- | --- | --- | --- |
| Universal live lighting | Local rendering works. Reliable delivery into calls remains the central unresolved dependency. | High. Capture, compatibility, performance and sync must work together. | Reject for this deadline. |
| Pre-call camera check | The owner struggled to identify the brightness and motion trade-off. The prototype already measures it locally. | Lower. The result can be demonstrated before a call without OBS, drivers or account privileges. Accuracy and actionability still matter. | Preferred conditional pivot. |
| Different problem | No stronger incident is documented in this repository. | Unknown. Restarting discovery costs time but is justified if the pivot solves the wrong problem. | Fallback only with a stronger concrete incident. |

The [roadmap](../../docs/competition.md#project-lifecycle) schedules planning today, design tomorrow and build on 19–23 December. Preserve testing, review, deployment, automation and the 29 December readiness check. Lifecycle depth, Codex use and model discipline account for 75% of the rubric. A smaller complete result is a better risk than another integration experiment.

## Owner decision

Would a check that helps you choose a better setup before a call solve enough of your problem if it cannot change the outgoing video? If yes, approve the pivot for planning. If direct enhancement is essential or the standard preview already tells you enough, reject the pivot and bring one stronger personal problem back to discovery.

Proposed success criterion for discussion only. Within two minutes the owner can compare two setups, identify the brighter and smoother option or explain the trade-off, and choose one useful action. Compare against the ordinary preview. Reject the idea if the report adds no useful decision. Local readings cannot predict what a remote participant receives or establish a definitive cause of flicker.

## Freeze and verification

No further experiments or implementation authorized by this decision. Commit 01215bc is the last published baseline. Preserve the later uncommitted direct-capture changes separately in the working tree. The interrupted trial's temporary local OBS files remain ignored. No process state was verified in this review.

Reviewed status, roadmap, discovery, feasibility, test records and register with Get-Content, Get-ChildItem, git status and git diff. Edited this record, STATUS.md, evidence/README.md and evidence/model-usage.md. Verification covers relative links, whitespace and unchanged prototype diffs. No new camera or application tests. Stage 02 has not started.
