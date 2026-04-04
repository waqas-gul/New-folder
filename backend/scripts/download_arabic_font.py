"""
Download Amiri Arabic font for PDF Arabic text rendering.
Run from backend dir: python scripts/download_arabic_font.py

Manual: Download Amiri from https://github.com/alif-type/amiri
Or Noto Sans Arabic from https://fonts.google.com/noto/specimen/Noto+Sans+Arabic
Save to: backend/assets/fonts/Amiri-Regular.ttf or NotoSansArabic-Regular.ttf
"""
import urllib.request
from pathlib import Path

FONTS_DIR = Path(__file__).resolve().parent.parent / "assets" / "fonts"
AMIRI_PATH = FONTS_DIR / "Amiri-Regular.ttf"
AMIRI_URL = "https://github.com/alif-type/amiri/raw/main/Amiri-Regular.ttf"


def main():
    FONTS_DIR.mkdir(parents=True, exist_ok=True)
    if AMIRI_PATH.exists():
        print(f"Font exists: {AMIRI_PATH}")
        return
    print("Downloading Amiri (Arabic font)...")
    try:
        urllib.request.urlretrieve(AMIRI_URL, AMIRI_PATH)
        print(f"Downloaded to {AMIRI_PATH}")
    except Exception as e:
        print(f"Download failed: {e}")
        print("Manual: Download Amiri-Regular.ttf from https://github.com/alif-type/amiri")
        print(f"Save to: {AMIRI_PATH}")


if __name__ == "__main__":
    main()
