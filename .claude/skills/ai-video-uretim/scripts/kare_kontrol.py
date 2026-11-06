#!/usr/bin/env python3
"""İlk/son kare kontrolü.

Kullanım:
    python3 kare_kontrol.py ilk.png son.png [--oran 16:9] [--cikti klasor]

Yaptıkları:
  - İki karenin boyutunu ve en-boy oranını kontrol eder (aynı boyut + hedef oran).
  - <ad>-fark.png: iki kare arasındaki fark haritası (parlak = farklı).
    Değişmemesi gereken yerlerde (duvar, mobilya, nesne boyutu) parlaklık varsa
    videoda o şey yavaş yavaş değişir.
  - <ad>-ust-uste.png: iki karenin %50 karışımı (kayma ve hayalet kontrolü).
  - <ad>-sb.png: iki karenin siyah-beyaz hali yan yana (ton kontrastı kontrolü).
  - <ad>-telefon.png: iki kare telefon ekranı boyutunda (uzaktaki kişiler seçiliyor mu).
  - Kadrajda %38 ve %62 çizgileriyle işaretli kopyalar (<ad>-cizgili.png).

Pillow ve numpy gerekir: pip install pillow numpy
"""

import argparse
import sys
from pathlib import Path

try:
    import numpy as np
    from PIL import Image, ImageDraw, ImageOps
except ImportError:
    sys.exit("Pillow ve numpy gerekli: pip install pillow numpy")


def oran_coz(metin):
    a, b = metin.split(":")
    return float(a) / float(b)


def yan_yana(a, b, bosluk=16, renk=(40, 40, 40)):
    h = max(a.height, b.height)
    tuval = Image.new("RGB", (a.width + b.width + bosluk, h), renk)
    tuval.paste(a, (0, 0))
    tuval.paste(b, (a.width + bosluk, 0))
    return tuval


def cizgi_ekle(img):
    img = img.copy()
    d = ImageDraw.Draw(img)
    w, h = img.size
    kalinlik = max(2, w // 640)
    for oran in (0.38, 0.62):
        x = round(w * oran)
        d.line([(x, 0), (x, h)], fill=(255, 0, 180), width=kalinlik)
    return img


def main():
    p = argparse.ArgumentParser(description="İlk/son kare kontrolü")
    p.add_argument("ilk")
    p.add_argument("son")
    p.add_argument("--oran", default="16:9", help="hedef en-boy oranı (varsayılan 16:9)")
    p.add_argument("--tolerans", type=float, default=0.01, help="oran toleransı (varsayılan 0.01)")
    p.add_argument("--cikti", default=None, help="çıktı klasörü (varsayılan: ilk karenin yanında kontrol/)")
    args = p.parse_args()

    ilk_yol, son_yol = Path(args.ilk), Path(args.son)
    ilk = Image.open(ilk_yol).convert("RGB")
    son = Image.open(son_yol).convert("RGB")

    cikti = Path(args.cikti) if args.cikti else ilk_yol.parent / "kontrol"
    cikti.mkdir(parents=True, exist_ok=True)
    ad = ilk_yol.stem.removesuffix("-ilk")

    hedef = oran_coz(args.oran)
    sorunlar = []

    print(f"İlk kare: {ilk.width}x{ilk.height}  oran {ilk.width / ilk.height:.4f}")
    print(f"Son kare: {son.width}x{son.height}  oran {son.width / son.height:.4f}")
    print(f"Hedef oran: {args.oran} = {hedef:.4f}")

    for etiket, img in (("İlk kare", ilk), ("Son kare", son)):
        sapma = abs(img.width / img.height - hedef) / hedef
        if sapma > args.tolerans:
            sorunlar.append(f"{etiket} oranı hedeften %{sapma * 100:.1f} sapıyor, kırpılmalı.")
    if ilk.size != son.size:
        sorunlar.append("İlk ve son kare aynı boyutta değil. Göndermeden önce aynı boyuta getir.")

    # Fark analizi için son kareyi ilk karenin boyutuna getir
    son_esit = son if son.size == ilk.size else son.resize(ilk.size, Image.LANCZOS)
    a = np.asarray(ilk, dtype=np.int16)
    b = np.asarray(son_esit, dtype=np.int16)
    fark = np.abs(a - b).max(axis=2).astype(np.uint8)
    degisen = float((fark > 40).mean())
    print(f"Belirgin farklı piksel oranı (eşik 40/255): %{degisen * 100:.1f}")

    # Fark haritasını görünür kılmak için kontrastı artır
    fark_gorsel = Image.fromarray(np.clip(fark.astype(np.int16) * 3, 0, 255).astype(np.uint8))
    fark_gorsel.save(cikti / f"{ad}-fark.png")
    Image.blend(ilk, son_esit, 0.5).save(cikti / f"{ad}-ust-uste.png")
    yan_yana(ImageOps.grayscale(ilk).convert("RGB"), ImageOps.grayscale(son_esit).convert("RGB")).save(
        cikti / f"{ad}-sb.png"
    )

    # Telefon: dikey tutulan telefonda 16:9 video yaklaşık 390 px genişliğinde görünür
    tel_w = 390
    tel = [img.resize((tel_w, round(img.height * tel_w / img.width)), Image.LANCZOS) for img in (ilk, son_esit)]
    yan_yana(tel[0], tel[1], bosluk=8).save(cikti / f"{ad}-telefon.png")

    yan_yana(cizgi_ekle(ilk), cizgi_ekle(son_esit)).save(cikti / f"{ad}-cizgili.png")

    print(f"Kontrol görselleri: {cikti}/{ad}-{{fark,ust-uste,sb,telefon,cizgili}}.png")
    if sorunlar:
        print("\nSORUNLAR:")
        for s in sorunlar:
            print(f"  - {s}")
        sys.exit(1)
    print("\nBoyut ve oran uygun. Fark haritasını, siyah-beyazı ve telefon görüntüsünü gözle kontrol et.")


if __name__ == "__main__":
    main()
