# EduDare — Official Website

Marketing website for **EduDare**, a browser automation and productivity software brand for the Tally ecosystem.

The site presents EduDare's flagship product — a custom Chrome extension that automates repetitive browser tasks — along with its interface, features, engineering approach and authorized productivity services.

- **Live domain:** https://edudare.kryzo.space
- **Repository:** https://github.com/KRYZO-MINE/EduDare

---

## Brand

| Token | Value | Usage |
| --- | --- | --- |
| Primary | `#FF1717` | Accents, buttons, highlights |
| Background | `#15161C` | Page background |
| Surface | `#1C1E26` / `#22242E` | Cards and raised panels |
| Text | `#FFFFFF` / muted greys | Headings and body copy |

Design language: a dark neumorphic (soft UI) system layered with tasteful 3D — dual soft shadows for convex/concave surfaces, subtle gradients, an ambient drifting red glow, and perspective-based hover lifts. All tokens live in `assets/theme.css`.

---

## What the website covers

| Section | ID | Purpose |
| --- | --- | --- |
| Hero | `#home` | Headline "Work Smarter. Automate More. Stay Ahead." and primary CTAs |
| About | `#about` | Software built for the Tally ecosystem |
| Services | `#services` | Browser Automation Tools · Productivity Assistance |
| Product | `#product` | Extension overview, features, interface and technology |
| Pricing | `#pricing` | Starter Membership · Business & Team |
| FAQ | `#faq` | Common product questions |
| Contact | `#contact` | Enquiry form and direct contact channels |

---

## Technology

- **Static multi-page site** — `index.html`, a `blog.html` hub and six posts under `blog/`, all sharing one stylesheet (`assets/theme.css`) and small amounts of vanilla JavaScript. No build step, no framework, no external dependency.
- **Design system** — a single `:root` token set (palette, neumorphic elevation, radii, motion) drives every page, so the look stays consistent across the landing page, blog hub and articles.
- **Responsive** — mobile-first breakpoints for navigation (collapsible menu), grids and typography.
- **Accessible** — semantic landmarks, labelled form fields, `aria-live` status messaging and visible focus states.
- **Lightweight JS** — `IntersectionObserver` scroll reveals, smooth in-page navigation with `history.replaceState`, and config-driven contact links.

### SEO

- Meta title, description, keywords, author, robots and `theme-color`
- Canonical URL
- Open Graph and Twitter Card metadata (`assets/og-image.jpg`, 1280×720)
- Favicon and Apple touch icon
- JSON-LD structured data (`Organization`, `WebSite`, `SoftwareApplication`, `Service`, `FAQPage`)
- `sitemap.xml` and `robots.txt`

---

## Project structure

```
EduDare - Portfolio/
├── index.html          # Landing page
├── blog.html           # Blog hub (lists all posts)
├── blog/               # Six blog post pages
│   ├── blog-state-that-survives.html
│   ├── blog-edutrack-only-boundaries.html
│   ├── blog-v2-3-1-eta-and-contact-dock.html
│   ├── blog-verify-before-counting.html
│   ├── blog-task-queue-controls.html
│   └── blog-why-edudare.html
├── robots.txt          # Crawler directives + sitemap reference
├── sitemap.xml         # Sitemap (landing page + blog)
├── README.md           # This file
├── assets/
│   ├── theme.css           # Shared design system (tokens + components)
│   ├── og-image.jpg        # Social share image (1280×720)
│   ├── logo.png            # Hero logo (256×256)
│   ├── favicon-32.png      # Browser favicon (32×32)
│   ├── apple-touch-icon.png# Apple touch icon (180×180)
│   └── og-logo.png         # Organization logo for JSON-LD (512×512)
└── Logo/
    └── EduDare Neon Education Logo.png   # Original source logo
```

---

## Local preview

The site is pure static HTML — open `index.html` directly, or serve the folder:

```bash
# Any static server works, for example:
npx serve .
# or
python -m http.server 8777
```

Then visit http://localhost:8777/.

---

## Configuration

Contact channels are configured in one place inside `index.html`:

```js
const EDU = {
  whatsapp: "919996947080",   // country code + number, digits only
  email: "",                  // e.g. "hello@edudare.com"
  location: "Delhi NCR & North India",
  formEndpoint: ""            // optional POST endpoint for the enquiry form
};
```

- **WhatsApp** — when `whatsapp` is set, both the enquiry form and the "WhatsApp enquiry" button open `wa.me` with a pre-written message.
- **Email** — when `email` is set, the email link becomes a `mailto:` link; otherwise it stays inert and shows a note.
- **Form endpoint** — when `formEndpoint` is set, the enquiry form POSTs JSON to it as a fallback path.

Nothing is invented: an empty field simply leaves that channel inactive.

---

## Deployment

Upload the folder contents to any static host (GitHub Pages, Netlify, Vercel, Cloudflare Pages, or shared hosting).

For GitHub Pages, publish from the branch/folder containing `index.html` and point the custom domain `edudare.kryzo.space` at it.

---

## Notes

- EduDare does not guarantee points, leaderboard positions or any specific outcome.
- EduDare is an independent software brand. Tally and TallyPrime are trademarks of their respective owners; Chrome is a trademark of Google LLC.
- The extension's source code and internal implementation are managed internally and are not distributed to customers.
