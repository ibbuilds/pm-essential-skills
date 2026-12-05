# Maintaining the skills against their sources

A review runs when the maintainer asks for one: monthly, after a Claude Code or model release that changes skill behavior, or after a failure seen in real use. Nothing here syncs, installs or schedules anything. Upstream skills are research: ideas are rewritten in this project's words and kept only when an eval shows a gain.

Where provenance lives:

- `skills/<name>/SOURCES.md`: each source a skill drew on, the exact file and the revision last inspected, license, what it contributed and what was left out. The model never loads these files, and they are left out of the eval fingerprints.
- [REFERENCES.md](REFERENCES.md): every collection reviewed, used or not, and why.
- [research-heads.json](research-heads.json): the upstream heads observed at the last review.

## Review procedure

1. **Baseline.** Record the Claude Code version (`claude --version`), the models in use, this repo's HEAD and the date of the last review (in `research-heads.json`). Run `npm run typecheck`, `npm test`, `npm run lint` and `npm run validate`. Done when all four pass or the failure is recorded.
2. **Collect changes.** For each repository in `research-heads.json`, read its current head (`gh api repos/OWNER/REPO/commits/HEAD --jq .sha`) and, where it moved, the diff of the files the SOURCES.md records name (`gh api repos/OWNER/REPO/compare/OLD...NEW --jq '.files[].filename'`). Read release notes for Claude Code and the models. Never infer a capability from an announcement alone. Done when each source has a "no change", a list of changed files, or an access failure.
3. **Classify.** For each relevant change: already covered, useful (names the failure it would fix), rejected (why), or uncertain. Check whether Claude Code now does natively what a skill does; a skill whose cases pass without the plugin is a candidate for removal. Done when every change has one class and a reason.
4. **Test before adopting.** A useful change starts as an eval case that fails today (`<skill>-behavior-<n>` or a trigger case), run without the plugin and with the current release. Then change the skill and compare the three arms with `npm run eval:run`, following [EVALS.md](EVALS.md) for runs per model and the rerun rules. Keep the change only if the candidate beats the current release with no regression on the skill's other cases; otherwise revert it and keep the case. Done when every adopted change has a run record under `evals/runs/`.
5. **Record.** Update the affected `SOURCES.md` rows (file, revision, date, contribution), `research-heads.json` (heads read in step 2), `REFERENCES.md` for any new collection, the README sources table and `CHANGELOG.md`. Record what was checked and found unchanged too. Done when every changed skill's SOURCES.md matches what was read.
6. **Ship for review.** One branch, focused commits, a pull request with the run records and RESULTS.md. Merging and releasing stay with the maintainer.

## Review record

Add one entry to the pull request description:

<review-record>
**Window:** {last review date} to {today}. **Claude Code:** {version}. **Models:** {ids}.
**Sources read:** {repo: old head → new head, or unchanged, or access failure}
**Changes:** {change → class → skill → eval case}
**Adopted:** {change, with run ids} / **Rejected:** {change, reason}
**Not checked:** {what was skipped and why}
**Next review:** {date or trigger}
</review-record>
