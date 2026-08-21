# OPSEC for this public kit

This tree is meant to be public. Treat every file as if a stranger will clone it.

## Required

- No API keys, tokens, cookies, or `.env` files
- No private vault paths, operator skill brands, or internal decision ids in the *app chrome*
- No municipality names in samples, packs, or screenshots
- No other people's PII
- Place is observer-supplied and session-only if you add it later
- Example astronomy numbers must say they are examples

## Two surfaces

| Surface | May name | Must hide |
|---------|----------|-----------|
| This public kit | Sitting, field, moon, walk, claim, gate | Host paths, private cases, skill brands, secrets |
| Your private fork | Your files, your engine keys on the *server* | Those keys in client JS |

Equal *capability* (catalog → sitting → desk). Unequal *trust*.

## Before you push

Run:

```powershell
node .\scripts\smoke.mjs
```

Then search the tree for keys (`sk-`, `xai-`, `ghp_`), city demo names, and private file paths.
