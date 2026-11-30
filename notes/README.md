# notes/

Personal development-time notes for `vib-mcp-client`. This folder is **only**
for notes, planning, and markdown written while developing.

## Purpose

- Capture planning, ideas, and task breakdowns **before** any code change.
- Keep step/phase logs for every update, fix, or feature.
- Record what was implemented, when, and why.

## Rules

- Write or update a note here **before** starting any update, fix, or feature.
- Every change must have a log entry: what changed, which phase/step, and when.
- Use one markdown file per topic/feature/change, named descriptively
  (e.g. `2026-11-26-add-remove-command.md`).
- Keep notes informal; production-grade documentation belongs in `project/`
  and `docs/`.
- Do not store secrets, tokens, or `.env` values here.

## When to use

- Before implementing anything: draft the plan here first.
- During implementation: append phase/step progress.
- After implementation: confirm what landed and link to the related
  `project/` documentation update.

Start with [BASELINE-01 phase note](2026-11-27-baseline-01.md) for the initial freeze plan and evidence boundaries; the authoritative baseline is [project/BASELINE.md](../project/BASELINE.md).

See `MANIFEST.md` for the list of notes in this folder.

Previous candidate: [BASELINE-QA-01](BASELINE-QA-01.md). Accepted targeted security: [SEC-01 / A01](SEC-01.md) (owner reconciliation in [LIFE-01](LIFE-01.md)). Accepted targeted lifecycle: [LIFE-01](LIFE-01.md); accepted [CORE-01 / A01](CORE-01.md) CLOSED (400/400 PASS); REL-QA-01 subsequently executed. Not an accepted main baseline.

[REL-QA-01](REL-QA-01.md) technical CLOSED (original 630/648; A01 648/648 and 12/12 clean audits). CORE-01/A01 remains accepted on Linux/Windows; owner attribution subsequently confirmed in FINAL-01.

Latest resume checkpoint: [BASELINE-02](BASELINE-02.md) → [exact frozen baseline](../project/BASELINE-02.md). Historical REL-A01 freeze observation superseded by terminal PASS. See [FINAL-01](FINAL-01.md); terminal 648/648, 12/12 clean audits, owner attribution confirmed. LICENSE-inclusive artifact verified (run 46491034985). Official release candidate authorized; current-head qualification, independent review, protection, publication and backup sync pending. See [BASELINE-03](../project/BASELINE-03.md). Verify live state before continuing.
