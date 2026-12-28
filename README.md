# Faultmark website

A static site with no build step and no back end. Every link is relative, so it works on GitHub Pages and on any other host.

- `packages.md`: single source of truth for package details, prices, and the comparison table
- `sync_packages.py`: updates `packages.html`, `index.html`, and `contact.html` from `packages.md`
- `index.html`: home page with the sample checkout
- `packages.html`: the four packages and what each one covers
- `faq.html`: questions and answers
- `contact.html`: enquiry form
- `css/site.css`: styles for every page
- `js/demo.js`: the sample checkout and its 3D view
- `js/contact.js`: sends the enquiry form

The header and footer are repeated in each page, so change them in all four.

## Enquiry form

[FormSubmit](https://formsubmit.co) emails each enquiry to the address in the form's `action` in `contact.html`.

1. The first enquiry makes FormSubmit send a confirmation email to that address. Confirm it once. Enquiries sent before that are held for up to 30 days and delivered after you confirm.
2. FormSubmit then gives you a random string to use in place of the address. Put it in `action`, so the address isn't there for spam bots to collect.
3. If you change the address, confirm the new one the same way.

`data-email` is the address a visitor sees if sending fails.

## Editing packages and prices

### What it is

- `packages.md`: a plain Markdown file containing every package's details, price, and the comparison table.
- `sync_packages.py`: a small Python 3 helper script (standard library only, no extra installs) that copies `packages.md` into the three pages where packages appear:
  - `packages.html` (package cards and comparison table)
  - `index.html` (package list on the home page)
  - `contact.html` (package dropdown in the enquiry form)

### Why it works this way

Browsers don't render Markdown directly, and package info is repeated across three HTML files. Editing `packages.md` once and running the script keeps everything in sync while leaving the site 100% static — no database, no server, and no Python runtime needed on your hosting site. The generated HTML works when opened directly (`file://`), loads immediately, and is easy for search engines to read.

### How to use it

1. Edit `packages.md`:
   - `ID`: unique URL-safe identifier (letters, numbers, hyphens) used in links like `packages.html#black-box` and `contact.html?package=black-box`.
   - `Icon`: one of `surface`, `deep`, `fix`, or `loop`.
   - `Price`: type a price to display it, or leave blank to keep it hidden.
   - `Summary`: short line shown on `index.html` (defaults to `Description` if left blank).
   - `Description`, `What we need`, and `Includes` bullets: shown on the package card in `packages.html`.
   - `## Comparison` table: use `Yes` (checkmark), `No` (blank/not included), or any custom label such as `Optional` or `Add-on`.
2. Run the script to update the HTML files:

```bash
python sync_packages.py
```

   Only the sections between `<!-- packages:...:start -->` and `<!-- packages:...:end -->` markers are updated; everything else stays untouched.
3. Review and commit the updated HTML files (and `packages.md`) before publishing. Your host only needs the static site files.

## Icons

From [Lucide](https://lucide.dev), ISC license.
