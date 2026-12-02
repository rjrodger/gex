"use strict";
/* Copyright (c) 2013-2022 Richard Rodger, MIT License */
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const node_test_1 = require("node:test");
const strict_1 = __importDefault(require("node:assert/strict"));
const __1 = __importStar(require(".."));
function s(obj) {
    return JSON.stringify(obj);
}
(0, node_test_1.describe)('Gex', function () {
    (0, node_test_1.test)('happy', () => {
        var ab = (0, __1.Gex)('ab');
        strict_1.default.equal(ab.on('ab'), 'ab');
        strict_1.default.equal(ab.on('a'), null);
        strict_1.default.equal(ab.on('b'), null);
        strict_1.default.equal(ab.on('ba'), null);
        strict_1.default.equal(ab.on('abc'), null);
        strict_1.default.equal(ab.on('cab'), null);
        strict_1.default.equal(ab.on('cabc'), null);
        var a_b = (0, __1.Gex)('a*b');
        strict_1.default.equal(a_b.on('acb'), 'acb');
        strict_1.default.equal(a_b.on('adb'), 'adb');
        strict_1.default.equal(a_b.on('aab'), 'aab');
        strict_1.default.equal(a_b.on('abb'), 'abb');
        strict_1.default.equal(a_b.on('aaa'), null);
        strict_1.default.equal(a_b.on('bbb'), null);
        strict_1.default.equal(a_b.on('bca'), null);
        strict_1.default.equal(a_b.on('ba'), null);
        strict_1.default.equal(a_b.on('ac'), null);
        strict_1.default.equal(a_b.on('a'), null);
        var a$b = (0, __1.Gex)('a?b');
        strict_1.default.equal(a$b.on('acb'), 'acb');
        strict_1.default.equal(a$b.on('adb'), 'adb');
        strict_1.default.equal(a$b.on('aab'), 'aab');
        strict_1.default.equal(a$b.on('abb'), 'abb');
        strict_1.default.equal(a$b.on('aaa'), null);
        strict_1.default.equal(a$b.on('bbb'), null);
        strict_1.default.equal(a$b.on('bca'), null);
        strict_1.default.equal(a$b.on('ba'), null);
        strict_1.default.equal(a$b.on('ac'), null);
        strict_1.default.equal(a$b.on('a'), null);
        strict_1.default.equal(a_b.on('accb'), 'accb');
        strict_1.default.equal(a_b.on('acccb'), 'acccb');
        strict_1.default.equal(a_b.on('aaab'), 'aaab');
        strict_1.default.equal(a_b.on('aabb'), 'aabb');
        strict_1.default.equal(a_b.on('abbb'), 'abbb');
    });
    (0, node_test_1.test)('module-root', () => {
        var ab = (0, __1.default)('ab');
        strict_1.default.equal(ab.on('ab'), 'ab');
    });
    (0, node_test_1.test)('arrays', () => {
        var a_ = (0, __1.Gex)('a*');
        strict_1.default.equal(s(a_.on(['ab', 'ac'])), s(['ab', 'ac']));
        strict_1.default.equal(s(a_.on(['ab', 'dd', 'ac'])), s(['ab', 'ac']));
        strict_1.default.equal(s(a_.on(['ab', 'dd', 'ee'])), s(['ab']));
        strict_1.default.equal(s(a_.on(['ff', 'dd', 'ee'])), s([]));
        strict_1.default.equal(s(a_.on([])), s([]));
        strict_1.default.equal(s(a_.on([null])), s([]));
        strict_1.default.equal(s(a_.on(['ab', null, 'dd', undefined, 'ee', NaN])), s(['ab']));
    });
    (0, node_test_1.test)('objects', () => {
        var foo_ = (0, __1.Gex)('foo*');
        strict_1.default.equal(s(foo_.on({ foo: 1 })), s({ foo: 1 }));
        strict_1.default.equal(s(foo_.on({ foo: 1, doo: 2 })), s({ foo: 1 }));
        strict_1.default.equal(s(foo_.on({ foo: 1, doo: 2, food: 3 })), s({ foo: 1, food: 3 }));
        var o0 = { food: 3 };
        var o1 = Object.create(o0);
        o1.foo = 1;
        o1.doo = 2;
        strict_1.default.equal(s(foo_.on(o1)), s({ foo: 1 }));
    });
    (0, node_test_1.test)('object without prototype', () => {
        var obj = Object.create(null);
        obj.foo = 'bar';
        strict_1.default.equal(s({ foo: 'bar' }), s((0, __1.Gex)('foo').on(obj)));
    });
    (0, node_test_1.test)('proto', () => {
        // A glob that is __proto__ is a glob like any other. It was kept by
        // assigning it to a member of that name, which sets a prototype and
        // makes no member, so it never matched.
        var proto = (0, __1.Gex)('__proto__');
        strict_1.default.equal(proto.on('__proto__'), '__proto__');
        strict_1.default.equal(proto.on('proto'), null);
        strict_1.default.equal(proto.match('__proto__'), true);
        strict_1.default.equal(proto.match(''), false);
        strict_1.default.equal('' + proto, 'Gex[__proto__]');
        strict_1.default.equal('' + proto.re(), '/^__proto__$/');
        strict_1.default.deepEqual(Object.keys(proto.gexmap), ['__proto__']);
        strict_1.default.equal(Object.getPrototypeOf(proto.gexmap), Object.prototype);
        // ... also among others, and as part of a glob.
        var some = (0, __1.Gex)(['a*', '__proto__', 'b']);
        strict_1.default.deepEqual(some.on(['ab', '__proto__', 'c', 'b']), [
            'ab',
            '__proto__',
            'b',
        ]);
        strict_1.default.equal('' + some, 'Gex[a*,__proto__,b]');
        strict_1.default.deepEqual(Object.keys(some.re()), ['a*', '__proto__', 'b']);
        strict_1.default.equal((0, __1.Gex)('__pro*').on('__proto__'), '__proto__');
        strict_1.default.equal((0, __1.Gex)('__proto__*').on('__proto__x'), '__proto__x');
        // A key of an object that is __proto__ is a key like any other. The
        // object that on() gives has it as a member of its own, where it was
        // given the value as its prototype, and so its members as if they were
        // its own.
        var obj = JSON.parse('{"__proto__":{"admin":true},"a":1,"b":2}');
        var all = (0, __1.Gex)('*').on(obj);
        strict_1.default.deepEqual(Object.keys(all), ['__proto__', 'a', 'b']);
        strict_1.default.equal(Object.getPrototypeOf(all), Object.prototype);
        strict_1.default.equal(all.admin, void 0);
        strict_1.default.equal(s(all), '{"__proto__":{"admin":true},"a":1,"b":2}');
        strict_1.default.deepEqual(Object.getOwnPropertyDescriptor(all, '__proto__'), { value: { admin: true }, writable: true, enumerable: true, configurable: true });
        var one = (0, __1.Gex)('__proto__').on(obj);
        strict_1.default.deepEqual(Object.keys(one), ['__proto__']);
        strict_1.default.equal(Object.getPrototypeOf(one), Object.prototype);
        strict_1.default.equal(one.admin, void 0);
        var none = (0, __1.Gex)('a').on(obj);
        strict_1.default.equal(s(none), '{"a":1}');
        strict_1.default.equal(Object.getPrototypeOf(none), Object.prototype);
        // Nothing is left on the objects that all others share.
        strict_1.default.equal({}.admin, void 0);
        strict_1.default.equal(Object.keys(Object.prototype).length, 0);
    });
    (0, node_test_1.test)('dodgy', () => {
        strict_1.default.equal((0, __1.Gex)(null).on('aaa'), null);
        strict_1.default.equal((0, __1.Gex)(NaN).on('aaa'), null);
        strict_1.default.equal((0, __1.Gex)(undefined).on('aaa'), null);
        var g = (0, __1.Gex)('g');
        strict_1.default.equal(g.on(undefined), null);
        strict_1.default.equal(g.on(null), null);
        strict_1.default.equal(g.on(NaN), null);
        strict_1.default.equal(g.on(true), null);
        strict_1.default.equal(g.on(false), null);
        strict_1.default.equal(g.on(new Date()), null);
        strict_1.default.equal(g.on(/x/), null);
        strict_1.default.equal(g.on(''), null);
    });
    (0, node_test_1.test)('escapes', () => {
        var g = (0, __1.Gex)('a**b');
        strict_1.default.equal(g.toString(), 'Gex[a**b]');
        strict_1.default.equal(g.re().toString(), '/^a\\*b$/');
        strict_1.default.equal(g.on('a*b'), 'a*b');
        strict_1.default.equal(g.on('a**b'), null);
        g = (0, __1.Gex)('a*?b');
        strict_1.default.equal(g.toString(), 'Gex[a*?b]');
        strict_1.default.equal(g.re().toString(), '/^a\\?b$/');
        strict_1.default.equal(g.on('a?b'), 'a?b');
        strict_1.default.equal(g.on('a*?b'), null);
        strict_1.default.equal(g.esc(''), '');
        strict_1.default.equal(g.esc('*'), '**');
        strict_1.default.equal(g.esc('?'), '*?');
        strict_1.default.equal(g.esc('a*'), 'a**');
        strict_1.default.equal(g.esc('a?'), 'a*?');
        strict_1.default.equal(g.esc('a*b*c'), 'a**b**c');
        strict_1.default.equal(g.esc('a?b?c'), 'a*?b*?c');
    });
    (0, node_test_1.test)('newlines', () => {
        var g = (0, __1.Gex)('a*b');
        strict_1.default.equal('/^a[\\s\\S]*b$/', '' + g.re());
        strict_1.default.equal(g.on('a\nb'), 'a\nb');
    });
    (0, node_test_1.test)('zero', () => {
        strict_1.default.equal((0, __1.Gex)('0').on('0'), '0');
        strict_1.default.equal((0, __1.Gex)('0*').on('0'), '0');
        strict_1.default.equal((0, __1.Gex)('*0').on('0'), '0');
        strict_1.default.equal((0, __1.Gex)('*0*').on('0'), '0');
        strict_1.default.equal((0, __1.Gex)(['0']).on('0'), '0');
        strict_1.default.equal((0, __1.Gex)(['0*']).on('0'), '0');
        strict_1.default.equal((0, __1.Gex)(['*0']).on('0'), '0');
        strict_1.default.equal((0, __1.Gex)(['*0*']).on('0'), '0');
        strict_1.default.equal((0, __1.Gex)(1).on('1'), '1');
        strict_1.default.equal((0, __1.Gex)(100).on('100'), '100');
        strict_1.default.equal((0, __1.Gex)(0).on('0'), '0');
    });
    (0, node_test_1.test)('multi', () => {
        var g = (0, __1.Gex)(['a', 'b']);
        strict_1.default.equal(g.on('a'), 'a');
        strict_1.default.equal(g.on('b'), 'b');
        strict_1.default.equal(s(g.re()), '{"a":{},"b":{}}');
        g = (0, __1.Gex)(['a*', 'b']);
        strict_1.default.equal(g.on('ax'), 'ax');
        strict_1.default.equal(g.on('b'), 'b');
        strict_1.default.equal(s(g.re()), '{"a*":{},"b":{}}');
        strict_1.default.equal((0, __1.Gex)(['a*', 'b*']).on('bx'), 'bx');
        strict_1.default.equal((0, __1.Gex)(['a*', 'b*']).on(['ax', 'zz', 'bx']).toString(), 'ax,bx');
    });
    (0, node_test_1.test)('inspect', () => {
        var g = (0, __1.Gex)('a*');
        strict_1.default.equal(g.toString(), 'Gex[a*]');
        strict_1.default.equal(g.inspect(), 'Gex[a*]');
        g = (0, __1.Gex)(['a*', '*b']);
        strict_1.default.equal(g.inspect(), 'Gex[a*,*b]');
    });
    (0, node_test_1.test)('funky', () => {
        strict_1.default.equal((0, __1.Gex)('').on('a'), null);
        strict_1.default.equal((0, __1.Gex)(null).on('a'), null);
        strict_1.default.equal((0, __1.Gex)(undefined).on('a'), null);
        strict_1.default.equal((0, __1.Gex)(NaN).on('a'), null);
        strict_1.default.equal((0, __1.Gex)(/a/).on('a'), null);
    });
    (0, node_test_1.test)('pieces', () => {
        // A * takes any run of characters, none among them, and the pieces
        // between the *s must come in order, without overlapping.
        var yes = (glob, vals) => vals.forEach((val) => strict_1.default.equal((0, __1.Gex)(glob).match(val), true, glob + ' ' + val));
        var no = (glob, vals) => vals.forEach((val) => strict_1.default.equal((0, __1.Gex)(glob).match(val), false, glob + ' ' + val));
        yes('*', ['', 'a', 'abc', '*', '\n']);
        yes('a*', ['a', 'ab', 'a*', 'aaa']);
        no('a*', ['', 'b', 'ba']);
        yes('*a', ['a', 'ba', 'aa']);
        no('*a', ['', 'ab']);
        yes('*a*', ['a', 'ba', 'ab', 'bab']);
        no('*a*', ['', 'b', 'bb']);
        // The first piece and the last need room for both.
        yes('ab*ba', ['abba', 'abxba', 'ababa']);
        no('ab*ba', ['aba', 'ab', 'ba', 'abb']);
        yes('a*a', ['aa', 'aba', 'aaa']);
        no('a*a', ['a', 'ab']);
        // Each piece between is taken where it is first found.
        yes('*ab*bc*', ['abbc', 'xabxbcx', 'ababbcbc']);
        no('*ab*bc*', ['abc', 'bcab', 'ab', 'bc']);
        yes('a*b*c*d', ['abcd', 'aXbXcXd', 'abcbcd', 'abbccd']);
        no('a*b*c*d', ['acbd', 'abd', 'abcdx', 'xabcd']);
        yes('*a*a*a*', ['aaa', 'xaxaxax', 'aaaa']);
        no('*a*a*a*', ['aa', 'axa', '']);
        // A ? takes one character, wherever it is in a piece.
        yes('a?c', ['abc', 'a?c', 'a*c', 'a\nc']);
        no('a?c', ['ac', 'abbc', 'abc ']);
        yes('?', ['a', '?', '*']);
        no('?', ['', 'ab']);
        yes('*b?a?b*', ['bxaxb', 'xbxaxbx', 'bbabb']);
        no('*b?a?b*', ['bab', 'bxab', 'baxb', '']);
        yes('?*', ['a', 'ab', 'abc']);
        no('?*', ['']);
        yes('?a*b?', ['xabx', 'xaXXbx']);
        no('?a*b?', ['ab', 'xab', 'abx']);
        // ** is a star itself and *? a question mark itself, read from the
        // left: of three *s the first two are the star and the third a run.
        yes('**', ['*']);
        no('**', ['', 'a', '**']);
        yes('*?', ['?']);
        no('*?', ['', 'a', 'ab', '*?']);
        yes('***', ['*', '*a', '**']);
        no('***', ['', 'a', 'a*']);
        yes('****', ['**']);
        no('****', ['*', '***', 'ab']);
        yes('**?', ['*a', '*?', '**']);
        no('**?', ['*', 'a*', '*ab']);
        yes('*?*', ['?', '?a', '?ab']);
        no('*?*', ['', 'a', 'a?']);
        yes('?*?', ['a?', '??']);
        no('?*?', ['?', '?a', 'a?b', 'ab']);
        yes('a?*?b', ['ax?b', 'a??b']);
        no('a?*?b', ['axyb', 'axb', 'ab']);
        yes('a**b', ['a*b']);
        no('a**b', ['ab', 'axb', 'a**b']);
        // Characters that mean something to a regular expression are
        // themselves, and a character is one code unit of the string.
        yes('a.b', ['a.b']);
        no('a.b', ['axb']);
        yes('[a]+(b)|c$', ['[a]+(b)|c$']);
        no('[a]+(b)|c$', ['ab', 'c']);
        yes('\\d*', ['\\d', '\\d1']);
        no('\\d*', ['1', 'd']);
        yes('a b', ['a b']);
        no('a b', ['ab', 'a  b']);
        yes('\u{1F600}', ['\u{1F600}']);
        yes('??', ['\u{1F600}', 'ab']);
        no('?', ['\u{1F600}']);
        yes('a*\ud83d', ['a\ud83d', 'ab\ud83d']);
    });
    (0, node_test_1.test)('as-the-regular-expression', () => {
        // match() works from the pieces of a glob, and not by its regular
        // expression. The two give the same answer for every glob of up to
        // four characters over a, b, * and ? and every value of up to five.
        var words = (max) => {
            var out = [''];
            var level = [''];
            for (var n = 1; n <= max; n++) {
                var next = [];
                level.forEach((w) => ['a', 'b', '*', '?'].forEach((c) => next.push(w + c)));
                out = out.concat(next);
                level = next;
            }
            return out;
        };
        var vals = words(5);
        var checked = 0;
        words(4).forEach((glob) => {
            var g = (0, __1.Gex)(glob);
            var re = g.re();
            vals.forEach((val) => {
                checked++;
                if (g.match(val) !== re.test(val)) {
                    strict_1.default.fail(glob + ' with ' + val + ': the regular expression says ' + re.test(val));
                }
            });
        });
        strict_1.default.equal(checked, 341 * 1365);
        // ... and for values with characters of every kind.
        var kinds = ['a*b', '*a*', 'a?b', '?*', '*?', '**', 'a', '', '*', '*.*', 'a*b*c', '*a?c*'];
        var texts = ['', 'a', 'ab', 'a\nb', 'a b', 'a\tb', 'a\u2028b', 'a.b', 'a*b', 'a?b', 'abc', 'xabcx',
            '\u{1F600}', 'a\u{1F600}b', '\ud83d', 'a\u0000b', '*', '?', '**', 'a.c', 'aXbXc'];
        kinds.forEach((glob) => {
            var g = (0, __1.Gex)(glob);
            var re = g.re();
            texts.forEach((val) => {
                strict_1.default.equal(g.match(val), re.test(val), JSON.stringify([glob, val]));
            });
        });
        // A Gex of several globs takes what any of them takes.
        var several = (0, __1.Gex)(['a*', '*b', 'c?c']);
        strict_1.default.equal(several.match('ax'), true);
        strict_1.default.equal(several.match('xb'), true);
        strict_1.default.equal(several.match('cxc'), true);
        strict_1.default.equal(several.match('xcx'), false);
    });
    (0, node_test_1.test)('long-values', () => {
        // The time a match takes is in proportion to the length of the value,
        // whatever the glob. Each of these is done in a few milliseconds.
        var long = 'a'.repeat(200000);
        var start = Date.now();
        strict_1.default.equal((0, __1.Gex)('*a*a*a*a*a*a*a*a*b').match(long), false);
        strict_1.default.equal((0, __1.Gex)('*a*a*a*a*a*a*a*a*b').match(long + 'b'), true);
        strict_1.default.equal((0, __1.Gex)('*a*a*a*a*a*a*a*a*').match(long), true);
        strict_1.default.equal((0, __1.Gex)('a*a*a*a*a*a*a*a*c').match(long), false);
        strict_1.default.equal((0, __1.Gex)('*a?a?a?a?b*').match(long), false);
        strict_1.default.equal((0, __1.Gex)('*a?a?a?a?b*').match(long + 'b'), true);
        strict_1.default.equal((0, __1.Gex)('*aaaaaaaaaaaaaaaab*').match(long), false);
        strict_1.default.equal((0, __1.Gex)('*-*.json').match('-'.repeat(200000)), false);
        strict_1.default.equal((0, __1.Gex)('*-*.json').match('-'.repeat(200000) + '.json'), true);
        strict_1.default.equal((0, __1.Gex)('*ab*ab*ab*ab*c').match('ab'.repeat(100000)), false);
        strict_1.default.equal((0, __1.Gex)('*' + 'a*'.repeat(500)).match(long), true);
        strict_1.default.equal((0, __1.Gex)('*' + 'a*'.repeat(500) + 'b').match(long), false);
        strict_1.default.equal((0, __1.Gex)(['*a*a*a*b', '*a*a*a*c', 'a*a*a*a*d']).match(long), false);
        strict_1.default.ok(Date.now() - start < 5000, 'took ' + (Date.now() - start) + ' ms');
    });
    (0, node_test_1.test)('shows-as-before', () => {
        // What a Gex shows of itself is the globs and their regular
        // expressions, as it was.
        var g = (0, __1.Gex)(['a*', 'b']);
        strict_1.default.deepEqual(Object.keys(g), ['desc', 'gexmap']);
        strict_1.default.equal(s(g), '{"desc":"","gexmap":{"a*":{},"b":{}}}');
        strict_1.default.equal('' + (0, __1.Gex)('a*b').re(), '/^a[\\s\\S]*b$/');
        g.gexmap['c'] = /^c+$/;
        strict_1.default.equal(g.match('ccc'), true);
        strict_1.default.equal(g.match('cd'), false);
        // ... also in place of one that a glob made
        g = (0, __1.Gex)('a');
        strict_1.default.equal(g.match('a'), true);
        g.gexmap['a'] = /^b$/;
        strict_1.default.equal(g.match('a'), false);
        strict_1.default.equal(g.match('b'), true);
        strict_1.default.equal('' + g.re(), '/^b$/');
        ['toString', 'constructor', 'hasOwnProperty', 'valueOf'].forEach((name) => {
            var named = (0, __1.Gex)('a');
            named.gexmap[name] = /^b$/;
            strict_1.default.equal(named.match('b'), true, name);
            strict_1.default.equal(named.match('a'), true, name);
            strict_1.default.equal(named.match('c'), false, name);
        });
        ['toString', 'constructor', 'hasOwnProperty', 'valueOf'].forEach((name) => {
            strict_1.default.equal((0, __1.Gex)(name).match(name), true, name);
            strict_1.default.equal((0, __1.Gex)(name).match('x'), false, name);
            strict_1.default.equal((0, __1.Gex)(name + '*').match(name + 'x'), true, name);
        });
        // The regular expression that re() makes for a glob given to it is
        // not one of the Gex's own, and changes nothing.
        g = (0, __1.Gex)('a*');
        strict_1.default.equal('' + g.re('b?'), '/^b[\\s\\S]$/');
        strict_1.default.equal(g.match('ab'), true);
        strict_1.default.equal(g.match('bc'), false);
    });
});
//# sourceMappingURL=gex.test.js.map