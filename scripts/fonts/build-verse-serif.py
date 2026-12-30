"""Build the serif for the app-look Lock Screen verse in the homepage mockups, one small file per script.

Lora (SIL OFL 1.1, Reserved Font Name "Lora"; licence in OFL-Lora.txt) is the serif the FaithWall app bundles. Chinese and
Korean have no Lora letters, so their verses use Noto Serif SC / KR (SIL OFL 1.1, licence in OFL-NotoSerifCJK.txt), cut to
exactly the characters of the showcase verses in src/data/i18n/<lang>/home.json. Each file is one static wght=600
instance, renamed "FW Verse Serif ...": an instanced, subsetted font is a Modified Version under the OFL and may not carry
a Reserved Font Name. Glyphs stay unchanged; the copyright and licence records are kept.

Needs fonttools and brotli. Run from the repo root (run it again when a showcase verse in zh-hans or ko changes):

    python3 scripts/fonts/build-verse-serif.py
"""
import json
import pathlib
import tempfile
import urllib.request

from fontTools import subset
from fontTools.ttLib import TTFont
from fontTools.varLib.instancer import instantiateVariableFont

LORA = 'scripts/fonts/Lora-VariableFont_wght.ttf'
NOTO = 'https://raw.githubusercontent.com/google/fonts/main/ofl/notoserif{cc}/NotoSerif{CC}%5Bwght%5D.ttf'
# The same ranges as the @font-face rules in src/index.css.
LATIN = 'U+0020-007E,U+00A0-00FF,U+0152-0153,U+2010-2015,U+2018-201F,U+2026,U+2212'
LATIN_EXT = 'U+0100-0151,U+0154-024F,U+1E00-1EFF'
CYRILLIC = 'U+0301,U+0400-045F,U+0490-0491,U+04B0-04B1,U+2116'


def build(source, out, family, ps_name, **wanted):
    font = instantiateVariableFont(TTFont(source), {'wght': 600})
    options = subset.Options()
    options.name_IDs = ['*']  # keep copyright (0) and licence (13, 14) records
    subsetter = subset.Subsetter(options=options)
    subsetter.populate(**wanted)
    subsetter.subset(font)
    name = font['name']
    for name_id in (16, 17, 21, 22, 25):  # typographic / WWS / variations names would still say the old name
        name.removeNames(nameID=name_id)
    for name_id, value in ((1, family), (2, 'Regular'), (3, f'{ps_name}-600'), (4, family), (6, ps_name)):
        name.setName(value, name_id, 3, 1, 0x409)
        name.setName(value, name_id, 1, 0, 0)
    for record in name.names:
        if record.nameID in (1, 3, 4, 6) and ('Lora' in record.toUnicode() or 'Noto' in record.toUnicode()):
            raise SystemExit(f'name {record.nameID} still says the old name: {record.toUnicode()}')
    font.flavor = 'woff2'
    font.save(out)
    print('wrote', out, pathlib.Path(out).stat().st_size, 'bytes')


for part, ranges in (('latin', LATIN), ('latin-ext', LATIN_EXT), ('cyrillic', CYRILLIC)):
    build(LORA, f'public/fonts/lora-semibold-{part}.woff2', 'FW Verse Serif', 'FWVerseSerif', unicodes=subset.parse_unicodes(ranges))

with tempfile.TemporaryDirectory() as tmp:
    for lang, cc in (('zh-hans', 'sc'), ('ko', 'kr')):
        verses = json.load(open(f'src/data/i18n/{lang}/home.json', encoding='utf-8'))['verses']
        text = ''.join(v['text'] + v['ref'] for v in verses)
        chars = sorted({ord(c) for c in text if ord(c) >= 0x2E80})
        source = f'{tmp}/{cc}.ttf'
        urllib.request.urlretrieve(NOTO.format(cc=cc, CC=cc.upper()), source)
        build(source, f'public/fonts/verse-serif-{cc}.woff2', f'FW Verse Serif {cc.upper()}', f'FWVerseSerif{cc.upper()}', unicodes=chars)
