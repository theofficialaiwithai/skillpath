# SkillPath — Claude Instructions

## Session end
At the end of every session, always run:
```
git add -p && git commit -m "chore: session update" && git push
```

## Project-specific gotchas

<!-- project-gotchas:specific -->
- 2026-12-01 · Public LLM-backed endpoints must clamp input length, wrap user text in a delimited data block, sanitize model text before returning it, and never send raw model output or internal error details to the client (fix: harden AI search endpoint against abuse and leaky errors)
