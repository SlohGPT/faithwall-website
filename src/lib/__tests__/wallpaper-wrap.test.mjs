/**
 * Line breaking and font stacks of the wallpaper maker (src/lib/wallpaper.ts) for every site language.
 * Run: node --test src/lib/__tests__/wallpaper-wrap.test.mjs   (Node 22.18+ reads the .ts file directly)
 *
 * The measure function is a stand-in for canvas measureText: full-width characters are 1 em, Latin and Cyrillic
 * letters about half. The rules under test do not depend on exact widths.
 */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  SIZE_PRESETS,
  STYLE_PRESETS,
  breakPieces,
  fitText,
  fontLoadSpecs,
  fontString,
  safeBox,
  styleForText,
  wrapLines,
} from '../wallpaper.ts';

const here = dirname(fileURLToPath(import.meta.url));
const englishVerses = JSON.parse(readFileSync(join(here, '../../data/randomVerses.json'), 'utf-8'));

const JOHN_3_16 = {
  en: 'For God so loved the world, that he gave his only begotten Son, that whosoever believeth in him should not perish, but have everlasting life.',
  de: 'Also hat Gott die Welt geliebt, daß er seinen eingeborenen Sohn gab, auf daß alle, die an ihn glauben, nicht verloren werden, sondern das ewige Leben haben.',
  pl: 'Albowiem tak Bóg umiłował świat, że Syna swego jednorodzonego dał, aby każdy, kto weń wierzy, nie zginął, ale miał żywot wieczny.',
  ru: 'Ибо так возлюбил Бог мир, что отдал Сына Своего Единородного, дабы всякий верующий в Него, не погиб, но имел жизнь вечную.',
  zh: '神爱世人，甚至将他的独生子赐给他们，叫一切信他的，不至灭亡，反得永生。',
  ko: '하나님이 세상을 이처럼 사랑하사 독생자를 주셨으니 이는 저를 믿는 자마다 멸망치 않고 영생을 얻게 하려 하심이니라',
};
const REFS = {
  en: 'John 3:16 · KJV',
  de: 'Johannes 3:16 · Luther 1912',
  pl: 'Jana 3:16 · Biblia Gdańska',
  ru: 'От Иоанна 3:16 · Синодальный перевод',
  zh: '约翰福音 3:16 · 和合本',
  ko: '요한복음 3:16 · 개역한글',
};

const NO_START = '，。、；：！？）」』”’';
const NO_END = '（「『“‘';

const isWide = (ch) => /[\u1100-\u11FF\u2E80-\u9FFF\uAC00-\uD7FF\uF900-\uFAFF\uFF00-\uFFEF]/.test(ch);
function charWidth(ch) {
  if (isWide(ch)) return 1;
  if (ch === ' ') return 0.28;
  if (/[.,;:!?'’”“«»„"()·-]/.test(ch)) return 0.3;
  if (/\p{Lu}/u.test(ch)) return 0.66;
  return 0.5;
}
const measure = (px, s) => Array.from(s).reduce((w, ch) => w + charWidth(ch) * px, 0);

/** The wrap function as it was before the CJK work: Latin text must still wrap exactly like this. */
function wrapLinesBefore(text, maxWidth, fontPx, measureFn) {
  const out = [];
  for (const para of text.split(/\r?\n/)) {
    const words = para.split(/\s+/).filter(Boolean);
    if (words.length === 0) continue;
    let line = '';
    for (const word of words) {
      const candidate = line ? `${line} ${word}` : word;
      if (measureFn(fontPx, candidate) <= maxWidth) {
        line = candidate;
        continue;
      }
      if (line) {
        out.push(line);
        line = '';
      }
      if (measureFn(fontPx, word) <= maxWidth) {
        line = word;
      } else {
        let chunk = '';
        for (const ch of Array.from(word)) {
          if (chunk && measureFn(fontPx, chunk + ch) > maxWidth) {
            out.push(chunk);
            chunk = ch;
          } else {
            chunk += ch;
          }
        }
        line = chunk;
      }
    }
    if (line) out.push(line);
  }
  return out;
}

const WIDTHS = [60, 140, 300, 520, 967, 1058, 2918];
const FONTS = [12, 24, 35, 54, 83, 151];

test('Latin and Cyrillic text wraps exactly as before (100 English verses, de, pl, ru; every width and size)', () => {
  const texts = [
    ...englishVerses.map((v) => v.text),
    ...englishVerses.map((v) => `${v.reference} · ${v.translation}`.toUpperCase()),
    JOHN_3_16.de,
    JOHN_3_16.pl,
    JOHN_3_16.ru,
    REFS.de,
    REFS.pl,
    REFS.ru,
    'Line one\nline two with a Supercalifragilisticexpialidociouslylongword, “quoted” and it’s done.',
    'https://example.com/a-very-long-address-without-any-space-at-all/that-goes-on-and-on-and-on',
  ];
  let compared = 0;
  for (const text of texts) {
    for (const width of WIDTHS) {
      for (const font of FONTS) {
        assert.deepEqual(wrapLines(text, width, font, measure), wrapLinesBefore(text, width, font, measure));
        compared++;
      }
    }
  }
  assert.ok(compared > 8000);
});

test('Latin and Cyrillic text breaks at spaces only when every word fits', () => {
  for (const lang of ['en', 'de', 'pl', 'ru']) {
    const lines = wrapLines(JOHN_3_16[lang], 967, 54, measure);
    assert.ok(lines.length > 1, lang);
    assert.equal(lines.join(' '), JOHN_3_16[lang], lang);
    for (const line of lines) assert.ok(measure(54, line) <= 967, `${lang}: ${line}`);
  }
});

test('Chinese text wraps between characters and never overflows', () => {
  for (const font of [30, 54, 83]) {
    for (const width of [400, 967, 1058]) {
      const lines = wrapLines(JOHN_3_16.zh, width, font, measure);
      assert.equal(lines.join(''), JOHN_3_16.zh);
      for (const line of lines) assert.ok(measure(font, line) <= width, `${font}/${width}: ${line}`);
    }
  }
  // 967 px wide at 83 px: 11 characters a line, so one endless line would be a failure.
  assert.ok(wrapLines(JOHN_3_16.zh, 967, 83, measure).length >= 3);
});

test('Chinese lines never start with closing punctuation or end with opening punctuation', () => {
  const texts = [
    JOHN_3_16.zh,
    '耶稣说：「我就是道路、真理、生命；若不藉着我，没有人能到父那里去。」',
    '他说：“你们得救是本乎恩，也因着信；这并不是出于自己，乃是神所赐的。”（以弗所书 2:8）',
    '你要专心仰赖耶和华，不可倚靠自己的聪明……在你一切所行的事上都要认定他，他必指引你的路。',
  ];
  let checkedLines = 0;
  for (const text of texts) {
    // Every width from 4 to 30 characters, so each punctuation mark lands on a line edge at some width.
    // (Below 4 a character with its marks, such as "去。」", is wider than the line and has to be cut.)
    for (let chars = 4; chars <= 30; chars++) {
      const lines = wrapLines(text, chars * 40, 40, measure);
      assert.equal(lines.join('').replace(/ /g, ''), text.replace(/ /g, ''));
      lines.forEach((line, i) => {
        const first = Array.from(line)[0];
        const last = Array.from(line).at(-1);
        if (i > 0) assert.ok(!NO_START.includes(first), `starts with ${first} at ${chars}: ${line}`);
        if (i < lines.length - 1) assert.ok(!NO_END.includes(last), `ends with ${last} at ${chars}: ${line}`);
        checkedLines++;
      });
    }
  }
  assert.ok(checkedLines > 300);
});

test('Latin words and numbers inside Chinese text stay whole', () => {
  const lines = wrapLines('约翰福音3:16说神爱世人FaithWall也这样说', 6 * 40, 40, measure);
  assert.ok(lines.some((l) => l.includes('3:16')));
  assert.ok(lines.some((l) => l.includes('FaithWall')));
  assert.equal(lines.join(''), '约翰福音3:16说神爱世人FaithWall也这样说');
});

test('Korean text breaks at spaces, and inside a word only when the word is wider than the line', () => {
  for (const [width, font] of [[967, 54], [967, 83], [1058, 35], [520, 40]]) {
    const lines = wrapLines(JOHN_3_16.ko, width, font, measure);
    assert.ok(lines.length > 1);
    assert.equal(lines.join(' '), JOHN_3_16.ko, 'only spaces were used as break points');
    for (const line of lines) assert.ok(measure(font, line) <= width, line);
  }
  // 3 characters a line: every longer word has to be cut, still without overflow or lost characters.
  const narrow = wrapLines(JOHN_3_16.ko, 3 * 40, 40, measure);
  assert.equal(narrow.join('').replace(/ /g, ''), JOHN_3_16.ko.replace(/ /g, ''));
  for (const line of narrow) assert.ok(measure(40, line) <= 3 * 40, line);
  // A cut Korean word keeps its full stop: no line starts with punctuation.
  const dotted = wrapLines('하심이니라. 믿는자마다영생을얻게하려하심이니라!', 4 * 40, 40, measure);
  dotted.forEach((line, i) => i > 0 && assert.ok(!/^[.!?,]/.test(line), line));
});

test('breakPieces glues punctuation to the right neighbour', () => {
  const han = (ch) => /[\u4E00-\u9FFF]/.test(ch);
  assert.deepEqual(breakPieces('神爱世人，甚至', han), ['神', '爱', '世', '人，', '甚', '至']);
  assert.deepEqual(breakPieces('说：「我是」。', han), ['说：', '「我', '是」。']);
  assert.deepEqual(breakPieces('（以弗所书2:8）', han), ['（以', '弗', '所', '书', '2:8）']);
});

test('every sample verse fits the phone and desktop boxes in every style', () => {
  for (const size of SIZE_PRESETS) {
    const box = safeBox(size);
    const maxFont = size.phone ? Math.round(size.width * 0.07) : Math.round(size.height * 0.07);
    const minFont = size.phone ? Math.round(size.width * 0.03) : Math.round(size.height * 0.03);
    for (const lang of Object.keys(JOHN_3_16)) {
      const fit = fitText({
        text: JOHN_3_16[lang],
        reference: REFS[lang],
        boxWidth: box.width,
        boxHeight: box.height,
        maxFont,
        minFont,
        measureVerse: measure,
        measureRef: measure,
      });
      assert.equal(fit.overflow, false, `${size.id} ${lang}`);
      assert.ok(fit.blockHeight <= box.height, `${size.id} ${lang}`);
      assert.ok(fit.fontSize >= minFont, `${size.id} ${lang}`);
      for (const line of fit.lines) assert.ok(measure(fit.fontSize, line) <= box.width, `${size.id} ${lang}: ${line}`);
      for (const line of fit.refLines) assert.ok(measure(fit.refSize, line) <= box.width, `${size.id} ${lang}: ${line}`);
    }
  }
});

test('font stacks: Latin text keeps the preset, other scripts get system fonts', () => {
  for (const style of STYLE_PRESETS) {
    const sans = style.family.includes('sans-serif');
    // English, German and Polish (DM Sans has Latin Extended): the very same preset object, so nothing changes.
    for (const lang of ['en', 'de', 'pl']) {
      assert.equal(styleForText(style, `${JOHN_3_16[lang]} ${REFS[lang]}`), style, `${style.id} ${lang}`);
    }
    assert.equal(styleForText(style, 'It’s “quoted” — and 100% fine…'), style);

    const ru = styleForText(style, JOHN_3_16.ru);
    assert.equal(ru.italic, style.italic);
    if (sans) {
      assert.ok(!ru.family.includes('DM Sans'), style.id);
      assert.ok(ru.family.startsWith('system-ui'), style.id);
    } else {
      assert.equal(ru, style);
    }

    const zh = styleForText(style, JOHN_3_16.zh);
    assert.ok(zh.family.startsWith(sans ? '"PingFang SC"' : '"Songti SC"'), style.id);
    assert.ok(zh.family.endsWith(style.family), 'the Latin stack and the generic family stay at the end');
    assert.equal(zh.italic, false);

    const ko = styleForText(style, JOHN_3_16.ko);
    assert.ok(ko.family.startsWith(sans ? '"Apple SD Gothic Neo"' : '"AppleMyungjo"'), style.id);
    assert.ok(ko.family.endsWith(style.family));
    assert.equal(ko.italic, false);

    // The fonts that are loaded are the fonts that are drawn and measured.
    assert.equal(fontLoadSpecs(style, JOHN_3_16.zh)[0][0], fontString(zh, 40));
    assert.equal(fontLoadSpecs(style, JOHN_3_16.en)[0][0], fontString(style, 40));
  }
});
