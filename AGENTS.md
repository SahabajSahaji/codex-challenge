# AGENTS.md

## Project Context

This is a solo software engineering competition project with a 30-day development timeline.

The objective is to solve a validated real-world problem and demonstrate disciplined use of Codex across all eight software development lifecycle stages.

## Engineering Principles

- Prioritize correctness, reliability, maintainability, security and simplicity.

- Avoid premature optimization and unnecessary architectural complexity.

- Challenge unsupported assumptions and weak technical decisions.

- Never invent research findings, test results, benchmarks or evidence.

- Clearly distinguish verified facts from assumptions.

- Prefer measurable acceptance criteria.

## Development Workflow

- Work on one approved task at a time.

- Inspect relevant project files before making changes.

- Explain significant technical decisions and trade-offs.

- Obtain approval before major architectural changes.

- Do not implement unapproved features.

- Run relevant tests after implementation.

- Report failures, limitations and unresolved issues.

- Update STATUS.md after completing an approved milestone.

## Git Rules

- Keep changes small, focused and reviewable.

- Use meaningful commit messages.

- Never rewrite Git history without approval.

- Do not commit or push changes without explicit authorization.

- Never commit credentials, secrets or private user data.

## Evidence Requirements

For each significant task, record:

- Lifecycle stage and task objective.

- Model and reasoning effort recorded under the Model and Reasoning-Effort Tracking rules.

- Codex capabilities used.

- Important decisions and alternatives.

- Files modified.

- Commands executed.

- Observed verification results.

- Known limitations and next steps.

Store sanitized evidence in the appropriate evidence directory.

## Security Rules

- Use least-privilege access.

- Keep secrets outside version control.

- Validate external inputs.

- Avoid destructive commands without explicit approval.

- Do not access unrelated files or external systems.

## Human Approval

The project owner makes final decisions about requirements, architecture, dependencies, commits, deployment and scope.

Do not proceed to the next lifecycle stage until the current stage has been reviewed and approved.


## Model and Reasoning-Effort Tracking

### Historical evidence

- Preserve all previous model usage records and their uncertainty exactly as recorded.
- Never attempt to recover, reconstruct, backfill or retroactively assign historical model information.

### Before each significant task

- Verify the model name and reasoning effort independently for each run. Use only explicit project owner confirmation or verified runtime metadata for that run.
- Request missing settings from the owner when needed. Mark each unverified field as `Unconfirmed`.
- Never guess settings from model family, task complexity, response quality, execution time or previous runs.
- Record the actual selection rationale when known. Never invent one.

### After each significant task

Append a row for each run to `evidence/model-usage.md` using these fields in order.

- Run ID
- Lifecycle stage
- Task
- Model
- Reasoning effort
- Selection rationale
- Codex capabilities used
- Verification source
- Outcome
- Evidence reference

### Recording rules

- Assign unique sequential run IDs. Keep the register append-only.
- If either setting changes during a task, record a separate run and the reason for the change when known.
- Record only capabilities actually used and observed outcomes, including failures, partial completion and unresolved limitations. Never report expected results as outcomes.
- Link each run to its task evidence. Exclude credentials, private data and confidential runtime information.
