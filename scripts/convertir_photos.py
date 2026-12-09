"""Convertit vos photos en .webp 4:3 (1200x900) pour le site ET l'API.
Usage :  pip install pillow
         python scripts/convertir_photos.py dossier_de_photos/
Nommez vos photos avec le slug du produit (ex : topcon-gt-1200.jpg).
"""
import sys
from pathlib import Path
from PIL import Image, ImageOps

SLUGS = ["dji-matrice-350-rtk-p1", "dji-mavic-3-enterprise-rtk", "topcon-gt-1200", "topcon-gm-55",
         "trimble-r12i", "trimble-r580", "trepied-leica-gst20-9", "prisme-leica-gpr121-ctp104"]
ROOT = Path(__file__).resolve().parent.parent
OUTS = [ROOT / "public/images/equipements", ROOT / "backend/media/equipements"]

src = Path(sys.argv[1] if len(sys.argv) > 1 else "photos")
for f in sorted(src.iterdir()):
    if f.suffix.lower() not in {".jpg", ".jpeg", ".png", ".webp"}:
        continue
    if f.stem not in SLUGS:
        print(f"⚠  {f.name} ignoré : le nom doit être un de {SLUGS}")
        continue
    img = ImageOps.exif_transpose(Image.open(f)).convert("RGB")
    img = ImageOps.pad(img, (1200, 900), color=(255, 255, 255))  # 4:3 sans déformer, fond clair
    for out in OUTS:
        out.mkdir(parents=True, exist_ok=True)
        img.save(out / f"{f.stem}.webp", "WEBP", quality=85)
    print(f"✓ {f.stem}.webp")
