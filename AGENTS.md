# Repository Guidelines

## Project Structure & Module Organization

This repository currently stores SwitchBot API reference material rather than application code.

- `docs_Switch_bot_official/README.md` contains the official SwitchBot API v1.1 documentation.
- `AGENT.md` is present but empty; prefer updating `AGENTS.md` for contributor and agent guidance.
- `.gitignore` ignores macOS `.DS_Store` files.

Keep documentation-related files under `docs_Switch_bot_official/` unless adding a new top-level contributor, project, or automation file.

## Build, Test, and Development Commands

There is no build system, package manager manifest, or automated test suite in the current repository. Useful local checks are documentation-focused:

- `rg "term" docs_Switch_bot_official/README.md` searches the API reference quickly.
- `wc -l docs_Switch_bot_official/README.md` checks document size after large edits.
- `git diff -- docs_Switch_bot_official/README.md AGENTS.md` reviews documentation changes before committing.

If code is added later, include its install, run, lint, and test commands in the relevant README and update this guide.

## Coding Style & Naming Conventions

Use Markdown for documentation. Keep headings descriptive, preserve existing API names exactly, and avoid reflowing large sections unless the edit requires it. Prefer fenced code blocks with language tags for examples, such as ` ```python ` or ` ```javascript `.

Use clear file names that describe the content. Existing naming uses `docs_Switch_bot_official`; do not rename it unless the change is intentional and references are updated.

## Testing Guidelines

For documentation changes, verify links, headings, tables, and code examples manually. Before submitting, run `git diff` and scan for accidental whitespace-only churn or unrelated formatting changes.

When adding executable code, add tests next to the code or in a dedicated `tests/` directory. Name tests after the behavior being verified, for example `test_signature_generation.py`.

## Commit & Pull Request Guidelines

Recent commits use short, imperative messages such as `Add official switch bot api docs` and `Update .gitignore`. Follow that style: keep the first line concise and describe the concrete change.

Pull requests should include a summary, the files or sections changed, and any manual verification performed. For API documentation updates, link the upstream source or release note that justifies the change.

## Security & Configuration Tips

Do not commit SwitchBot tokens, secret keys, request signatures, device IDs, or personal account data. Use placeholder values in examples and keep local environment files untracked if code or scripts are introduced.
