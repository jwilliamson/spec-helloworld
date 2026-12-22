# CLAUDE.md

This project uses Spec Kit. Its commands (`.claude/skills/speckit-*`), its
workflow (`.specify/workflows/`) and the constitution
(`.specify/memory/constitution.md`) define the process. Follow them; this
file only adds working preferences they do not cover.

## Pacing

- When implementing, stop at each checkpoint in `tasks.md` and wait for me
  to review before starting the next phase.

## Sessions and context

- Start implementation in a fresh session; the spec documents hold the
  decisions, not chat history.
- If the context is getting full, finish the current task, stop, and say
  which task is next.
