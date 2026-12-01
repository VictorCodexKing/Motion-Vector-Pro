# Issue tracker: Local Markdown

Issues and specs for this repo live as markdown files in `.scratch/` (decision D9), even though the repo now has a GitHub remote. To switch to GitHub Issues, re-run `/setup-matt-pocock-skills`.

## Conventions

- One feature per directory: `.scratch/<feature-slug>/` (first feature: `.scratch/push-up-counter/`)
- The spec is `.scratch/<feature-slug>/spec.md`
- Implementation issues are one file per ticket at `.scratch/<feature-slug>/issues/<NN>-<slug>.md`, numbered from `01`, never a single combined tickets file
- Triage state is recorded as a `Status:` line near the top of each issue file (`draft`, `ready-for-agent`, `ready-for-human`, `done`)
- Comments and conversation history append to the bottom of the file under a `## Comments` heading

## When a skill says "publish to the issue tracker"

Create a new file under `.scratch/<feature-slug>/` (creating the directory if needed).

## When a skill says "fetch the relevant ticket"

Read the file at the referenced path. The user will normally pass the path or the issue number directly.
