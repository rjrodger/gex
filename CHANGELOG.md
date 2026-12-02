# Changes

What each release of the npm package changed.

## 4.1.3

- `match()` and `on()` take time in proportion to the length of the
  value, whatever the glob. They read the glob as the pieces between
  its `*`s, and no longer run its regular expression. The answers are
  the same, `re()` gives the regular expression it gave before, and one
  that is put into `gexmap` by hand is still run as it is.
- A glob that is `__proto__` is a glob like any other. It never
  matched.
- `on()` keeps a key named `__proto__` as a key of the object it
  gives. It gave that object the key's value as its prototype.
- `npm test` runs the rows in `test/*.tsv`, which it left out.
- Releases are made by the Publish workflow, with npm trusted
  publishing.
