# Shaping a Finished Line

The procedure for turning a finished line of commits into a trunk with sub-branches, and for
leaving nothing behind afterwards. The rules it applies are in `SKILL.md`; this file is the order
to apply them in. The structure is decided by the work, so there is no plan to put before anyone
for approval: the audit at the end is what catches a shape that does not follow the rules, and
the AI that built the tree fixes what it reports.

## 1. Keep the line

Tag the tip of the line under the `keep/` namespace, then check that the tag is where the line is.

```bash
git tag keep/<branch>/<n> <branch>
git diff --quiet keep/<branch>/<n> <branch> && echo identical
```

- **`<n>` counts up from 1 for each rewrite of the same branch.** A second rewrite tags the
  version it starts from as `keep/<branch>/2`, and so on.
- **Either the latest tag alone is kept, or all of them.** Keeping only the latest means deleting
  the previous tag as the new one is made; keeping all means leaving them. Both are allowed, and
  the person asking for the work says which; where they have not said, keep all.
- **No other name holds a version.** Not `<branch>-old`, not `tmp/`, `wip/` or `scratch/`, not a
  stash. The one namespace is what lets the cleanup be one command, and lets the audit see that
  nothing else was left.

## 2. Inventory the line

List the commits and what each touches, before deciding any piece.

```bash
git log --reverse --format='%h %s' <base>..<branch>
git diff --stat <base> <branch>
```

Sort the files by the kind of change they carry: configuration of the environment, the
dependency install, moves and renames, tests, implementation, documentation. A file whose change
mixes kinds is split by hunk in step 5.

## 3. Name the pieces

Write the pieces as a list of merge subjects before cutting anything. For each:

- **Its kind**, which fixes where it stands in the order (see the ordering sections of `SKILL.md`).
- **Whether it is a leaf** (commits only) **or a nested trunk** (a group of leaves under a merge).
- **The one lock-file commit.** The piece that opens with the dependency install holds the only
  commit that changes the lock file, and every other piece leaves it alone.

## 4. Cut the markers and the sub-branches

Reset the branch to its base without touching the working tree, cut the trunk and its marker,
then cut each sub-branch from the trunk, never from the sub-branch before it.

```bash
git reset --soft <base>   # the commits become a staged diff
git reset                 # unstage, keeping every change in the working tree
```

Merge with `--no-ff`. Where several leaves share a parent trunk and are independent, merge them
in one octopus merge, the one with the fewest commits first.

## 5. Commit each piece

For each leaf, in the order the leaf gives:

1. Read `git diff <path>` before staging. Stage by path, or by hunk through a patch applied with
   `git apply --cached` where one file holds changes of more than one kind.
2. The test or the red side first, then the change it checks. A move or rename leads the leaf it
   belongs to, and the pointers to the moved file come after it.
3. One file, one change, per commit; one `package.json` field per commit.
4. Check the leaf is what was named: `git diff --cached` and `git diff` must show the split that
   was intended, and nothing may remain in the working tree once the last leaf is committed.

## 6. Audit

Run the audit script before reporting, from inside the repository.

```bash
bash <skill-dir>/scripts/audit-branch-shape.sh <tip> <base>
```

- **Every `FLAG:` line is something the structure rules already say.** Fix each by rebuilding the
  piece it names, then run the audit again. Repeat until it exits 0.
- **A finding is cleared by changing the tree, never the threshold.** A threshold is set through
  an environment variable only where the repository states its own, and that statement is in the
  repository.
- **Report the measurements the script prints** with the result: the commit, merge and octopus
  counts, and the commits that touch the lock file.

The audit measures shape and not content. It cannot tell that a merge subject is a good name or
that two pieces were of one kind; reading the finished tree with `git log --graph --oneline` is
still the last step before reporting.

## 7. Compare against the kept line

Before reporting, check that the rebuilt branch holds the same files as the line it replaced.

```bash
git diff --quiet keep/<branch>/<n> <branch> && echo identical
```

Any difference is either a change made on purpose, to be reported, or a hunk that was lost.

## 8. Clean up

When the person says to clean up, delete the whole `keep/` namespace for the branch at once, and
nothing else.

```bash
git tag -l 'keep/<branch>/*' | xargs git tag -d
```

Deleting what a rewrite left behind never needs asking about beyond that instruction; deleting
anything that was not made by this procedure does.
