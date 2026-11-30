/**
 * Particles that Cyrillic writes as a separate word and bichig attaches to the
 * word **before** them with MVS.
 *
 * This is `clitics.ts` run backwards. There, Cyrillic writes one word and
 * bichig two (мэдэхгүй → ᠮᠡᠳᠡᠬᠦ ᠦᠭᠡᠢ); here Cyrillic writes two and bichig
 * one (бодож ч → `boduǰu` + MVS + `ču`, one word). The same fact from opposite
 * sides: the two orthographies disagree about where words end, so a stage has
 * to fix the boundary before anything downstream can be right.
 *
 * ## Why this needed its own stage
 *
 * A bichig reader ruled ч on 2026-07-29 and again on 2026-08-03, and the
 * second answer is what unblocked it:
 *
 * > "this one must have MVS connecting the word and ču otherwise it will not
 * > look correct. if the word is masculin, it's ču, if it's feminine, it's чү"
 *
 * So the particle's **form is decided by the preceding word**, and until now
 * nothing in the pipeline carried harmony across a token boundary — which is
 * exactly why `docs/rulings.md` listed this as ruled-but-not-implemented. It
 * cannot be a suffix row either: `suffixes.ts` is keyed by Cyrillic surface
 * form, and the surface form here is a free-standing token, not an ending.
 * A row would also fire on words that genuinely end in ч (алсарч), which the
 * header of `verb-suffixes.ts` refuses to do for measured reasons.
 *
 * The reader's three examples, and what this produces for each:
 *
 *     нэг ч            nige  + MVS + čü     (feminine host)
 *     итгэж ч          itgeǰü + MVS + čü    (feminine host)
 *     бодож ч чадахгүй boduǰu + MVS + ču    (masculine host)
 *
 * ## What we emitted before, which was worse than a wrong letter
 *
 * A free-standing `či` — ᠴᠢ, which **is the pronoun чи, "you"**. So the old
 * output did not merely spell the particle wrong, it substituted a different
 * word into the sentence. Wiktionary and the reference converter both said
 * `ču` and were not believed until a reader confirmed it; that queue is in
 * `docs/rulings.md`.
 *
 * ## л is deliberately not here
 *
 * The 2026-07-29 note says "same for л → `le`". That was never asked of a
 * reader directly, and unlike ч there is no second source for it — `le` is
 * also not obviously harmony-invariant the way that note implies. One ruled
 * particle goes in; the other waits to be asked. CLAUDE.md's footgun about
 * generalising past what the ask covers is the whole reason for that split.
 *
 * ## нар, the plural and the sun
 *
 * The second word that attaches. Cyrillic writes the people plural apart
 * (багш нар) and it is the suffix the registry joins with MVS: the owner ruled
 * on 2026-10-23 that -нар/-нэр is "always written apart, after MVS", so багш
 * нар is `baγsi-nar`, what багшнар already was. The same letters are the sun,
 * `naran`, which stays an ordinary word after a plain space. The plural is
 * always masculine: there is no -нэр (owner, 2026-12-01).
 *
 * The host decides, and nothing else is guessed at: a word for a person
 * (`PEOPLE`, or an agent noun in -гч) or someone's name. Anything else keeps
 * the sun, so a missing plural is a missing row and never a lost sun.
 */

import { harmonyOf } from './chars.js';
import {
  NAMES,
  NOT_NAMES,
  PEOPLE,
  PLURAL_FORMS,
  SUN_AGENTS,
  SUN_NEXT,
  SUNLIT_NEXT,
} from './data/people-plural.js';
import { buildCandidates } from './generate.js';
import { normalizeWord } from './normalize.js';
import { toScript } from './romanize.js';
import type { Candidate, ConvertOptions, Token } from './types.js';

/** U+180E, written as an escape and never as a literal — see CLAUDE.md. */
const MVS = '\u180E';

/**
 * Cyrillic surface → the two harmony readings. Masculine and feminine are the
 * reader's own words; a `neutral` host takes the front form, matching how
 * `guessStem` already treats neutral as front.
 */
const PARTICLES: ReadonlyMap<string, { masculine: string; feminine: string }> = new Map([
  ['ч', { masculine: 'ču', feminine: 'čü' }],
]);

const previous = (tokens: readonly Token[], index: number): Token | undefined => tokens[index - 1];

/** The word one gap before `index`, or `undefined`. */
function wordBefore(tokens: readonly Token[], index: number): number | undefined {
  if (previous(tokens, index)?.kind !== 'space') return undefined;
  return tokens[index - 2]?.kind === 'word' ? index - 2 : undefined;
}

const nextWord = (tokens: readonly Token[], index: number): string | undefined => {
  const next = tokens[index + 1]?.kind === 'space' ? tokens[index + 2] : undefined;
  return next?.kind === 'word' ? normalizeWord(next.text) : undefined;
};

const CAPITALISED = /^\p{Lu}\p{Ll}/u;
const INITIAL = /^\p{Lu}\p{Ll}?$/u;

/**
 * Endings a name in front of the plural cannot have: the cases but the dative
 * (Говийн нар, Хөвсгөлөөс нар), and the verb forms that qualify the sun.
 */
const NOT_A_NAME =
  /(?:ийн|ын|йн|ны|ний|ийг|ыг|аас|ээс|оос|өөс|аар|ээр|оор|өөр|тай|тэй|той|[сдх](?:ан|эн|он|өн)|[дл][аэоө]г|х)$/u;

/** Where a capital may be the sentence's and not a name's. */
function startsSentence(tokens: readonly Token[], index: number): boolean {
  const before = previous(tokens, index);
  if (before === undefined) return true;
  const mark = before.kind === 'space' ? tokens[index - 2] : before;
  if (before.kind === 'space' && before.text.includes('\n')) return true;
  if (mark === undefined) return true;
  return mark.kind === 'punctuation' && !/^[,\-‐‑–]$/u.test(mark.text);
}

/** Д. Амгалан, Д.Амгалан: the capital after an initial is a name's. */
function followsInitial(tokens: readonly Token[], index: number): boolean {
  const dot = previous(tokens, index)?.kind === 'space' ? index - 2 : index - 1;
  return tokens[dot]?.text === '.' && INITIAL.test(tokens[dot - 1]?.text ?? '');
}

function isName(tokens: readonly Token[], index: number): boolean {
  const text = tokens[index]?.text ?? '';
  const word = normalizeWord(text);
  if (!CAPITALISED.test(text)) return false;
  if (NAMES.has(word)) return true;
  if (NOT_NAMES.has(word) || NOT_A_NAME.test(word)) return false;
  if (followsInitial(tokens, index)) return true;
  // Opening a sentence, only a word no dictionary knows, whole or as a stem:
  // Нямдорж нар, but not Одоо нар.
  const attested = buildCandidates(word).filter((c) => c.provenance !== 'guess');
  if (startsSentence(tokens, index)) return attested.length === 0;
  // Elsewhere a known word may be a name too (Болд, Дорж), unless it is only
  // known with a case peeled off it: Монголд, Говьд.
  return attested.length === 0 || attested.some((c) => c.segmentation.suffixes.length === 0);
}

const isPerson = (word: string): boolean =>
  PEOPLE.has(word) || (word.length > 3 && word.endsWith('гч') && !SUN_AGENTS.has(word));

/** Is this нар the plural of the word before it, and not the sun? */
function isPluralOf(tokens: readonly Token[], host: number, index: number): boolean {
  if (previous(tokens, index)?.text.includes('\n')) return false;
  const text = tokens[index]?.text ?? '';
  const form = normalizeWord(text);
  const next = nextWord(tokens, index) ?? '';
  if (form === 'нар' && SUN_NEXT.some((start) => next.startsWith(start))) return false;
  if (form === 'нарт' && SUNLIT_NEXT.some((start) => next.startsWith(start))) return false;
  if (isPerson(normalizeWord(tokens[host]?.text ?? ''))) return true;
  return text === text.toLowerCase() && isName(tokens, host);
}

/**
 * The word this particle attaches to, or `undefined` when there is none.
 *
 * A particle at the start of the input, or after punctuation, has no host — ч
 * is then whatever it is, but it is not this rule, and inventing a connector
 * to nothing would emit a leading MVS.
 */
function hostOf(tokens: readonly Token[], index: number): Token | undefined {
  const token = tokens[index];
  if (token === undefined || token.kind !== 'word') return undefined;
  const word = normalizeWord(token.text);
  if (!PARTICLES.has(word) && !PLURAL_FORMS.has(word)) return undefined;
  const host = wordBefore(tokens, index);
  if (host === undefined) return undefined;
  if (PLURAL_FORMS.has(word) && !isPluralOf(tokens, host, index)) return undefined;
  return tokens[host];
}

function classicalOf(word: string, host: Token, options: ConvertOptions): string {
  const plural = PLURAL_FORMS.get(word);
  if (plural !== undefined) {
    return plural.replace('+', options.stylisticSuffixes === 'joined' ? '-' : '');
  }
  const forms = PARTICLES.get(word) as { masculine: string; feminine: string };
  // Harmony is read off the host's Cyrillic, which is where it is legible;
  // `harmonyOf` returns neutral for words with no harmonic vowel, and neutral
  // takes the front form.
  return harmonyOf(normalizeWord(host.text)) === 'masculine' ? forms.masculine : forms.feminine;
}

/**
 * The single reading of an attaching particle, or `undefined` if this token is
 * not one in this position.
 *
 * One candidate, not several: the reader gave a rule, not a preference, and
 * offering `či` alongside it would let the ranker reinstate the pronoun.
 */
export function particleCandidate(
  tokens: readonly Token[],
  index: number,
  options: ConvertOptions = {},
): Candidate | undefined {
  const host = hostOf(tokens, index);
  if (host === undefined) return undefined;
  const word = normalizeWord((tokens[index] as Token).text);
  const classical = classicalOf(word, host, options);
  return {
    classical,
    script: toScript(classical),
    prior: 1,
    confidence: 0,
    provenance: 'lexicon',
    segmentation: { stem: word, suffixes: [] },
  };
}

/**
 * Rewrite the space before an attaching particle into an MVS.
 *
 * The token keeps `kind: 'space'` — it still occupies the gap between two
 * tokens and still has a zero-width job in the offset model — but its text is
 * now the connector, so `renderNonWord` emits MVS and the two words come out
 * as the one bichig word they are. The Cyrillic space it stood for is gone,
 * which is the point: `docs/rulings.md` records that ч attaches, and a space
 * here would be the wrong character exactly the way NNBSP is.
 */
export function attachParticles(tokens: readonly Token[]): Token[] {
  let changed = false;
  const out = tokens.map((token, index) => {
    if (token.kind !== 'space') return token;
    if (hostOf(tokens, index + 1) === undefined) return token;
    changed = true;
    return { ...token, text: MVS };
  });
  return changed ? out : [...tokens];
}
