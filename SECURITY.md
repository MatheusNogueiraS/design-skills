# Security

## Found something that should not be public?

If you see a credential, a link to a private file, personal data or a company's confidential content anywhere in this repo or its history, **do not open a public issue**. Report it privately through [GitHub's private vulnerability reporting](https://github.com/MatheusNogueiraS/design-skills/security/advisories/new).

It will be removed, and if it was a credential, its owner will be told to rotate it.

## How the repo prevents it

Every commit, push and pull request goes through the [guard](CONTRIBUTING.md#the-guard), and GitHub secret scanning with push protection is on. If something gets through anyway, report it so the guard can learn to catch it.
