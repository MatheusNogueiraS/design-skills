# Changelog

All notable changes to this repo. Versions follow [semantic versioning](https://semver.org): a new skill or capability is a minor bump, a fix is a patch, a breaking change to how a skill is called is a major.

## Unreleased

- Repo structure, skill template, design context template and validation.
- Guard: blocks credentials, private links, internal addresses, personal data, company names and media files before every commit, push and pull request, with no setup.
- Eval harness: runs each skill's evals in a real agent with and without the skill, grades them and gates publication at 80%.
