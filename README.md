# Omar Said Kamel — Portfolio

A bilingual portfolio for Java backend, Flutter, business systems, and freelance work.

**Live:** [omarsaidkamel.github.io](https://omarsaidkamel.github.io/) · [العربية](https://omarsaidkamel.github.io/ar/)

## Features

- Full static English and Arabic pages, with English as the default.
- Real project imagery, filterable work, accessible project dialogs and standalone case studies.
- Local interactive Sahh keyboard-layout example.
- Mobile layouts, RTL, keyboard access, reduced-motion support and a motion pause control.
- Two CV downloads, direct email and professional profile links.
- Self-hosted fonts and assets; no tracking, forms backend, or runtime dependencies.

## Develop

Node.js 22+ and Python 3 are sufficient. There are no packages to install.

```sh
npm run build
node --test --test-isolation=none tests/*.test.mjs
npm run preview
```

The build generates `dist/`. The repository root contains the published output, while `src/` and `build.mjs` retain the editable sources. After editing, build and copy the generated `dist/` contents to the repository root before committing. GitHub Pages serves `main` / `(root)`.

## Content and assets

To add a new application with your own screenshots, follow the [Arabic step-by-step guide](docs/ADD_APP_AR.md). The `npm run add-app -- /path/to/app.json` helper validates the bilingual content, copies images, builds both languages, runs checks, and prepares the GitHub Pages root.

Edit `src/content.mjs` for project data and translations; `build.mjs` for structure; `src/style.css` for design; and `src/app.mjs` for interactions. Both languages are generated from the same project records.

The portrait is based on Omar's GitHub photo, edited with image_gen for charcoal-background, chest-up framing. Al Dar uses a privacy-edited interface preview. CMS screenshots show the local Flutter interface with synthetic data; Step by Step images came from Omar's supplied project kit. Al-Agra and Wamda screenshots came from their own Google Play marketing assets. Remaining illustrations are labeled. Private client records are excluded.

Space Grotesk and Noto Sans Arabic are bundled under their SIL Open Font Licenses in `assets/`. Project images, the portrait, and personal content are not licensed for reuse by this repository.

Visual research: [Brittany Chiang's portfolio](https://brittanychiang.com/) and [Shubham Singhania's dark developer portfolio concept](https://dribbble.com/shots/23381406-Web-Developer-Portfolio-Design). The implementation and content are specific to Omar; no third-party template code was copied.

## Verification

Build, ten Node checks, local desktop and Arabic 320/390px layouts, filters, dialog Escape/focus return, Sahh example, and ambient-motion pause were checked during implementation. External platforms control their own linked content.
