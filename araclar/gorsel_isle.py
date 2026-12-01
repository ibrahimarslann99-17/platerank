#!/usr/bin/env python3
"""gorsel-ham/ içindeki resimleri siteye hazırlar.

- 4:3 kırpar, 1200x900'e küçültür, WebP olarak img/yemek/<slug>.webp'ye yazar (~80 KB)
- Küçük kopya img/yemek/k/ (240x180, liste satırları) ve orta kopya img/yemek/o/ (600x450, kıyas/takas kartları)
- --kopyalar: ham dosyaya bakmadan, mevcut 1200'lük görsellerden k/ ve o/ kopyalarını baştan üretir
- img/yemek/liste.json'u günceller; yemek sayfaları görseli buradan bilir
- Zaten işlenmiş ve ham dosyası değişmemiş resimlere dokunmaz
Gerekli: Pillow (pip install pillow)
"""
import json, os
from PIL import Image, ImageOps

KOK = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
HAM = os.path.join(KOK, 'gorsel-ham')
HEDEF = os.path.join(KOK, 'img', 'yemek')
KUCUK = os.path.join(HEDEF, 'k')   # liste önizlemeleri: 240x180 (48 px kutu x3 ekran), ~8 KB
ORTA = os.path.join(HEDEF, 'o')    # kıyas/takas kartları: 600x450, ~30 KB
LISTE = os.path.join(HEDEF, 'liste.json')
W, H = 1200, 900
KW, KH = 240, 180
OW, OH = 600, 450


def kopyalar_yaz(im, slug):
    for klasor, boyut, q in ((KUCUK, (KW, KH), 76), (ORTA, (OW, OH), 78)):
        yol = os.path.join(klasor, slug + '.webp')
        im.resize(boyut, Image.LANCZOS).save(yol + '.tmp', 'WEBP', quality=q, method=5)
        os.replace(yol + '.tmp', yol)


def kopyalari_yenile():
    os.makedirs(KUCUK, exist_ok=True); os.makedirs(ORTA, exist_ok=True)
    n = 0
    for f in sorted(os.listdir(HEDEF)):
        slug, uz = os.path.splitext(f)
        if uz != '.webp' or ' ' in slug:   # Finder'ın "x 2.webp" kopyalarını atla
            continue
        im = Image.open(os.path.join(HEDEF, f)).convert('RGB')
        if im.size != (W, H):
            im = ImageOps.fit(im, (W, H), Image.LANCZOS)
        kopyalar_yaz(im, slug); n += 1
    print(f'{n} görselin k/ ve o/ kopyası yenilendi.')


def main():
    os.makedirs(HEDEF, exist_ok=True)
    os.makedirs(KUCUK, exist_ok=True)
    os.makedirs(ORTA, exist_ok=True)
    gecerli = {x['slug'] for x in json.load(open(os.path.join(KOK, 'araclar', 'gorsel_listesi.json'), encoding='utf-8'))}
    yeni = guncel = 0
    for f in sorted(os.listdir(HAM)):
        slug, uz = os.path.splitext(f)
        if uz.lower() not in ('.jpg', '.jpeg', '.png', '.webp') or slug.startswith('_'):
            continue
        if slug not in gecerli:
            print('Listede olmayan dosya, atlandı:', f); continue
        kaynak = os.path.join(HAM, f)
        cikti = os.path.join(HEDEF, slug + '.webp')
        kucuk = os.path.join(KUCUK, slug + '.webp')
        if os.path.exists(cikti) and os.path.getmtime(cikti) >= os.path.getmtime(kaynak) and os.path.exists(kucuk) and os.path.exists(os.path.join(ORTA, slug + '.webp')):
            continue
        im = ImageOps.exif_transpose(Image.open(kaynak)).convert('RGB')
        im = ImageOps.fit(im, (W, H), Image.LANCZOS, centering=(0.5, 0.5))
        var_miydi = os.path.exists(cikti)
        im.save(cikti + '.tmp', 'WEBP', quality=78, method=4)
        os.replace(cikti + '.tmp', cikti)
        kopyalar_yaz(im, slug)
        guncel += var_miydi; yeni += not var_miydi

    hepsi = sorted(os.path.splitext(f)[0] for f in os.listdir(HEDEF) if f.endswith('.webp') and ' ' not in f)
    with open(LISTE, 'w', encoding='utf-8') as f:
        json.dump(hepsi, f, ensure_ascii=False, indent=0)
    boyut = sum(os.path.getsize(os.path.join(HEDEF, s + '.webp')) for s in hepsi)
    print(f'{yeni} yeni, {guncel} güncellenen. Sitede toplam {len(hepsi)} görsel, {boyut/1e6:.1f} MB.')


if __name__ == '__main__':
    import sys
    kopyalari_yenile() if '--kopyalar' in sys.argv else main()
