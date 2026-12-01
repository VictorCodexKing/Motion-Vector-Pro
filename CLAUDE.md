@AGENTS.md

## Claude Code

- Project skills are in `.claude/skills/`, installed from `mattpocock/skills` and pinned in `skills-lock.json` (restore with `npx skills experimental_install`).
- `/setup-matt-pocock-skills`, `/grill-with-docs`, `/to-spec`, `/to-tickets` and `/implement-spec` are typed by the human; wait for them rather than starting those stages yourself.
- `/implement-spec`'s review step calls `code-review`. That resolves to Claude Code's built-in `/code-review`, because mattpocock's `code-review` is not installed.
