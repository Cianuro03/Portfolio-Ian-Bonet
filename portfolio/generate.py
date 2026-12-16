#!/usr/bin/env python3
"""
generate.py — Genera data/photos.json a partir de las imágenes en images/

Uso:
  1. Coloca todas tus fotos (jpg, jpeg, png, webp, avif, gif) en la carpeta images/
  2. Ejecuta:  python generate.py
  3. Sube el sitio (incluido data/photos.json) a GitHub Pages o Netlify

El script ordena por nombre de archivo. No renombra nada.
"""

import json
import os
from pathlib import Path

# Extensiones aceptadas
EXTENSIONS = {".jpg", ".jpeg", ".png", ".webp", ".avif", ".gif"}

ROOT = Path(__file__).parent
IMAGES_DIR = ROOT / "images"
OUTPUT = ROOT / "data" / "photos.json"


def main():
    if not IMAGES_DIR.exists():
        IMAGES_DIR.mkdir(parents=True)
        print(f"Carpeta creada: {IMAGES_DIR}")
        print("Añade tus fotos ahí y vuelve a ejecutar este script.")
        return

    files = [
        f.name
        for f in IMAGES_DIR.iterdir()
        if f.is_file() and f.suffix.lower() in EXTENSIONS
    ]

    # Orden natural por nombre
    files.sort(key=lambda x: x.lower())

    # Crear data/ si no existe
    OUTPUT.parent.mkdir(parents=True, exist_ok=True)

    with open(OUTPUT, "w", encoding="utf-8") as f:
        json.dump(files, f, indent=2, ensure_ascii=False)

    print(f"✓ Generado {OUTPUT}")
    print(f"  {len(files)} imagen{'es' if len(files) != 1 else ''} encontrada{'s' if len(files) != 1 else ''}:")
    for name in files:
        print(f"    · {name}")

    if not files:
        print("\n  (Carpeta images/ vacía. Añade fotos y vuelve a ejecutar.)")


if __name__ == "__main__":
    main()
