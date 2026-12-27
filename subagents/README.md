# subagents/ — Auto-délégation par fichiers

## Structure
- `_queue/` : briefs entrants (`T{parent}.{child}.md`)
- `_done/`  : résultats fusionnés (`T{parent}.{child}.result.md`)
- `_log.md` : journal des fusions

## Format brief (input)
```markdown
# Brief T3.1
- Scope: [précis]
- Files: [liste]
- Done_when: [critère vérifiable]
- Laws_ref: §Loi2, §Loi6
- Context: [3-5 lignes max]
```

## Format résultat (output)
```markdown
# Result T3.1
Status: SUCCESS | FAILED | PARTIAL
Changes: [fichiers + résumé diff]
Verification: audit.sh=[0|N] · lois=[10/10|X/10]
Notes: [hypothèses, décisions]
```
