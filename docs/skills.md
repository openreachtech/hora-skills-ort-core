# Skills

*[日本語](./skills.ja.md)*

A catalog of every skill in this package, with a one- or two-line summary each.

Each skill lives at `kit/skills/<name>/`, directly under the skills directory, and that folder name is both the skill's `name:` and the folder name it is installed under. **Skill** below is therefore all you need: it is what you invoke as `/name`, what appears under `.claude/skills/` once installed, and where the source sits. The prefix — the first three or four characters — is the domain — see [the build convention](https://github.com/openreachtech/hora-skills-ort-core/blob/main/.claude/skills/build/SKILL.md) for the layout and the naming rules. Full guidance for a skill is in its own `SKILL.md`, and in the `references/` beside it where a skill needs one — a skill that fits in one file carries no `references/`, and each `SKILL.md` that has references says which of them settles what. Grouped by area below; an area is a heading of this catalog, never part of a skill's name.

## The charter

| Skill | Summary |
| :-- | :-- |
| `hoc-charters-coding` | The ORT coding charter: write readable, unified code; avoid modification; let the code explain everything. |

## Classes

| Skill | Summary |
| :-- | :-- |
| `hoc-classes-principles` | Class design principles — no classes without properties, and the system underpinning it (deep immutability, constructor-only, references-as-contract). |
| `hoc-classes-constructor` | Class constructor conventions — the constructor holds what its parameters receive and decides no value, so its parameters carry no defaults and the factory methods resolve them. |
| `hoc-classes-ctor` | The `#get:Ctor` getter an instance reaches its own class through — its definition, type cast and override, the reserved name, and a static member never reached through `this.constructor` anywhere else — a native property such as `name` is read directly. |
| `hoc-classes-member-notation` | How a class member is written when it is referred to — `#` for an instance member, `.` for a static one, `get:` / `set:` for an accessor — in documents, commit messages, test names, error messages and comments. |
| `hoc-classes-delegation` | How a class uses a delegate it holds or is handed — the call isolated in an `invoke~` member of its own, the failure turned into a result by the public member around it, and why the test needs that seam. |
| `hoc-classes-notations` | The order members are written in a class body: the eight-block placement order, the ordering within getters and within methods, and the fallback to source order where none of it decides. |
| `hoc-classes-prohibits` | Prohibitions in class definitions: static-only classes and classes without state are not allowed, and why. |
| `hoc-prohibit-native-features` | The native JavaScript features this library does not use — `Map`, `Object.freeze()`, native private members (`#x`, `static #x`) and decorators — and why each is refused. |
| `hoc-classes-inflators` | The inflator (binding) method pattern — bind the class passed as an argument and return a derived subclass memoized via `BoundCtorRegistry` — plus its naming and arguments. |
| `hoc-properties` | Property conventions — set on `this` in the constructor, immutable (no reassignment, under the property path too), and a collection built, then used all at once. |
| `hoc-accessors` | Getter/setter conventions — setters prohibited for immutability, and getter bodies kept to a property reference, with no branching and no method call. |
| `hoc-validation` | How a value is validated — a validator holding the value and the rules built from it, one rule class per constraint, the valid condition as the body with its negation beside it, the rule set named by a static getter, and a `Sentinel~` validator for a place that checks nothing. |

## Members and scope

| Skill | Summary |
| :-- | :-- |
| `hoc-manifest-pattern` | The manifest pattern, also called the super strategy pattern — a structure keeps one shared object declaring its wiring, and everything inside the structure may take it. |
| `hoc-methods` | Method definition conventions — named arguments, passing properties into private methods, and factory methods. |
| `hoc-methods-recursion` | How a recursive method is laid out — a plain-named entry point in front of a private `deep~` member, with the accumulator's initial value written inside the entry point so no caller can hand one in. |
| `hoc-wire-dependencies` | How a class reaches what it depends on — a `[TargetClassName]Ctor` static getter and a dedicated factory method for a class it instantiates, a static getter for a module used as it is — so a subclass can patch either and a test can swap it. |
| `hoc-functions` | Function conventions. Parameters follow method parameters: named arguments as a principle. |
| `hoc-constants` | Constant conventions — naming (uppercase `SNAKE_CASE`, singular for enum-like objects), chopping down, and the file organization and placement of object-type constants. |
| `hoc-contracts` | Type contracts for function and method arguments and return values, and how contract types are defined. |
| `hoc-scope` | Scope references among class members — `this` between static members, `this.Ctor` from an instance to a static member, and no destructuring of `this`. |

## Modules

| Skill | Summary |
| :-- | :-- |
| `hoc-modules-exports` | Don't define files that merely named-export a function; define a class per responsibility. |
| `hoc-modules-imports` | Group imports at the top of the file, ordered from farthest to nearest to application development. |
| `hoc-collect-ctors` | How a set of classes, one per member, is collected into the one place callers ask — a barrel file, or a folder loaded once at startup — chosen by whether an addition reaches its users through a publish. |

## Statements and style

| Skill | Summary |
| :-- | :-- |
| `hoc-statements` | Statements and control flow — no `let` anywhere, no literal `undefined` in production code, higher-order functions over sequential processing, and ternary/`if` policies. |
| `hoc-higher-order-functions` | How `map()`, `filter()`, `reduce()` and `forEach()` are used — no discarded return value, no assignment inside `forEach()`, single-statement callbacks, every element treated alike and none reached by subscript, a `reduce()` that folds what the elements hold, and how callback parameters are named. |
| `hoc-async` | Asynchronous code conventions. When writing Promises, use `async`/`await` whenever possible. |
| `hoc-errors` | Error handling — return `null` on failure from value-generating methods, and the two throws an abstract member declares itself unimplemented with: a plain `Error` carrying the fixed wording, or the error class the module declares for its own failures. |
| `hoc-error-codes` | The string an error carries — the three parts of `Aaa.XBBB.CCC`, the categories a failure is sorted into, and the bands a client fills from the top, with `XBBB.CCC` settled per server kind for GraphQL and for a REST API. |
| `hoc-coding-styles` | Coding style — where to chop down expressions, method/property chains, call arguments, template literals and regular-expression flags. |

## Naming, comments and JSDoc

| Skill | Summary |
| :-- | :-- |
| `hoc-naming` | Naming for classes, methods, properties and accessors — datetime suffixes (`At`/`On`, plus `From`/`To` for ranges), abbreviation criteria, American spelling, forbidden words, ASCII only. |
| `hoc-super-prefix-method-name` | The super-prefixes a method name carries before its verb — `bulk~` for many items at once, `deep~` for the member that realizes a recursion, `invoke~` for a member that only calls a delegate — and what each one promises. |
| `hoc-vscode-cspell` | The spell checker's vocabulary in `.vscode/cspell.json` — settling a reported word in `words:` or `ignoreWords:` before rewording any code, the fragments a pattern produces that are silenced rather than taught, kicking out entries no tracked file uses, and the order a checklist records it in. |
| `hoc-comments` | Comment-writing conventions — a comment says why rather than restating the code, moves with the code it describes, never leaves code commented out, and writes no annotation but `NOTE:`, filing the rest as issues; an inline comment stands above the code, at a line end only to keep a format such as one element per line, and a comment naming a group stands before it; a comment that runs to several lines breaks at a clause, never at a column, and a multi-line block takes three lines or more; lines are commented out with `//`. Which language a comment is written in — English by default — belongs to `hoc-writing-language`. |
| `hoc-jsdoc` | JSDoc writing conventions shared by backend and frontend — type annotations, the casts refused on the right-hand side and the third-party-only exception, `@typedef` and type-only imports, and the layout of the block itself. It is also where a type error reported by a checker is cleared. |
| `hoc-type-errors` | How to read what a type checker reports before deciding what to change — the reported count is not the size of the work while casts are still silencing errors, and an error may be pointing at a value that is wrong rather than an annotation that is missing. |

## Testing

| Skill | Summary |
| :-- | :-- |
| `hoc-jest` | Write Jest unit tests for JavaScript classes, modules of exported constants, data files such as message catalogues, and reconciliations between two collections that have to agree. |
| `hoc-test-execution` | Run a project's tests and drive them to green without weakening them — nothing skipped, deleted, loosened or waited out to make the suite pass. |
| `hoc-test-cache` | Reuse a recorded test pass when a verification unit's inputs are unchanged, through the `mentsu-testcase-cache` CLI — declaring the units in `.hora-cache.json`, and judging when a recorded pass may stand in for an execution. |

## Git

| Skill | Summary |
| :-- | :-- |
| `hoc-git-branch` | Conventions for the branches a repository carries — which five are trunks and what that obliges, which may be cut from `main` per flow, how a general branch is named, the empty marker commit that opens a trunk, and the `--no-ff` merge that closes a sub-branch, along with the subject that merge commit carries and the `-r` every rebase takes, and what tells whether a branch still carries anything or may be discarded. |
| `hoc-git-branch-remote` | The branches a repository keeps on its remote — `main` as the default branch, which branches may merge into `main` by kind of repository (npm package, boilerplate or application), and a trunk's published history never rewritten. |
| `hoc-git-commit` | Commit conventions — what belongs in a single commit, the message format (imperative or Conventional Commits, chosen per project), and the verb vocabulary shared by both. |
| `hoc-git-commit-order` | The order commits land in — the first commit is the one that turns the suite red (tests first when adding, implementation first when removing or lowering a limit), then behavior, structure and addition. |
| `hoc-git-prohibit-destructive-commands` | The git commands this library does not run because what they destroy cannot be given back — the ones that remove a modification or an untracked file, `git reset --hard` and `git clean` above all, the ones that delete an object no ref still names, and the `git stash -u` and the temporary commit that hold the work instead. |
| `hoc-git-push` | What a push takes before it is made — the permission each one needs and how narrowly it counts, the force-push handed to a person rather than run here, the operation whose admissibility was read off the remote and is handed over with the reading, naming the remote and the branch instead of relying on configuration, and why tags and remote-branch deletions are not pushed by hand. |

## Dependencies and publishing

| Skill | Summary |
| :-- | :-- |
| `hoc-npm-adopt-tool` | Whether a third-party tool may be brought in at all — what counts as a reason to reach for one and what does not, the audit its tarball takes before anybody installs it, and the wrapper that leaves only one module naming it. Moving the version of a package already taken on belongs to `hoc-npm-raise-deps`. |
| `hoc-npm-categorize-deps` | Which field of the manifest a package is declared in — what a peer dependency buys that a plain one does not, what the package manager does when the two disagree, and why a second copy is the failure worth designing against. Moving a version already declared belongs to `hoc-npm-raise-deps`. |
| `hoc-npm-install` | How a package is added with `npm install` — what is settled before the command runs, why a stop is read rather than worked around, the release-age quarantine never switched off for the whole command, and the one-package exception that is open only after `hoc-npm-vet-version` has vetted the version in the same session, with another party's package needing consent except for an advisory's fix and a feature wanted at once. What the stop requires belongs to `hoc-npm-vulnerability` and `hoc-npm-install-scripts`; whether to adopt the package, to `hoc-npm-adopt-tool`; which manifest field holds it, to `hoc-npm-categorize-deps`. |
| `hoc-npm-install-scripts` | The gate deciding which packages may run an install script — denial as the default, the settings placed before the install they govern, and the dry run that reports a script without executing one. |
| `hoc-npm-npmrc` | How the npm configuration file `.npmrc` is written — each setting as `key = value` with spaces around the `=`, edited directly and never through `npm config set`. What each setting does belongs to the convention that turns it on. |
| `hoc-npm-vulnerability` | The order of work when `npm audit` reports — raising declared versions within their ranges, raising a transitive dependency through `overrides`, a fix younger than the quarantine, and an advisory no release fixes — listed and reported rather than asked about, with reworking the code left to the user's own go and the listing revisited through an issue with no parent. Why the audit alone is not enough, and why an audit is measured by installing. Taking a held-back version as an exception belongs to `hoc-npm-install`. |
| `hoc-npm-publish` | Where a release's version bump sits among the commits, and what to do when it turns out not to be last. Reading the tarball before it goes out belongs to `hoc-npm-publish-audit`; moving the dependency versions a release takes in, to `hoc-npm-raise-deps`. |
| `hoc-npm-publish-audit` | The last reading of a package before it goes out — the inventory `npm pack` prints rather than the allowlist, the tarball installed into an empty project and used there, the install continuous integration runs, packages released together diffed against each other, the README followed as a reader follows it, the rules no linter enforces, and the report that names what was read and what was not, and closes on what to fix with its verdict in the mark. The order of a release's own commits belongs to `hoc-npm-publish`. |
| `hoc-npm-raise-deps` | Raising declared dependency versions to the newest release each range already permits, leaving a major it excludes for a decision of its own — reading the declared ranges rather than the lockfile, keeping the release-age quarantine, vetting each release before it is written down, writing each move into the manifest instead of updating it into place, taking a package whose new release has moved to another registry out and in again, and the single install and one lockfile commit that close the pass. |
| `hoc-npm-vet-version` | Vetting a new version of a dependency before it is taken — why a passed release-age quarantine is not a check, the official information about the version, its tarball read against the version in use, and the loud stop when malicious logic is found. Where a safe version then goes belongs to `hoc-npm-raise-deps`, `hoc-npm-install` and `hoc-npm-vulnerability`. |
| `hoc-dependency-defect` | Work around a bug in code this project uses but does not own — a subclass that overrides only the broken member, called by its own name, with a comment saying when it can be deleted. |
| `hoc-eslint-config` | The shared ESLint config and the local `eslint.config.js` — which version a bump takes, what may be fixed and committed without a decision and what stops for one, narrowing a rule's options to a set of files, and when a rule may be relaxed rather than the code changed. |

## Documents

| Skill | Summary |
| :-- | :-- |
| `hoc-readme` | The README a project carries — the file it keeps per language, the section order and the fixed text of each, the parts split out under `docs/` and linked back, the API reference, and the naming used in code examples. |
| `hoc-license` | The `./LICENSE` a project carries, settled by the `license` field of `package.json` — which text each value takes, the placeholders it fills, the deletion `UNLICENSED` calls for, and what an absent field means. |
| `hoc-boilerplate` | The `about-boilerplate.md` every clone carries — the `## Version` that moves in a boilerplate and is frozen in everything cloned from one, the single-commit bump that closes a boilerplate's release, and the guard holding three statements of that version to one value. |
| `hoc-documentation` | Documentation writing conventions — what a document may state as fact and what it must reach for instead, and how a stated fact follows its source when a change moves it. |
| `hoc-writing-language` | Which natural language a piece of writing is in — an explicit instruction first, then the language a file names for itself (`README.ja.md`, `docs/ja/`), then the language an existing document is already in, then the default for its kind: English for code, comments and skills, the reader's language for a document written for them. |
| `hoc-notation` | How a text names several things of one kind — never as an enumeration, whatever the connector. The replacement is one name for the whole where the parts are one piece of work, and separate pieces of work where no such name exists. |
| `hoc-resolve-shorthand` | Resolving a handle where the reader meets it — the name to write instead of an invented label, the content a phase or issue number carries with it, the origin a label owes when the list goes back to whoever supplied it, and how much of it is enough. |
| `hoc-requirement-definition` | Turn a rough request into a requirement definition document through conversation — requirements, observable acceptance criteria, out-of-scope list, open questions. |
| `hoc-deployment-document` | Write a deployment runbook through conversation for a server you manage, a managed container service or a serverless function: the hosting profile, the first-time build, the repeatable release, migrations, rollback, and the output that confirms each step worked. |
| `hoc-implementation-progress` | Track an in-flight implementation in a progress document anchored to requirement ids, advancing a status only against recorded evidence. |
| `hoc-skill-updating` | Conventions for creating and updating skills — how to name one, which library it belongs to, where one skill stops and a neighbouring convention takes over, the flat directory layout, and how to write a `SKILL.md`. |

## Review and workflow

| Skill | Summary |
| :-- | :-- |
| `hoc-code-review` | Read-only, code-level review of a change, producing a findings report on specification compliance, correctness and convention conformance. Never fixes anything. |
| `hoc-workflows` | Development workflow rules — how to proceed with an implementation, which to follow where a convention and the surrounding code disagree, and the steps always performed before committing and before completion. |
| `hoc-retake-declaration` | Redoing existing code without moving what its callers see — a retake claims no gain, so the logic stays where callers already reach it, an added argument carries a default, and a defect found on the way is reported rather than fixed. |

---

## Installing them

```sh
npm install -D @openreachtech/hora-skills-ort-core
npx --no hora-skills-ort-core install
```

The [README](https://github.com/openreachtech/hora-skills-ort-core/blob/main/README.md) covers the `postinstall` hook, installing more than one domain into the same `.claude/skills/`, and keeping an installation current.
