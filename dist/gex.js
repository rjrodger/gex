"use strict";
/* Copyright (c) 2011-2020 Richard Rodger, MIT License */
Object.defineProperty(exports, "__esModule", { value: true });
exports.Gex = Gex;
const ONE = -1;
const RUN = -2;
const STAR = 42; // *
const QUESTION = 63; // ?
// Read a glob into its pieces, as re() reads it. First every ** is a star
// itself. Then every * that is followed by a ? is, with it, a question
// mark itself. The *s left over part the pieces.
function pieces(gexstr) {
    let read = [];
    for (let i = 0; i < gexstr.length; i++) {
        let code = gexstr.charCodeAt(i);
        if (STAR === code && STAR === gexstr.charCodeAt(i + 1)) {
            read.push(STAR);
            i++;
        }
        else {
            read.push(STAR === code ? RUN : QUESTION === code ? ONE : code);
        }
    }
    let out = [];
    let codes = [];
    let piece = () => {
        out.push({
            codes,
            text: codes.includes(ONE) ? null : String.fromCharCode(...codes),
        });
        codes = [];
    };
    for (let i = 0; i < read.length; i++) {
        if (RUN === read[i] && ONE === read[i + 1]) {
            codes.push(QUESTION);
            i++;
        }
        else if (RUN === read[i]) {
            piece();
        }
        else {
            codes.push(read[i]);
        }
    }
    piece();
    return out;
}
// Whether a piece is in a string at a place. There must be room for it.
function isat(piece, str, at) {
    if (null !== piece.text) {
        return str.startsWith(piece.text, at);
    }
    let codes = piece.codes;
    for (let i = 0; i < codes.length; i++) {
        if (ONE !== codes[i] && codes[i] !== str.charCodeAt(at + i)) {
            return false;
        }
    }
    return true;
}
// Whether a string is, from end to end, what the pieces of a glob take.
//
// The first piece must begin the string and the last must end it, with
// room for both. Each piece between them is looked for from where the one
// before it ended, and taken at the first place it is found: taking it
// later could only leave less room for the pieces after it. So no piece is
// looked for twice from the same place, and the work is at most the length
// of the string times the length of the glob, whatever the glob.
function fits(glob, str) {
    let first = glob[0];
    let firstlen = first.codes.length;
    if (1 === glob.length) {
        return str.length === firstlen && isat(first, str, 0);
    }
    let last = glob[glob.length - 1];
    let end = str.length - last.codes.length;
    if (end < firstlen || !isat(first, str, 0) || !isat(last, str, end)) {
        return false;
    }
    let at = firstlen;
    for (let p = 1; p < glob.length - 1; p++) {
        let piece = glob[p];
        let len = piece.codes.length;
        if (null !== piece.text) {
            at = str.indexOf(piece.text, at);
            if (at < 0)
                return false;
        }
        else {
            while (at + len <= end && !isat(piece, str, at)) {
                at++;
            }
        }
        at += len;
        if (end < at)
            return false;
    }
    return true;
}
// The pieces of each glob, by which match() works, kept by the regular
// expression that a Gexer makes for the glob. The regular expression says
// the same as the pieces, and is what gexmap holds and re() gives. One that
// a caller puts into gexmap has no pieces here, and is run as it is.
const globs = new WeakMap();
// Give an object a member of its own. A member named __proto__ that is
// assigned sets the object's prototype and leaves it with no such member,
// so a glob that is __proto__ was never matched, and on() gave an object
// the value of such a key as its prototype. Defined, it is a member like
// any other.
function define(obj, key, val) {
    Object.defineProperty(obj, key, {
        value: val,
        writable: true,
        enumerable: true,
        configurable: true,
    });
}
class Gexer {
    constructor(gexspec) {
        this.desc = '';
        this.gexmap = {};
        if (null != gexspec) {
            let gexstrs = Array.isArray(gexspec) ? gexspec : [gexspec];
            gexstrs.forEach((str) => {
                let gexstr = this.clean(str);
                let re = this.re(gexstr);
                define(this.gexmap, str, re);
                globs.set(re, pieces(gexstr));
            });
        }
    }
    dodgy(obj) {
        return null == obj || Number.isNaN(obj);
    }
    clean(gexexp) {
        let gexstr = '' + gexexp;
        return this.dodgy(gexexp) ? '' : gexstr;
    }
    // Whether a value, as a string, is what any of the globs takes. The time
    // this takes is in proportion to the length of the string.
    match(str) {
        str = '' + str;
        let hasmatch = false;
        let gexstrs = Object.keys(this.gexmap);
        for (let i = 0; i < gexstrs.length && !hasmatch; i++) {
            let re = this.gexmap[gexstrs[i]];
            let glob = globs.get(re);
            // A regular expression put into gexmap by hand has no pieces.
            hasmatch = glob ? fits(glob, str) : !!re.exec(str);
        }
        return hasmatch;
    }
    on(obj) {
        if (null == obj) {
            return null;
        }
        let typeof_obj = typeof obj;
        if ('string' === typeof_obj ||
            'number' === typeof_obj ||
            'boolean' === typeof_obj ||
            obj instanceof Date ||
            obj instanceof RegExp) {
            return this.match(obj) ? obj : null;
        }
        else if (Array.isArray(obj)) {
            let out = [];
            for (let i = 0; i < obj.length; i++) {
                if (!this.dodgy(obj[i]) && this.match(obj[i])) {
                    out.push(obj[i]);
                }
            }
            return out;
        }
        else {
            let outobj = {};
            for (let p in obj) {
                if (Object.prototype.hasOwnProperty.call(obj, p)) {
                    if (this.match(p)) {
                        define(outobj, p, obj[p]);
                    }
                }
            }
            return outobj;
        }
    }
    esc(gexexp) {
        let gexstr = this.clean(gexexp);
        gexstr = gexstr.replace(/\*/g, '**');
        gexstr = gexstr.replace(/\?/g, '*?');
        return gexstr;
    }
    escregexp(restr) {
        return restr ? ('' + restr).replace(/[-[\]{}()*+?.,\\^$|#\s]/g, '\\$&') : '';
    }
    re(gs) {
        if ('' === gs || gs) {
            gs = this.escregexp(gs);
            // use [\s\S] instead of . to match newlines
            gs = gs.replace(/\\\*/g, '[\\s\\S]*');
            gs = gs.replace(/\\\?/g, '[\\s\\S]');
            // escapes ** and *?
            gs = gs.replace(/\[\\s\\S\]\*\[\\s\\S\]\*/g, '\\*');
            gs = gs.replace(/\[\\s\\S\]\*\[\\s\\S\]/g, '\\?');
            gs = '^' + gs + '$';
            return new RegExp(gs);
        }
        else {
            let gexstrs = Object.keys(this.gexmap);
            return 1 == gexstrs.length ? this.gexmap[gexstrs[0]] : { ...this.gexmap };
        }
    }
    toString() {
        let d = this.desc;
        return '' != d ? d : (this.desc = 'Gex[' + Object.keys(this.gexmap) + ']');
    }
    inspect() {
        return this.toString();
    }
}
function Gex(gexspec) {
    return new Gexer(gexspec);
}
if ('undefined' !== typeof module) {
    module.exports = Gex;
    module.exports.Gex = Gex;
}
exports.default = Gex;
//# sourceMappingURL=gex.js.map