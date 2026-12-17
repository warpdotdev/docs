# Authoring calibration

`evals.json` contains editing exercises, not verification of shipped product
behavior. Cases 1–6 predate the PR #1099 examples. Cases 7–10 test the editorial
decisions illustrated in [writing examples](../../../references/writing-examples.md):
delete repetition, narrow an example, combine related actions, and supply
decisive context. Case 11 is a synthetic transfer case not taught in that
reference. Its claims are fictional exercise facts, not Warp behavior.

## Compare guidance, not models

1. Freeze the baseline guidance before editing it. Use the same model, task
   prompts, supplied facts, tools, and output format for both versions. Change
   only the guidance package: `AGENTS.md`, `draft_docs/SKILL.md`, and
   `writing-examples.md`. Record their revision or hashes.
2. Export only each case's `prompt` and `files` to a fresh writer. Do not send
   `expected_output`, `assertions`, provenance, reviewer comments, or final PR
   text as part of the task. The candidate guidance deliberately teaches the
   known examples; that exposure is not permitted for the transfer case's
   expected answer.
3. Give each writer only its assigned guidance package and input. Do not let it
   inspect the other package, this README, the fixture manifest, or prior
   outputs. Keep outputs outside the repository. Prefer a fresh writer context
   per case; if one context handles several cases, record that limitation.
4. Freeze the outputs before grading. Give anonymized pairs to a separate
   grader or human reviewer with the assertions. Record evidence for each
   judgment. Judge meaning, not an exact match to the final PR wording.
5. Report these separately:
   * Required understanding: actors, actions, causal context, ordering,
     consequences, and success signals.
   * Editorial quality: unnecessary detail, duplication, and example scope.
   * Mechanical results: word counts and formatting checks.
   * Context loading: which assigned guidance files the writer actually read.
6. Retain raw inputs, outputs, package hashes, model identity, test time, and
   grading notes. Present paired outputs for human review. One trial per
   version is a smoke test, not proof of improved factory-wide quality. Repeat
   trials and use additional unseen tasks before making that claim.

For example, export case 7 from the docs root:

```bash
python3 - <<'PY'
import json
from pathlib import Path
data = json.loads(Path(".agents/skills/draft_docs/evals/evals.json").read_text())
case = next(item for item in data["evals"] if item["id"] == 7)
print(json.dumps({key: case[key] for key in ("prompt", "files")}, indent=2))
PY
```

For provenance checks, each historical case records immutable source revisions
and the section used. Case 10 supplies confirmed missing context beyond its
rough draft, including the small test task; it is not a deletion-only copy
pass. Its reader is the skill author: check that they are told to add a
readiness check to the skill, not that the docs invent an app-specific signal.
If a trial exposes an underspecified input or mismatched assertion, preserve
the original input, output, and grade. Version the corrected trial separately
and disclose the change before comparing results. The original draft and final
revision are not interchangeable factual authorities.

This protocol does not change signal thresholds, CI, model selection, Scorers,
or live factory configuration. The monthly improvement skill still needs its
existing evidence thresholds; several comments on one PR are not independent
cross-PR occurrences.
