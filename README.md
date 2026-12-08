# Abhishek Neupane | Portfolio

Personal portfolio for an aspiring IT and cybersecurity professional based in Sydney, Australia.
Plain HTML, CSS and JavaScript: no build step, no frameworks, no external dependencies.

**Live site (once GitHub Pages is on):** https://abhi-cyberhub.github.io/My-Portfolio/

## Features

- Dark and light themes (remembers your choice, follows your system setting by default)
- Animated hero with typing roles, loading screen, scroll progress bar, reveal-on-scroll animations
- Interactive network-style canvas background and a subtle cursor glow (disabled for reduced-motion visitors)
- Expertise section with four categories (Cybersecurity, Networking & Infrastructure, Programming & Development, Tools & Technologies)
- Project showcase with tags, GitHub links and category filtering
- Live GitHub repositories (fetched from the GitHub API with a built-in fallback)
- Cybersecurity lab section with an interactive network diagram
- Education and journey timeline
- Command-line style interactive terminal (try `help`, `skills`, `projects`)
- Validated contact form (opens your email app, nothing is stored), copy-email button, social links
- Printable one-page CV (`cv.html`, save as PDF from the print dialog)
- Custom `404.html`, SEO and social-sharing metadata, `robots.txt`, `sitemap.xml`
- Accessible: skip link, keyboard-friendly tabs and menus, visible focus, ARIA labels, reduced-motion support

## Project structure

```
index.html          Main page
cv.html             Printable CV
404.html            Custom not-found page
css/style.css       Design system and all styles
js/main.js          Theme, navigation, tabs, filters, form, effects
js/background.js    Canvas network background
js/terminal.js      Command-line portfolio (reads its answers from the page)
js/github.js        Live GitHub repositories
images/             Profile photo and social-sharing image
```

## Run it locally

Open `index.html` in a browser, or serve the folder:

```
python3 -m http.server 8000
```

then visit http://localhost:8000.

## Keeping it up to date

- **Add a project:** copy an `<article class="project">` block in `index.html`, change the text, and set `data-cats` (for example `cybersecurity python`). Add a link by replacing the "Repository link coming soon" note with a GitHub button.
- **Add skills:** add an `<li class="chip">` to the matching panel in the Expertise section.
- **Add certifications:** none are listed on purpose. When you earn one, add a section to `index.html` (and `cv.html`) so every claim stays accurate.
- **CV as a PDF file:** edit `cv.html`, print it to PDF, and save it as `Abhishek-Neupane-CV.pdf` next to `index.html`. A "Download PDF" button then appears on the CV page automatically.
- **Different site address:** if the site is not served from `abhi-cyberhub.github.io/My-Portfolio`, update the canonical and social URLs in `index.html`, plus `robots.txt` and `sitemap.xml`.

## Contact

abhishekneupane2059@gmail.com · [GitHub](https://github.com/abhi-cyberhub) · [LinkedIn](https://www.linkedin.com/in/abhishek-neupane-40848b256)
