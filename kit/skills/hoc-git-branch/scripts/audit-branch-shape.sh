#!/usr/bin/env bash
#
# Audit the shape of a branch that has been split into sub-branches.
#
# usage: audit-branch-shape.sh <tip> <base>
#
#   <tip>   the branch, or the commit, that was shaped
#   <base>  the commit the branch was cut from
#
# Prints the measurements, then one `FLAG:` line for each finding.
# Exits 1 when there is any finding, and 0 when there is none.
#
# What is measured is the shape and never the content, so every finding is
# something the structure convention already says. The thresholds are
# environment variables, so that a repository can state its own.
#
#   MAX_LEAF_COMMITS  the most commits a sub-branch that holds no merge may carry (8)
#   MAX_LEAF_AREAS    the most areas such a sub-branch may touch (3);
#                     an area is a top-level directory, and root files make one area
#   MAX_UNSTRUCTURED  the most commits one line may carry with no merge in it (8)
#   TEST_PATTERN      what a test path looks like, as an extended regular expression
#   SOURCE_PATTERN    what an implementation path looks like, as one
#   LOCK_FILE         the lock file whose commits are counted (the first known lock file at <tip>, else package-lock.json)

set -u

tip=${1:?usage: audit-branch-shape.sh <tip> <base>}
base=${2:?usage: audit-branch-shape.sh <tip> <base>}

max_leaf_commits=${MAX_LEAF_COMMITS:-8}
max_leaf_areas=${MAX_LEAF_AREAS:-3}
max_unstructured=${MAX_UNSTRUCTURED:-8}
test_pattern=${TEST_PATTERN:-'(^|/)(tests?|__tests__|spec)/'}
source_pattern=${SOURCE_PATTERN:-'^(lib|src)/'}
lock_file=${LOCK_FILE:-}
if [ -z "$lock_file" ]; then
  for candidate in package-lock.json pnpm-lock.yaml yarn.lock Cargo.lock poetry.lock uv.lock Pipfile.lock Gemfile.lock composer.lock go.sum; do
    if git cat-file -e "$tip:$candidate" 2>/dev/null; then
      lock_file=$candidate
      break
    fi
  done
fi
lock_file=${lock_file:-package-lock.json}

findings=0

flag () {
  findings=$((findings + 1))
  echo "FLAG: $1"
}

short () {
  git rev-parse --short "$1"
}

merge_subject () {
  git log -1 --format=%s "$1"
}

# ---- the whole branch -------------------------------------------------------

commits=$(git rev-list --count "$base..$tip")
merges=$(git rev-list --count --merges "$base..$tip")

octopus=0
for merge in $(git rev-list --merges "$base..$tip"); do
  parent_count=$(git log -1 --format=%p "$merge" | wc -w | tr -d ' ')

  if [ "$parent_count" -ge 3 ]; then
    octopus=$((octopus + 1))
  fi
done

echo "commits=$commits merges=$merges octopus=$octopus"

if [ "$merges" -eq 0 ] && [ "$commits" -gt "$max_unstructured" ]; then
  flag "no structure: $commits commits stand on one line with no merge in it"
fi

# ---- the lock file moves once -----------------------------------------------

lock_commits=$(git log --no-merges --format=%h "$base..$tip" -- "$lock_file" | wc -l | tr -d ' ')

echo "commits that touch $lock_file: $lock_commits"

if [ "$lock_commits" -gt 1 ]; then
  flag "$lock_file moves in $lock_commits commits: $(git log --no-merges --format=%h "$base..$tip" -- "$lock_file" | tr '\n' ' ')"
fi

# ---- one commit, one file ---------------------------------------------------

for commit in $(git rev-list --no-merges "$base..$tip"); do
  # A move is one change however many paths it names, so it is not counted:
  # a rename git detected, or a delete and an add that share a file name
  # (a small file whose lines changed with it falls below git's similarity bar).
  changed=$(git diff-tree --no-commit-id --name-status -r -M "$commit" | awk -F'\t' '
    $1 ~ /^R/ { next }
    { n = split($2, part, "/"); name = part[n] }
    $1 == "D" { if (added[name]) { added[name]--; moved++ } else { deleted[name]++ } ; total++; next }
    $1 == "A" { if (deleted[name]) { deleted[name]--; moved++ } else { added[name]++ } ; total++; next }
    { total++ }
    END { print total - moved }
  ')

  if [ "$changed" -ge 2 ]; then
    flag "commit $(short "$commit") touches $changed files: $(git log -1 --format=%s "$commit")"
  fi
done

# ---- every sub-branch that holds no merge -----------------------------------

leaf_count=0

for merge in $(git rev-list --merges "$base..$tip"); do
  for parent in $(git log -1 --format=%P "$merge" | cut -d' ' -f2-); do
    if [ -n "$(git rev-list --merges "$merge^1..$parent" | head -1)" ]; then
      continue
    fi

    leaf_count=$((leaf_count + 1))
    label="sub-branch of \"$(merge_subject "$merge")\""

    size=$(git rev-list --count "$merge^1..$parent")

    if [ "$size" -gt "$max_leaf_commits" ]; then
      flag "$label carries $size commits"
    fi

    areas=$(git diff --name-only "$merge^1" "$parent" | awk -F/ 'NF == 1 { print "(root)"; next } { print $1 }' | sort -u)
    area_count=$(printf '%s\n' "$areas" | grep -c . || true)

    if [ "$area_count" -gt "$max_leaf_areas" ]; then
      flag "$label touches $area_count areas: $(printf '%s ' $areas)"
    fi

    # Inside a sub-branch the test comes before the implementation it checks.
    # A commit that moves or renames a file is structure, and structure leads.
    first_test=0
    first_source=0
    position=0

    for commit in $(git rev-list --reverse --topo-order --no-merges "$merge^1..$parent"); do
      position=$((position + 1))
      status=$(git diff-tree --no-commit-id --name-status -r -M "$commit")

      if printf '%s\n' "$status" | grep -q '^R' || { [ "$(printf '%s\n' "$status" | cut -f1 | sort -u | tr -d '\n')" = "AD" ] && [ "$(printf '%s\n' "$status" | cut -f2- | awk -F/ '{ print $NF }' | sort -u | wc -l | tr -d ' ')" -eq 1 ]; }; then
        continue
      fi

      paths=$(printf '%s\n' "$status" | cut -f2-)

      if [ "$first_test" -eq 0 ] && printf '%s\n' "$paths" | grep -q -E "$test_pattern"; then
        first_test=$position
      fi

      if [ "$first_source" -eq 0 ] && printf '%s\n' "$paths" | grep -q -E "$source_pattern"; then
        first_source=$position
      fi
    done

    if [ "$first_test" -ne 0 ] && [ "$first_source" -ne 0 ] && [ "$first_source" -lt "$first_test" ]; then
      flag "$label changes the implementation (commit $first_source) before its test (commit $first_test)"
    fi
  done
done

echo "sub-branches that hold no merge: $leaf_count"

# ---- what a rewrite leaves behind -------------------------------------------

leftover_branches=$(git for-each-ref --format='%(refname:short)' refs/heads | grep -E -- '(-old|-bak|-backup)$|^(tmp|scratch|wip)/' || true)
leftover_tags=$(git tag -l 'wip/*')
stashes=$(git stash list | wc -l | tr -d ' ')

if [ -n "$leftover_branches" ]; then
  flag "branches left behind by a rewrite: $(printf '%s ' $leftover_branches)"
fi

if [ -n "$leftover_tags" ]; then
  flag "tags left behind outside keep/: $(printf '%s ' $leftover_tags)"
fi

if [ "$stashes" -gt 0 ]; then
  flag "$stashes stash entries are held"
fi

# ---- the verdict ------------------------------------------------------------

if [ "$findings" -eq 0 ]; then
  echo "clean: no findings"
  exit 0
fi

echo "$findings finding(s)"
exit 1
