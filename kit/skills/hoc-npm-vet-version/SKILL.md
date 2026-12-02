---
name: hoc-npm-vet-version
description: "How a new version of a dependency is vetted before it is taken, whether or not the release-age quarantine has passed and whether or not an advisory prompted it. Use before raising, overriding or installing any version, and when a version is found to carry malicious code. Where the version then goes, and an advisory left unfixed, belong to the raise-deps, install and vulnerability conventions."
---

# npm Vet Version

A version is read before it is taken. **That holds for every version, however old it is by the
time somebody wants it.** The two mechanisms a project already runs do not read it, and a version
that passed both has been read by nobody.

## Why a passed quarantine is not a check

`/hoc-npm-vulnerability` says what the audit and the release-age quarantine each answer. What
neither does is **read the version**:

- **The quarantine is time given to other people.** It stands between the project and a version
  published from a taken-over account, so that somebody else meets the bad publish first. Once the
  version is old enough, it says that nobody has reported anything, and **not that anybody
  looked.**
- **The audit is a list of what was already known to be bad.** It is how a fixed version is found
  when an advisory prompts the raise, and it says nothing about the fixed version itself.

So the read is made in both cases: where a version is wanted for an advisory's fix, and where it
is wanted for no advisory at all. **A version taken with the quarantine behind it is still a
version nobody on this project has read.**

## What is read

Both parts are made on the exact version about to be taken, before anything is installed.

### The official information

Collect what the version's own maintainers say about it, and what the registry records about it:
who published it and when, the repository's release or tag for that version, and its changelog.
Where an advisory prompted the raise, collect **whether the version is the release the advisory
names as patched**, and whether the maintainers' own notes say so.

- **Report what was found and what was not.** A version with no release note, or with a publisher
  nobody recognises, is a fact the report states, and it makes the next part matter more.

### The tarball against the version in use

Fetch the tarball of the version about to be taken, and **read its difference from the version the
project uses now, in full**, looking for malware and for logic that has no business being there.
The changes to dependencies and to install scripts are part of that reading.

- **The tarball is read and nothing else.** No install is run and no script from it executes.
- **The diff is of the version in use, never of the previous release.** The project is moving
  from one to the other, and every release in between is part of what arrives.
- This is the check `/hoc-npm-install` requires before a version the quarantine holds back is
  taken. **Here it is asked of every version**, not only of those that route needs it for.

## A finding stops the install, loudly

Where the read finds malware or malicious logic, **the work stops there and says so in words
nobody can scroll past.** The report opens with the marker and names the package and the version:

```
🚨 Malware found in <package>@<version>. npm install was stopped.
```

- **The version is not installed, and the work goes on without it.** A stop that is reported and
  then worked around has not stopped anything.
- **The marker is `🚨`**, the one a finding that holds a release up carries in
  `/hoc-npm-publish-audit`, so a reader meets the same sign for the same weight.
- **Such a version is one that cannot be taken, and nothing outranks that.** Not the severity of
  an advisory, not a deadline, not a test run that passes with it in place. Where the version was
  wanted for an advisory's fix, the fix cannot be taken, the advisory is still unfixed, and what
  is done about it is `/hoc-npm-vulnerability`'s to settle.

## Where this convention stops

Run the read to its end. **What it leaves is a version that is safe to take**, and where that
version goes is the neighbour's:

- A declared range raised to the newest release it permits: `/hoc-npm-raise-deps`.
- A version the quarantine still holds back, taken as an exception for one named package:
  `/hoc-npm-install`.
- A version raised, or overridden, for an advisory's fix, and an advisory no version fixes:
  `/hoc-npm-vulnerability`.
