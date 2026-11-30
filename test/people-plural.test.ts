import { describe, expect, it } from 'vitest';
import { NAMES, NOT_NAMES, PEOPLE, PLURAL_FORMS, SUN_AGENTS } from '../src/data/people-plural.js';
import { analyze, convert } from '../src/index.js';
import { toScript } from '../src/romanize.js';

const script = (phrase: string) =>
  phrase
    .split(' ')
    .map((word) => toScript(word))
    .join(' ');
const same = (cyrillic: string, classical: string) =>
  expect(convert(cyrillic), `${cyrillic} should be ${classical}`).toBe(script(classical));

// The connector is the owner's ruling of 2026-10-23, confirmed 2026-12-01, when
// эд нар, хань нар, хүн нар and охин нар were ruled too. The split between the
// two words is Монгол толь's (НАР I and II).
describe('нар after a person is the plural', () => {
  it.each([
    ['багш нар', 'baγsi-nar'],
    ['дүү нар', 'degüü-nar'],
    ['ах нар', 'aq-a-nar'],
    ['эгч нар', 'eγeči-nar'],
    ['та нар', 'ta-nar'],
    ['бид нар', 'bide-nar'],
    ['тэд нар', 'tede-nar'],
    ['эд нар', 'ed1-nar'],
    ['хань нар', 'qani-nar'],
    ['хань нартай', 'qani-nartai'],
    ['багш нарын', 'baγsi-nar-un'],
    ['багш нарт', 'baγsi-nar-tu'],
    ['багш нарыг', 'baγsi-nar-i'],
    ['багш нараас', 'baγsi-nar-ača'],
    ['багш нараар', 'baγsi-nar-iyar'],
    ['багш нартай', 'baγsi-nartai'],
    ['багш нараа', 'baγsi-nar-iyan'],
    ['багш нартаа', 'baγsi-nar-tu-ban'],
    ['багш нарыгаа', 'baγsi-nar-i-ban'],
    ['багш нарынхаа', 'baγsi-nar-un-iyan'],
    ['багш нараасаа', 'baγsi-nar-ača-ban'],
    ['багш нараараа', 'baγsi-nar-iyar-iyan'],
    ['багш нартайгаа', 'baγsi-nartai-ban'],
    ['дүү нар минь', 'degüü-nar mini'],
    ['та нар луу', 'ta-nar uruγu'],
    ['та нарлуу', 'ta-nar uruγu'],
    ['та наргүй', 'ta-nar ügei'],
    ['та нар ч', 'ta-nar-ču'],
    ['үзэгч нар', 'üǰegči-nar'],
    ['БАГШ НАР', 'baγsi-nar'],
  ])('%s', same);

  it('agrees with the spelling written as one word', () => {
    for (const form of ['нар', 'нарын', 'нарт', 'нарыг', 'нараас', 'нартаа']) {
      expect(convert(`багш ${form}`)).toBe(convert(`багш${form}`));
    }
  });

  it('joins -тай as asked', () => {
    expect(convert('багш нартай', { stylisticSuffixes: 'joined' })).toBe(script('baγsi-nar-tai'));
  });

  it('reads a name by its capital', () => {
    for (const [text, host] of [
      ['Дорж нар', 'Дорж'],
      ['Энд Болд нар', 'Энд Болд'],
      ['Болд, Дорж нар', 'Болд, Дорж'],
      ['Д. Амгалан нар', 'Д. Амгалан'],
      ['Бат-Эрдэнэ нар', 'Бат-Эрдэнэ'],
      ['Чойбалсан нар', 'Чойбалсан'],
    ] as const) {
      expect(convert(text)).toBe(`${convert(host)}${toScript('-nar')}`);
    }
  });
});

// Owner, 2026-12-01: nar "is always masculine, has no feminine version".
describe('there is no -нэр', () => {
  it.each([
    ['эхнэр', 'ekener'],
    ['эхнэрийн', 'ekener-ün'],
    ['эхнэртэй', 'ekenertei'],
    ['нэр', 'ner-e'],
    ['нэрийн', 'ner-e-yin'],
  ])('%s', same);

  it('is not peeled off a stem', () => {
    for (const word of ['дүүнэр', 'эмчнэр', 'эгчнэр']) {
      for (const candidate of analyze(word)[0]?.candidates ?? []) {
        expect(candidate.classical).not.toMatch(/-ner/);
      }
    }
  });
});

describe('нар is the sun everywhere else', () => {
  it.each([
    ['нар', 'naran'],
    ['нар мандах', 'naran manduqu'],
    ['нар жаргах', 'naran ǰirγaqu'],
    ['өглөөний нар', 'örlügen-ü naran'],
    ['зуны нар', 'ǰun-u naran'],
    ['улаан нар', 'ulaγan naran'],
    ['нарны', 'naran-u'],
    ['наранд', 'naran-du'],
    ['нарыг харах', 'naran-i qaraqu'],
    ['гийгүүлэгч нар', 'geigülügči naran'],
    ['хүн нар', 'kümün naran'],
    ['охин нар', 'ökin naran'],
    ['Говийн нар', 'γobi-yin naran'],
    ['Говьд нар', 'γobi-du naran'],
    ['Улаан нар', 'ulaγan naran'],
    ['бид нар мандахыг харах', 'bide naran manduqu-yi qaraqu'],
    ['тэд нарт хорвоо', 'tede naran-tu qorwa'],
  ])('%s', same);

  it('does not reach across a line or a mark', () => {
    expect(convert('багш\nнар')).toBe(`${toScript('baγsi')}\n${toScript('naran')}`);
    expect(convert('багш, нар')).toBe(`${toScript('baγsi')}, ${toScript('naran')}`);
  });
});

describe('the rows', () => {
  it('are all writable, lower case, and in one list', () => {
    for (const form of PLURAL_FORMS.values()) toScript(form.replace('+', '-'));
    for (const word of [...PEOPLE, ...SUN_AGENTS, ...NAMES, ...NOT_NAMES]) {
      expect(word).toMatch(/^[а-яөүё]+$/);
    }
    expect([...NAMES].filter((n) => NOT_NAMES.has(n))).toEqual([]);
    expect([...PEOPLE].filter((n) => SUN_AGENTS.has(n))).toEqual([]);
  });

  it('keeps one candidate, as every attaching particle does', () => {
    const token = analyze('дүү нар').at(-1);
    expect(token?.candidates.map((c) => c.classical)).toEqual(['nar']);
  });
});
