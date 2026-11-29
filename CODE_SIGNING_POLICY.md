# Code signing policy

Free code signing provided by [SignPath.io](https://about.signpath.io), certificate by
[SignPath Foundation](https://signpath.org)

**Status:** the application to the SignPath Foundation is pending. Until it is accepted, the
Windows downloads are not signed (Windows warns on the first start, see
[`desktop/tauri/README.md`](desktop/tauri/README.md)).

## What is signed

Only GoTV's own Windows files of a desktop release: the program `gotv.exe` and the installers
`GoTV-windows-x64-setup.exe` and `GoTV-windows-x64.msi`. They are built from this public
repository by the GitHub Actions workflow
[`.github/workflows/desktop.yml`](.github/workflows/desktop.yml), started by a version tag
`desktop-vX.Y.Z`; nothing built on a personal computer is signed. Files of other projects
(libraries, runtimes) are never signed with this certificate. Every signing request is approved
by hand by an approver.

## Team roles

- Committers and reviewers: [Members of ajiai-labs](https://github.com/orgs/ajiai-labs/people)
- Approvers: [Owners of ajiai-labs](https://github.com/orgs/ajiai-labs/people?query=role%3Aowner)

Changes by people outside the team (pull requests) are reviewed by a committer before they are
merged; changes to build scripts and CI configuration get particular attention. All team members
use multi-factor authentication for GitHub and SignPath.

## Privacy

What GoTV sends over the network, and to whom: [Privacy policy](PRIVACY.md).

## Installation and removal

The Windows installer installs GoTV for the current user only and changes no system settings.
GoTV is removed under Windows Settings → Apps → Installed apps → GoTV → Uninstall. Settings and
saved data stay in the user's profile folder (`%LOCALAPPDATA%\io.github.ajiai-labs.gotv`) and can
be deleted by hand.

## Reporting a problem

Please open an issue: https://github.com/ajiai-labs/GoTV/issues
