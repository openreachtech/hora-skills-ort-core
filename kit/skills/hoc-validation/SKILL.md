---
name: hoc-validation
description: "How a value is validated: a validator holding the value and the rules built from it, one class per constraint, the valid condition written as the body and the error a breach raises. Use when implementing or reviewing a validator or a validation rule, or when a server, a builder or an input needs a check of its own. The string an error carries belongs to the error-codes convention; how an unimplemented abstract member throws, to the errors convention."
---

# Validation

A validator answers two questions about one value: whether it is valid, and, where it is not,
which error the breach raises. It answers both by asking its rules, and each rule stands for one
constraint.

Three classes make the design:

| Class | Holds | Writes |
| :-- | :-- | :-- |
| The validator base | The value, and the rules built from it | How the rules are asked |
| The rule base | The value | Nothing of a constraint; its two members are abstract |
| A derived rule | What the base holds | The valid condition, and the error a breach raises |

A validator for a particular value derives from the validator base and names its rules. A
validator that places no constraint at all is the `Sentinel~` class at the end of this page.

## The valid condition is the body

**The specification states when a value is valid, so the code states that too.** The body of a
rule is `#isValid()`, and `#isInvalid()` is written once, in the rule base, as its negation.

- **The validator and the rule both offer the two predicates**, so whoever asks takes the side
  it means: `if (validator.isInvalid())`, `this.rules.find(it => it.isInvalid())`.
- **The rule offers both although today only the validator asks it, and only for the invalid
  side.** A validator is extended by the way it combines its rules, and one that accepts a value
  as soon as any rule finds it valid asks the other side — `this.rules.some(it => it.isValid())`.
  The rule does not know which validator will hold it, so it answers both.
- **The one `!` is the line in the base class.** A derived rule writes only the valid condition.
- **The body never sits on the invalid side.** A rule written as the conditions under which a
  value fails reads as a list of exceptions, and the specification it came from cannot be matched
  against it line by line.

## One constraint per rule class

**A rule class stands for one constraint, and nothing else.** Two constraints in one rule share a
single error, so the breach a caller is told about can no longer say which of them was broken.

- **The rule base holds the value and declares the two members a derived rule writes**: the valid
  condition, `#isValid()`, and the error a breach raises, `#createError()`. Both are abstract.
- **`#createError()` takes what the caller has to supply to build the message**, as a single
  named-argument object. Which keys that is depends on where the validator is used, so this
  convention does not fix them; the examples below use `label`.
- **The rule base has a factory method like any other class**, and the validator builds its rules
  through it.

```javascript
/**
 * @abstract
 */
export default class BaseValidationRule {
  constructor ({
    value,
  }) {
    this.value = value
  }

  static create ({
    value,
  }) {
    return new this({
      value,
    })
  }

  isInvalid () {
    return !this.isValid()
  }

  /** @abstract */
  isValid () {
    throw new Error(`${this.constructor.name}#isValid() must be inherited`)
  }

  /** @abstract */
  createError ({
    label,
  }) {
    throw new Error(`${this.constructor.name}#createError() must be inherited`)
  }
}
```

```javascript
export default class IntegerPortValidationRule extends BaseValidationRule {
  isValid () {
    return Number.isInteger(this.value)
  }

  createError ({
    label,
  }) {
    return new TypeError(`${label} must be an integer`)
  }
}
```

## The validator holds the value and its rules

**The value and the rules built from it are both properties of the validator.** The rules are
built in the factory method, as the default of a parameter, so a test can hand in rules of its
own and the constructor only receives what it is given.

```javascript
static create ({
  value,
  rules = this.buildRules({
    value,
  }),
}) {
  return new this({
    value,
    rules,
  })
}

static buildRules ({
  value,
}) {
  return this.RuleCtors.map(it => it.create({
    value,
  }))
}
```

- **The constructor takes no defaults.** Every default lives in `static create()`.
- **The validated value takes a neutral name in the base**, `value`. A derived validator for a
  particular kind of value keeps the base's name; the class name is what says what the value is.

## The rule set is named by a static getter

**A validator names its rules in `static get RuleCtors ()`, and the base returns `[]`.** A derived
validator overrides the getter and lists classes.

```javascript
export default class PortNumberValidator extends BaseValidator {
  static get RuleCtors () {
    return [
      IntegerPortValidationRule,
      RangedPortValidationRule,
    ]
  }
}
```

- **A getter rather than a `collect~` method.** Overriding a getter that returns an array leaves
  room for a list of classes and nothing else, so no logic finds its way into the place that
  names the set. A method invites a filter, a condition or a merge with the parent's set.
- **The order of the list is the order the rules are asked in**, and so the order in which a
  value that breaks several of them is reported. The first constraint a person would check goes
  first.
- **The set is fixed when the process starts, so it is not loaded.** No folder is walked, no
  loader is taken as a dependency, and no asynchronous factory method is defined for it. A set
  decided once, at startup, by a list of imports needs none of that machinery, and adding it
  tells the reader the set can grow without a release when it cannot.

## The breaking rule is found, then asked

**The validator finds the first rule the value breaks, and both of its answers come from that
search.**

```javascript
isInvalid () {
  return !this.isValid()
}

isValid () {
  return this.findInvalidRule() === null
}

resolveError ({
  label,
}) {
  const invalidRule = this.findInvalidRule()

  if (invalidRule === null) {
    return null
  }

  return invalidRule.createError({
    label,
  })
}

findInvalidRule () {
  return this.rules.find(it => it.isInvalid())
    ?? null
}
```

- **The search is `Array#find()`, resolved to `null`.** Not finding a breaking rule is a result,
  so the search says so with `null` rather than leaving `undefined` to stand for it.
- **`#isValid()` is the absence of a breaking rule**, and `#isInvalid()` is its negation, as in a
  rule. The validator offers both predicates for the same reason a rule does.
- **`#resolveError()` writes its branch out.** The rule is held in a `const`, the absent case
  returns `null` on its own line, and only then is the rule asked for its error. Packing the
  branch and the fallback into one expression — `this.findInvalidRule()?.createError(...) ?? null`
  — hides the decision the method exists to make.
- **`#resolveError()` returns the error; it does not throw it.** Whether a breach stops the
  caller is the caller's to decide, and it decides with `#isInvalid()` before it asks.
- **`#findInvalidRule()` stands after both public methods that call it**, not between them.

## A validator that checks nothing is a `Sentinel~`

**Where a place needs a validator and nothing is to be checked, the place is given a `Sentinel~`
class, never the base itself.** The base is the design every validator shares, and handing it out
as an implementation makes it one — a later change to the base then changes what that place
accepts.

```javascript
export default class SentinelValidator extends BaseValidator {
  // noop
}
```

- **The body is `// noop` and nothing more.** The base already returns `[]` from
  `static get RuleCtors ()`, so re-declaring it would restate the default and suggest the class
  has something of its own to say.
- **The name states the role**: a validator that stands in the slot and lets every value through.
