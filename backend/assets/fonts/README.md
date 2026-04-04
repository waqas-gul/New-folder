# Arabic Fonts for PDF Generation

Arabic text in Payment Vouchers and other PDFs requires a font that supports Arabic script.

## ReportLab 4.4+ RTL Support

For proper right-to-left Arabic (joined letters, correct direction), use ReportLab 4.4+ with optional `rlbidi`:

```bash
pip install reportlab>=4.4.0
pip install rlbidi -i https://www.reportlab.com/pypi
```

If `rlbidi` is not available, the code falls back to `arabic-reshaper` + `python-bidi`.

## Automatic Fallback

On **Windows**, the system Arial font (`C:\Windows\Fonts\arial.ttf`) is used automatically if no custom font is found. Arial supports Arabic.

## Optional: Noto Sans Arabic or Amiri

For better Arabic typography, add one of these fonts:

1. **Noto Sans Arabic** – Download from [Google Fonts](https://fonts.google.com/noto/specimen/Noto+Sans+Arabic)
   - Save `NotoSansArabic-Regular.ttf` to this folder

2. **Amiri** – Download from [GitHub](https://github.com/alif-type/amiri)
   - Save `Amiri-Regular.ttf` to this folder

3. **Run download script** (tries Amiri):
   ```bash
   python scripts/download_arabic_font.py
   ```

Font priority: `NotoSansArabic-Regular.ttf` → `Amiri-Regular.ttf` → Windows Arial
