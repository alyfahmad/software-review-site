# Faultmark website

A static site with no build step and no back end. Every link is relative, so it works on GitHub Pages and on any other host.

- `index.html`: home page with the sample checkout
- `packages.html`: the four packages and what each one covers
- `faq.html`: questions and answers
- `contact.html`: enquiry form
- `img/badge-sample.svg`: the sample Faultmark Tested badge. Each real one names its own release and date.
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

## Prices

Each package in `packages.html` has an empty `<p class="price" hidden></p>`. Type the price in it and remove `hidden`.

## Icons

From [Lucide](https://lucide.dev), ISC license.
