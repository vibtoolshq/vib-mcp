# project/

All project-level development documentation for `vib-mcp-client`. This folder
is committed to git and holds the A-Z development record: purpose, locked
contract, architecture blueprint, planning, feature details, and change logs.

## Current resume checkpoint

Read [BASELINE-03](BASELINE-03.md) and [FINAL-01-EVIDENCE](FINAL-01-EVIDENCE.md) first, then [BASELINE-02](BASELINE-02.md): exact development SHA/tree, inventory, historical acceptance, historical freeze and latest terminal CI evidence. Historical BASELINE.md remains immutable. Live CI/ref verification is mandatory before new work.

## Contents

| File / Folder | Purpose |
| ------------- | ------- |
| `BASELINE-03.md` | v1.0.0 candidate freeze, exact release artifact identities and pending delivery gates. |
| `FINAL-01-EVIDENCE.md` | FINAL-01 terminal qualification, owner-confirmed license and outstanding delivery gates. |
| `LICENSE-RECONCILIATION.md` | Actual dependency notice evidence and owner-confirmed MIT attribution; LICENSE-inclusive artifact PASS; official publication pending. |
| `BASELINE-02.md` | Latest frozen development observation, exact inventory and resume protocol. |
| `BASELINE.md` | BASELINE-01 frozen source identity, implementation state, evidence, acceptance gates and resume rules. |
| `FORENSIC-FINDINGS.md` | Open static findings, unverified gates and proposed next phase. |
| `BASELINE-QA-01-EVIDENCE.md` | Candidate isolated CI acceptance matrix and observed outcomes (not release sign-off). |
| `SEC-01-EVIDENCE.md` | Security candidate changes, regression and acceptance evidence. |
| `LIFE-01-EVIDENCE.md` | F-04 targeted CLOSED; terminal acceptance and SEC-01 owner reconciliation; CORE-01 subsequently accepted. |
| `CORE-01-EVIDENCE.md` | CORE-01 / A01 CLOSED: historical 366/368, corrective 400/400 PASS; REL-QA-01 next. |
| `REL-QA-01-EVIDENCE.md` | REL-QA-01/A01 technical CLOSED (648/648, audits 12/12); original 630/648 failure retained; superseded by FINAL-01 terminal qualification. |
| `MISSION.md` | Project identity, mission, boundaries, workflow, and engineering guardrails. Read before architectural changes (mandatory per `AGENTS.md`). |
| `SPEC.md` | The locked user-facing contract: configuration, CLI commands, flags, security, and exit codes. Read before any behavioral change (mandatory per `AGENTS.md`). |
| `RELEASE.md` | Release folder structure, versioning rules, and the pre-release gate. Read before release-related work (mandatory per `AGENTS.md`). |
| `blueprint/` | Deep internal map: every module, file, function, where logic lives, what each file is for, and how pieces connect. |
| `README.md` | This file. |
| `MANIFEST.md` | Index of every file/folder in `project/` with phase/status. |

## Rules

- This folder stays in git. Keep it complete and accurate at all times.
- Every code change, update, fix, or feature must be documented here **in the
  same change**: what changed, which files, which phase/step, and when.
- Each feature/page/module must have detailed markdown here, updated together
  with the code.
- Keep step/phase logs for every update/fix; record when and what was
  implemented.
- `SPEC.md` is the locked contract: update it deliberately **before** changing
  user-facing behavior.
- Do not store secrets, tokens, or `.env` values here.

See `MANIFEST.md` for the full index.
