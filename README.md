# Portfolio + Resume

Static one-page portfolio (English / Tiếng Việt) and a one-page classic serif resume, focused on Backend Java and
DevOps/DevSecOps. No build step, no JavaScript libraries, no tracking.

## Files

| File | Purpose |
|---|---|
| `index.html` | Portfolio content, both languages side by side (`<span lang="en">` / `<span lang="vi">`) |
| `styles.css` | Layout, light and dark themes |
| `main.js` | Language (EN/VI) and theme toggles, flash sale simulation, contact form (opens a `mailto:` draft, no server), screenshot viewer, scroll motion (off when the system asks for reduced motion) |
| `assets/` | Portrait, screenshots copied from ShiftGrab and GuardGate, self-hosted fonts; licences in `assets/THIRD_PARTY.md` |
| `cv/resume.tex` | The resume in LaTeX. Compile with **XeLaTeX** (needed for the Vietnamese name), e.g. on Overleaf |
| `cv/resume.html` | Same text and layout in HTML, used to print a PDF without LaTeX |
| `cv/resume.pdf` | Printed from `resume.html` |

## Public and private resume

Published at **https://lukastgeorge.github.io** (GitHub Pages, branch `main`, folder `/`).

- `cv/resume.*` here is the **public** version: e-mail only, no phone number, because this repository and the page
  are public.
- The full version with a phone number is built **outside this repository**, in `E:\Workspace\cv-private`, by
  `build-full-cv.ps1`: it copies `cv/resume.html`, puts the phone number at the `<!--PHONE-->` marker and prints
  `resume-full.pdf`. Run it again after any change here. Never commit that folder.

## Rebuild the PDF

From this folder, in PowerShell:

```powershell
& "C:\Program Files\Google\Chrome\Application\chrome.exe" --headless --disable-gpu --no-pdf-header-footer --print-to-pdf="$PWD\cv\resume.pdf" "$PWD\cv\resume.html"
```

Or paste `cv/resume.tex` into Overleaf and set Menu > Compiler to XeLaTeX.

## After changing styles.css or main.js

Raise the number in `styles.css?v=…` and `main.js?v=…` in `index.html`. Browsers keep the old files for a while, and a new
page with an old stylesheet looks broken.

## Preview

Add `?lang=vi` or `?lang=en` to the address to open a language directly. Open `index.html` in a browser, or run `python -m http.server 8000` here and open http://localhost:8000.
