# E2E Test Repository

This repo is used by Mr CTO's automated E2E testing pipeline. It contains **intentional issues** that agents scan, find, and fix via PRs.

**Do not fix these issues manually.** They exist for testing purposes.

## Intentional Issues

- Outdated dependencies (express 4.17.1, lodash 4.17.19, axios 0.21.1, jsonwebtoken 8.5.1)
- `.env` file committed with secrets
- Hardcoded API key in source code
- `console.log` statements in production code
- No `.gitignore` for node_modules
- TypeScript `strict` mode not enabled
- No test coverage
- No lock file

## How It Works

1. Mr CTO scans this repo and finds the issues above
2. Findings appear on the customer's board
3. Customer approves findings → specs created
4. Mr CTO writes fixes and opens draft PRs
5. Dr CQO reviews the PRs
6. PRs are auto-closed after each test run
