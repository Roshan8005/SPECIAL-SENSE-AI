# Security and Governance Policy

## 1. Action-Risk Classification (`GovernanceEngine`)
- **Auto-Allowed (`low` risk)**:
  - Read-only research and literature synthesis
  - 12-Stage Master Syllabus tutoring and quizzes
  - Code generation, refactoring drafts, and local tests
  - **Paper trading** and **blockchain testnet** simulations
- **Hard Human Approval Required (`high_approval_required`)**:
  - Live financial trades or real market orders
  - Fund transfers, withdrawals, or wallet signatures (`send_transaction`, `sign transaction`)
  - Destructive system/repo commands (`rm -rf`, `drop table`, `delete repo`)

## 2. Key & Secret Hygiene
- Private keys, seed phrases, and withdrawal permissions are **never** stored in `ModelRegistry`, `ChittaStore`, or exposed to any LLM prompt.
- BYOK cloud keys remain client-side or in runtime request headers and are never logged to `backend/data/audit.jsonl`.
- `backend/data/` (`audit.jsonl`, `usage.jsonl`, `chitta_store.json`) and `training/*.jsonl` are gitignored.
