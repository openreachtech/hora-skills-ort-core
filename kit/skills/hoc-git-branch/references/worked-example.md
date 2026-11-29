# A Finished Tree

A tree that follows the rules of `SKILL.md`, as `git log --graph --oneline` shows it. The names
are invented; the shape is the point. The work converts a package to ES modules, sets up what the
tooling needs, installs a dependency and rewrites the documentation.

```text
*   Merge the conversion to ES modules
|\
| *   Merge the documentation of the new entry point
| |\
| | * Describe the ES module import in README.md
| |/
| *   Merge the export of the entry point
| |\
| | * Export ConstructorSpy from lib/index.js
| | * Test the export of lib/index.js
| |/
| *   Merge the move of the entry point
| |\
| | * Point main of package.json at lib/index.js
| | * Move index.js to lib/index.js
| |/
| *   Merge the install of the peer dependency
| |\
| | * Install @jest/globals as a peer dependency
| |/
| *   Merge the environment of the tooling
| |\
| | * Add the exception of the spy class to eslint.config.js
| |/
| *   Start the conversion to ES modules
|/
*   (the trunk before the work)
```

Read it for what each part is doing:

- **The first merges under the trunk, the oldest at the bottom, are the environment and the install.** A setting the tooling needs stands
  ahead of the code it serves, in a nested trunk named for it, with one sub-branch per kind.
- **The dependency install is a sub-branch of its own, ahead of the code that uses it.** It holds the only commit that changes
  `package-lock.json`, and no other piece touches the lock file. Everything that affects what the
  lock records, such as `engines`, `devDependencies` and `peerDependencies` in `package.json`,
  is in this sub-branch, one field per commit.
- **A move leads its leaf, and the pointers follow it.** `Move index.js to lib/index.js` comes
  before the `package.json` commit that names the new path.
- **Inside a leaf the test is first.** `Test the export of lib/index.js` is red until the commit
  after it; the leaf is the unit that goes green, and only the whole trunk must be green when it
  merges into the outer trunk.
- **A leaf holds few commits, touches one or two areas and one file per commit.** The audit
  reads exactly these.
- **Documentation is the last piece.** It describes the finished code.
- **The octopus merge.** Where independent leaves share one parent trunk, a single merge with
  one parent per leaf stands in place of a chain of merges; the leaf with the fewest commits
  comes first.

What the same work looks like when it fails the audit is a line of forty commits with no merge,
a lock file that moves in three commits, or one sub-branch of sixteen commits that touches
configuration, library, tests and types together. None of them is a mistake in the content;
each is a shape the line was never given.
