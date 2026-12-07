# H1 "Gyertyafény" tónus beégetve: sepia(.22) saturate(1.08) contrast(1.06) brightness(.9)
# + meleg vignetta soft-light keveréssel (közép: narancs 16%, szél: sötétbarna 55%), mint a stílusválasztó kártyáján.
# Az 1965-ös Fortepan-képek ezüstös fekete-fehérek maradnak (csak enyhe kontraszt), az oldal ebből "melegszik át".
# python3 eszkozok/tonus.py <forrásmappa> [név ...]  ->  forras/kepek/<név>.jpg (max 2600 px)
import sys, pathlib, numpy as np
from PIL import Image, ImageOps
SRC = pathlib.Path(sys.argv[1]); OUT = pathlib.Path(__file__).resolve().parent.parent / 'forras' / 'kepek'
OUT.mkdir(parents=True, exist_ok=True)
# név: (forrásfájl eleje, mód, kivágás (x0,y0,x1,y1 arányban) vagy None)
KEPEK = {
 'f65-kemence': ('fortepan_111487', 'ff', (238/2560, 2/2142, 2476/2560, 1867/2142)), 'f65-pult': ('fortepan_111488', 'ff', None), 'f65-ajto': ('fortepan_111489', 'ff', None),
 'kemence': ('sr-kemence-szemben', 'h1', (0, 60/2132, 2486/3200, 1)), 'kemence-bal': ('sr-kemence.', 'h1', None), 'kemence-asztal': ('sr-kemence-asztal', 'h1', None),
 'kemence2': ('sr-kemence2', 'h1', None), 'terem': ('sr-terem.', 'h1', None), 'terem2': ('sr-terem2', 'h1', None), 'terem3': ('sr-terem3', 'h1', None),
 'pres': ('sr-pres.', 'h1', None), 'pres-asztal': ('sr-pres-asztal', 'h1', None), 'pres-lepcso': ('sr-pres-lepcso', 'h1', None), 'pres-ajto': ('sr-pres-ajto', 'h1', None),
 'hordo': ('sr-hordo', 'h1', None), 'bor-hordo': ('sr-bor-hordo', 'h1', None), 'palackok': ('sr-palackok', 'h1', None), 'tabla': ('sr-tabla', 'h1', None),
 'ajto-ma': ('wl_HJy', 'h1', None), 'tal': ('g05', 'h1', None), 'tal-bor': ('g03', 'h1', None), 'poharak': ('g06', 'h1', None), 'lepcso': ('g09', 'h1', None),
 'tal-sor': ('wl_sLcf', 'h1', None), 'homlokzat': ('g07', 'h1n', (0, 0, 1, .6)), 'homlokzat2': ('g04', 'h1n', None), 'muemlek': ('g10', 'h1n', (0, .1, 1, .62)),
}
SEP = np.array([[.393, .769, .189], [.349, .686, .168], [.272, .534, .131]], np.float32)
LUM = np.array([.2126, .7152, .0722], np.float32)

def softlight(a, b):
    d = np.where(a <= .25, ((16 * a - 12) * a + 4) * a, np.sqrt(a))
    return np.where(b <= .5, a - (1 - 2 * b) * a * (1 - a), a + (2 * b - 1) * (d - a))

def h1(a, night=True):
    a = a * (1 - .22) + (a @ SEP.T) * .22                     # sepia(.22)
    l = (a @ LUM)[..., None]; a = l + (a - l) * 1.08            # saturate(1.08)
    a = (a - .5) * 1.06 + .5                                    # contrast(1.06)
    a = np.clip(a * (.9 if night else .97), 0, 1)               # brightness(.9); utcai nappali kép kicsit világosabb
    h, w = a.shape[:2]; yy, xx = np.mgrid[0:h, 0:w].astype(np.float32)
    r = np.clip(np.sqrt(((xx - w * .5) / (w * .6)) ** 2 + ((yy - h * .4) / (h * .45)) ** 2), 0, 1)[..., None]
    c0 = np.array([1, .588, .235], np.float32); c1 = np.array([.078, .031, 0], np.float32)
    col = c0 * (1 - r) + c1 * r; al = (.16 * (1 - r) + (.55 if night else .32) * r)
    return a * (1 - al) + softlight(a, col) * al

def ff(a):
    l = (a @ LUM)[..., None]
    l = np.clip((l - .5) * 1.05 + .5, 0, 1)
    return np.repeat(l, 3, axis=2) * np.array([1, .995, .985], np.float32)   # ezüstzselatin, alig meleg

ONLY = sys.argv[2:]
for name, (pre, mode, cr) in KEPEK.items():
    if ONLY and name not in ONLY: continue
    fs = sorted(SRC.glob(pre + '*'))
    if not fs: print('HIÁNYZIK', name, pre); continue
    im = ImageOps.exif_transpose(Image.open(fs[0])).convert('RGB')
    if cr: im = im.crop((int(cr[0] * im.width), int(cr[1] * im.height), int(cr[2] * im.width), int(cr[3] * im.height)))
    im.thumbnail((2600, 2600), Image.LANCZOS)
    a = np.asarray(im, np.float32) / 255
    a = ff(a) if mode == 'ff' else h1(a, mode == 'h1')
    Image.fromarray((np.clip(a, 0, 1) * 255 + .5).astype(np.uint8)).save(OUT / (name + '.jpg'), quality=92, subsampling=0)
    print(name, im.size)
