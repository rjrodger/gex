/* Copyright (c) 2013-2022 Richard Rodger, MIT License */

import { describe, test } from 'node:test'
import assert from 'node:assert/strict'

import GexRoot, { Gex } from '..'

function s(obj: any) {
  return JSON.stringify(obj)
}

describe('Gex', function () {
  test('happy', () => {
    var ab = Gex('ab')
    assert.equal(ab.on('ab'), 'ab')
    assert.equal(ab.on('a'), null)
    assert.equal(ab.on('b'), null)
    assert.equal(ab.on('ba'), null)
    assert.equal(ab.on('abc'), null)
    assert.equal(ab.on('cab'), null)
    assert.equal(ab.on('cabc'), null)

    var a_b = Gex('a*b')
    assert.equal(a_b.on('acb'), 'acb')
    assert.equal(a_b.on('adb'), 'adb')
    assert.equal(a_b.on('aab'), 'aab')
    assert.equal(a_b.on('abb'), 'abb')

    assert.equal(a_b.on('aaa'), null)
    assert.equal(a_b.on('bbb'), null)
    assert.equal(a_b.on('bca'), null)
    assert.equal(a_b.on('ba'), null)
    assert.equal(a_b.on('ac'), null)
    assert.equal(a_b.on('a'), null)

    var a$b = Gex('a?b')
    assert.equal(a$b.on('acb'), 'acb')
    assert.equal(a$b.on('adb'), 'adb')
    assert.equal(a$b.on('aab'), 'aab')
    assert.equal(a$b.on('abb'), 'abb')

    assert.equal(a$b.on('aaa'), null)
    assert.equal(a$b.on('bbb'), null)
    assert.equal(a$b.on('bca'), null)
    assert.equal(a$b.on('ba'), null)
    assert.equal(a$b.on('ac'), null)
    assert.equal(a$b.on('a'), null)

    assert.equal(a_b.on('accb'), 'accb')
    assert.equal(a_b.on('acccb'), 'acccb')
    assert.equal(a_b.on('aaab'), 'aaab')
    assert.equal(a_b.on('aabb'), 'aabb')
    assert.equal(a_b.on('abbb'), 'abbb')
  })

  test('module-root', () => {
    var ab = GexRoot('ab')
    assert.equal(ab.on('ab'), 'ab')
  })

  test('arrays', () => {
    var a_ = Gex('a*')
    assert.equal(s(a_.on(['ab', 'ac'])), s(['ab', 'ac']))
    assert.equal(s(a_.on(['ab', 'dd', 'ac'])), s(['ab', 'ac']))
    assert.equal(s(a_.on(['ab', 'dd', 'ee'])), s(['ab']))
    assert.equal(s(a_.on(['ff', 'dd', 'ee'])), s([]))
    assert.equal(s(a_.on([])), s([]))
    assert.equal(s(a_.on([null])), s([]))
    assert.equal(
      s(a_.on(['ab', null, 'dd', undefined, 'ee', NaN])),
      s(['ab'])
    )
  })

  test('objects', () => {
    var foo_ = Gex('foo*')
    assert.equal(s(foo_.on({ foo: 1 })), s({ foo: 1 }))
    assert.equal(s(foo_.on({ foo: 1, doo: 2 })), s({ foo: 1 }))
    assert.equal(
      s(foo_.on({ foo: 1, doo: 2, food: 3 })),
      s({ foo: 1, food: 3 })
    )

    var o0: any = { food: 3 }
    var o1: any = Object.create(o0)
    o1.foo = 1
    o1.doo = 2
    assert.equal(s(foo_.on(o1)), s({ foo: 1 }))
  })

  test('object without prototype', () => {
    var obj: any = Object.create(null)
    obj.foo = 'bar'
    assert.equal(s({ foo: 'bar' }), s(Gex('foo').on(obj)))
  })

  test('proto', () => {
    // A glob that is __proto__ is a glob like any other. It was kept by
    // assigning it to a member of that name, which sets a prototype and
    // makes no member, so it never matched.
    var proto = Gex('__proto__')
    assert.equal(proto.on('__proto__'), '__proto__')
    assert.equal(proto.on('proto'), null)
    assert.equal(proto.match('__proto__'), true)
    assert.equal(proto.match(''), false)
    assert.equal('' + proto, 'Gex[__proto__]')
    assert.equal('' + (proto as any).re(), '/^__proto__$/')
    assert.deepEqual(Object.keys(proto.gexmap), ['__proto__'])
    assert.equal(Object.getPrototypeOf(proto.gexmap), Object.prototype)

    // ... also among others, and as part of a glob.
    var some = Gex(['a*', '__proto__', 'b'])
    assert.deepEqual(some.on(['ab', '__proto__', 'c', 'b']), [
      'ab',
      '__proto__',
      'b',
    ])
    assert.equal('' + some, 'Gex[a*,__proto__,b]')
    assert.deepEqual(Object.keys((some as any).re()), ['a*', '__proto__', 'b'])
    assert.equal(Gex('__pro*').on('__proto__'), '__proto__')
    assert.equal(Gex('__proto__*').on('__proto__x'), '__proto__x')

    // A key of an object that is __proto__ is a key like any other. The
    // object that on() gives has it as a member of its own, where it was
    // given the value as its prototype, and so its members as if they were
    // its own.
    var obj = JSON.parse('{"__proto__":{"admin":true},"a":1,"b":2}')
    var all = Gex('*').on(obj)
    assert.deepEqual(Object.keys(all), ['__proto__', 'a', 'b'])
    assert.equal(Object.getPrototypeOf(all), Object.prototype)
    assert.equal(all.admin, void 0)
    assert.equal(s(all), '{"__proto__":{"admin":true},"a":1,"b":2}')
    assert.deepEqual(
      Object.getOwnPropertyDescriptor(all, '__proto__'),
      { value: { admin: true }, writable: true, enumerable: true, configurable: true },
    )

    var one = Gex('__proto__').on(obj)
    assert.deepEqual(Object.keys(one), ['__proto__'])
    assert.equal(Object.getPrototypeOf(one), Object.prototype)
    assert.equal(one.admin, void 0)

    var none = Gex('a').on(obj)
    assert.equal(s(none), '{"a":1}')
    assert.equal(Object.getPrototypeOf(none), Object.prototype)

    // Nothing is left on the objects that all others share.
    assert.equal(({} as any).admin, void 0)
    assert.equal(Object.keys(Object.prototype).length, 0)
  })

  test('dodgy', () => {
    assert.equal(Gex(null as any).on('aaa'), null)
    assert.equal(Gex(NaN as any).on('aaa'), null)
    assert.equal(Gex(undefined as any).on('aaa'), null)

    var g = Gex('g')
    assert.equal(g.on(undefined), null)
    assert.equal(g.on(null), null)
    assert.equal(g.on(NaN), null)

    assert.equal(g.on(true), null)
    assert.equal(g.on(false), null)
    assert.equal(g.on(new Date()), null)
    assert.equal(g.on(/x/), null)

    assert.equal(g.on(''), null)
  })

  test('escapes', () => {
    var g = Gex('a**b')
    assert.equal(g.toString(), 'Gex[a**b]')
    assert.equal((g.re as any)().toString(), '/^a\\*b$/')
    assert.equal(g.on('a*b'), 'a*b')
    assert.equal(g.on('a**b'), null)

    g = Gex('a*?b')
    assert.equal(g.toString(), 'Gex[a*?b]')
    assert.equal((g.re as any)().toString(), '/^a\\?b$/')
    assert.equal(g.on('a?b'), 'a?b')
    assert.equal(g.on('a*?b'), null)

    assert.equal(g.esc(''), '')
    assert.equal(g.esc('*'), '**')
    assert.equal(g.esc('?'), '*?')
    assert.equal(g.esc('a*'), 'a**')
    assert.equal(g.esc('a?'), 'a*?')
    assert.equal(g.esc('a*b*c'), 'a**b**c')
    assert.equal(g.esc('a?b?c'), 'a*?b*?c')
  })

  test('newlines', () => {
    var g = Gex('a*b')
    assert.equal('/^a[\\s\\S]*b$/', '' + (g.re as any)())
    assert.equal(g.on('a\nb'), 'a\nb')
  })

  test('zero', () => {
    assert.equal(Gex('0').on('0'), '0')
    assert.equal(Gex('0*').on('0'), '0')
    assert.equal(Gex('*0').on('0'), '0')
    assert.equal(Gex('*0*').on('0'), '0')

    assert.equal(Gex(['0']).on('0'), '0')
    assert.equal(Gex(['0*']).on('0'), '0')
    assert.equal(Gex(['*0']).on('0'), '0')
    assert.equal(Gex(['*0*']).on('0'), '0')

    assert.equal(Gex(1 as any).on('1'), '1')
    assert.equal(Gex(100 as any).on('100'), '100')
    assert.equal(Gex(0 as any).on('0'), '0')
  })

  test('multi', () => {
    var g = Gex(['a', 'b'])
    assert.equal(g.on('a'), 'a')
    assert.equal(g.on('b'), 'b')
    assert.equal(s((g.re as any)()), '{"a":{},"b":{}}')

    g = Gex(['a*', 'b'])
    assert.equal(g.on('ax'), 'ax')
    assert.equal(g.on('b'), 'b')
    assert.equal(s((g.re as any)()), '{"a*":{},"b":{}}')

    assert.equal(Gex(['a*', 'b*']).on('bx'), 'bx')
    assert.equal(Gex(['a*', 'b*']).on(['ax', 'zz', 'bx']).toString(), 'ax,bx')
  })

  test('inspect', () => {
    var g = Gex('a*')
    assert.equal(g.toString(), 'Gex[a*]')
    assert.equal(g.inspect(), 'Gex[a*]')

    g = Gex(['a*', '*b'])
    assert.equal(g.inspect(), 'Gex[a*,*b]')
  })

  test('funky', () => {
    assert.equal(Gex('').on('a'), null)
    assert.equal(Gex(null as any).on('a'), null)
    assert.equal(Gex(undefined as any).on('a'), null)
    assert.equal(Gex(NaN as any).on('a'), null)
    assert.equal(Gex(/a/ as any).on('a'), null)
  })

  test('pieces', () => {
    // A * takes any run of characters, none among them, and the pieces
    // between the *s must come in order, without overlapping.
    var yes = (glob: string, vals: string[]) =>
      vals.forEach((val) => assert.equal(Gex(glob).match(val), true, glob + ' ' + val))
    var no = (glob: string, vals: string[]) =>
      vals.forEach((val) => assert.equal(Gex(glob).match(val), false, glob + ' ' + val))

    yes('*', ['', 'a', 'abc', '*', '\n'])
    yes('a*', ['a', 'ab', 'a*', 'aaa'])
    no('a*', ['', 'b', 'ba'])
    yes('*a', ['a', 'ba', 'aa'])
    no('*a', ['', 'ab'])
    yes('*a*', ['a', 'ba', 'ab', 'bab'])
    no('*a*', ['', 'b', 'bb'])

    // The first piece and the last need room for both.
    yes('ab*ba', ['abba', 'abxba', 'ababa'])
    no('ab*ba', ['aba', 'ab', 'ba', 'abb'])
    yes('a*a', ['aa', 'aba', 'aaa'])
    no('a*a', ['a', 'ab'])

    // Each piece between is taken where it is first found.
    yes('*ab*bc*', ['abbc', 'xabxbcx', 'ababbcbc'])
    no('*ab*bc*', ['abc', 'bcab', 'ab', 'bc'])
    yes('a*b*c*d', ['abcd', 'aXbXcXd', 'abcbcd', 'abbccd'])
    no('a*b*c*d', ['acbd', 'abd', 'abcdx', 'xabcd'])
    yes('*a*a*a*', ['aaa', 'xaxaxax', 'aaaa'])
    no('*a*a*a*', ['aa', 'axa', ''])

    // A ? takes one character, wherever it is in a piece.
    yes('a?c', ['abc', 'a?c', 'a*c', 'a\nc'])
    no('a?c', ['ac', 'abbc', 'abc '])
    yes('?', ['a', '?', '*'])
    no('?', ['', 'ab'])
    yes('*b?a?b*', ['bxaxb', 'xbxaxbx', 'bbabb'])
    no('*b?a?b*', ['bab', 'bxab', 'baxb', ''])
    yes('?*', ['a', 'ab', 'abc'])
    no('?*', [''])
    yes('?a*b?', ['xabx', 'xaXXbx'])
    no('?a*b?', ['ab', 'xab', 'abx'])

    // ** is a star itself and *? a question mark itself, read from the
    // left: of three *s the first two are the star and the third a run.
    yes('**', ['*'])
    no('**', ['', 'a', '**'])
    yes('*?', ['?'])
    no('*?', ['', 'a', 'ab', '*?'])
    yes('***', ['*', '*a', '**'])
    no('***', ['', 'a', 'a*'])
    yes('****', ['**'])
    no('****', ['*', '***', 'ab'])
    yes('**?', ['*a', '*?', '**'])
    no('**?', ['*', 'a*', '*ab'])
    yes('*?*', ['?', '?a', '?ab'])
    no('*?*', ['', 'a', 'a?'])
    yes('?*?', ['a?', '??'])
    no('?*?', ['?', '?a', 'a?b', 'ab'])
    yes('a?*?b', ['ax?b', 'a??b'])
    no('a?*?b', ['axyb', 'axb', 'ab'])
    yes('a**b', ['a*b'])
    no('a**b', ['ab', 'axb', 'a**b'])

    // Characters that mean something to a regular expression are
    // themselves, and a character is one code unit of the string.
    yes('a.b', ['a.b'])
    no('a.b', ['axb'])
    yes('[a]+(b)|c$', ['[a]+(b)|c$'])
    no('[a]+(b)|c$', ['ab', 'c'])
    yes('\\d*', ['\\d', '\\d1'])
    no('\\d*', ['1', 'd'])
    yes('a b', ['a b'])
    no('a b', ['ab', 'a  b'])
    yes('\u{1F600}', ['\u{1F600}'])
    yes('??', ['\u{1F600}', 'ab'])
    no('?', ['\u{1F600}'])
    yes('a*\ud83d', ['a\ud83d', 'ab\ud83d'])
  })

  test('as-the-regular-expression', () => {
    // match() works from the pieces of a glob, and not by its regular
    // expression. The two give the same answer for every glob of up to
    // four characters over a, b, * and ? and every value of up to five.
    var words = (max: number) => {
      var out = ['']
      var level = ['']
      for (var n = 1; n <= max; n++) {
        var next: string[] = []
        level.forEach((w) => ['a', 'b', '*', '?'].forEach((c) => next.push(w + c)))
        out = out.concat(next)
        level = next
      }
      return out
    }

    var vals = words(5)
    var checked = 0

    words(4).forEach((glob) => {
      var g = Gex(glob)
      var re = (g.re as any)() as RegExp
      vals.forEach((val) => {
        checked++
        if (g.match(val) !== re.test(val)) {
          assert.fail(glob + ' with ' + val + ': the regular expression says ' + re.test(val))
        }
      })
    })

    assert.equal(checked, 341 * 1365)

    // ... and for values with characters of every kind.
    var kinds = ['a*b', '*a*', 'a?b', '?*', '*?', '**', 'a', '', '*', '*.*', 'a*b*c', '*a?c*']
    var texts = ['', 'a', 'ab', 'a\nb', 'a b', 'a\tb', 'a\u2028b', 'a.b', 'a*b', 'a?b', 'abc', 'xabcx',
      '\u{1F600}', 'a\u{1F600}b', '\ud83d', 'a\u0000b', '*', '?', '**', 'a.c', 'aXbXc']
    kinds.forEach((glob) => {
      var g = Gex(glob)
      var re = (g.re as any)() as RegExp
      texts.forEach((val) => {
        assert.equal(g.match(val), re.test(val), JSON.stringify([glob, val]))
      })
    })

    // A Gex of several globs takes what any of them takes.
    var several = Gex(['a*', '*b', 'c?c'])
    assert.equal(several.match('ax'), true)
    assert.equal(several.match('xb'), true)
    assert.equal(several.match('cxc'), true)
    assert.equal(several.match('xcx'), false)
  })

  test('long-values', () => {
    // The time a match takes is in proportion to the length of the value,
    // whatever the glob. Each of these is done in a few milliseconds.
    var long = 'a'.repeat(200000)
    var start = Date.now()

    assert.equal(Gex('*a*a*a*a*a*a*a*a*b').match(long), false)
    assert.equal(Gex('*a*a*a*a*a*a*a*a*b').match(long + 'b'), true)
    assert.equal(Gex('*a*a*a*a*a*a*a*a*').match(long), true)
    assert.equal(Gex('a*a*a*a*a*a*a*a*c').match(long), false)
    assert.equal(Gex('*a?a?a?a?b*').match(long), false)
    assert.equal(Gex('*a?a?a?a?b*').match(long + 'b'), true)
    assert.equal(Gex('*aaaaaaaaaaaaaaaab*').match(long), false)
    assert.equal(Gex('*-*.json').match('-'.repeat(200000)), false)
    assert.equal(Gex('*-*.json').match('-'.repeat(200000) + '.json'), true)
    assert.equal(Gex('*ab*ab*ab*ab*c').match('ab'.repeat(100000)), false)
    assert.equal(Gex('*' + 'a*'.repeat(500)).match(long), true)
    assert.equal(Gex('*' + 'a*'.repeat(500) + 'b').match(long), false)
    assert.equal(Gex(['*a*a*a*b', '*a*a*a*c', 'a*a*a*a*d']).match(long), false)

    assert.ok(Date.now() - start < 5000, 'took ' + (Date.now() - start) + ' ms')
  })

  test('shows-as-before', () => {
    // What a Gex shows of itself is the globs and their regular
    // expressions, as it was.
    var g = Gex(['a*', 'b'])
    assert.deepEqual(Object.keys(g), ['desc', 'gexmap'])
    assert.equal(s(g), '{"desc":"","gexmap":{"a*":{},"b":{}}}')
    assert.equal('' + (Gex('a*b') as any).re(), '/^a[\\s\\S]*b$/')

    // A regular expression put in by hand is still used.
    ;(g as any).gexmap['c'] = /^c+$/
    assert.equal(g.match('ccc'), true)
    assert.equal(g.match('cd'), false)

    // ... also in place of one that a glob made
    g = Gex('a')
    assert.equal(g.match('a'), true)
    ;(g as any).gexmap['a'] = /^b$/
    assert.equal(g.match('a'), false)
    assert.equal(g.match('b'), true)
    assert.equal('' + (g as any).re(), '/^b$/')

    // ... and under a name that every object has a member for.
    ;['toString', 'constructor', 'hasOwnProperty', 'valueOf'].forEach((name) => {
      var named = Gex('a')
      ;(named as any).gexmap[name] = /^b$/
      assert.equal(named.match('b'), true, name)
      assert.equal(named.match('a'), true, name)
      assert.equal(named.match('c'), false, name)
    })

    // A glob that is such a name is a glob like any other.
    ;['toString', 'constructor', 'hasOwnProperty', 'valueOf'].forEach((name) => {
      assert.equal(Gex(name).match(name), true, name)
      assert.equal(Gex(name).match('x'), false, name)
      assert.equal(Gex(name + '*').match(name + 'x'), true, name)
    })

    // The regular expression that re() makes for a glob given to it is
    // not one of the Gex's own, and changes nothing.
    g = Gex('a*')
    assert.equal('' + (g as any).re('b?'), '/^b[\\s\\S]$/')
    assert.equal(g.match('ab'), true)
    assert.equal(g.match('bc'), false)
  })
})
