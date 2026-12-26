# Faultmark website

A static site with no build step and no back end. Every link is relative, so it works on GitHub Pages and on any other host.

- `index.html`: home page with the sample checkout
- `packages.html`: the four packages and what each one covers
- `faq.html`: questions and answers
- `contact.html`: enquiry form
- `css/site.css`: styles for every page
- `js/demo.js`: the sample checkout and its 3D view
- `js/contact.js`: sends the enquiry form
- `js/form-key.js`: the key for the enquiry form

The header and footer are repeated in each page, so change them in all four.

## Enquiry form

[Web3Forms](https://web3forms.com) emails each enquiry. Its free plan covers 250 a month.

1. On web3forms.com, press **Create your form** and verify the email address that should get the enquiries.
2. Paste the access key between the quotes in `js/form-key.js`. The key is made to be public, so it can be in this repository.

Until a key is there, the form asks the visitor to email the message instead. `data-email` in `contact.html` is the address it gives, also when sending fails.

## Prices

Each package in `packages.html` has an empty `<p class="price" hidden></p>`. Type the price in it and remove `hidden`.

## Icons

From [Lucide](https://lucide.dev), ISC license.
