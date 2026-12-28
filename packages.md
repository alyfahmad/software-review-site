# Packages

Edit this file, then run `python sync_packages.py` to update `packages.html`, `index.html`, and `contact.html`.

- `ID` must be unique and URL-safe (letters, numbers, hyphens). It is used in links like `packages.html#black-box` and `contact.html?package=black-box`.
- `Icon` options: `surface`, `deep`, `fix`, `loop`.
- Leave `Price` blank to keep the price hidden on the page.
- `Summary` is the short line shown on `index.html`. If left blank, `Description` is used instead.
- In `## Comparison`, use `Yes`, `No`, or any custom label like `Optional` or `Add-on`.

---

## Black box review
ID: black-box
Icon: surface
Price:
Summary: We test your live site from the outside, the way your customers use it.
Description: We test your live site from the outside, the way your customers use it.
What we need: A link, and a test account if people log in.

Includes:
- Functional testing
- Speed, accessibility, ease of use, browsers and devices
- A written report

## Code and architecture review
ID: code
Icon: deep
Price:
Summary: We read your code, database and architecture to find out why things break.
Description: You give us access, and we look at how the system is built.
What we need: Access to read your code, database and architecture.

Includes:
- Everything in Black box review
- Back-end code review
- Database optimization check
- Architecture review
- Basic security audit

## Review and fix
ID: fix
Icon: fix
Price:
Summary: We do the full review, then fix the issues in the report.
Description: We do the full review, then fix the issues in the report.
What we need: Access to change your code, and someone to approve the changes.

Includes:
- Everything in Code and architecture review
- Fixes for the issues we report
- Advanced security audit, if you want one

## Test automation
ID: automation
Icon: loop
Price:
Summary: We write tests that run on each release, so a fixed bug can't come back unnoticed.
Description: We write automated tests for the parts your customers rely on, so a fixed bug can't come back unnoticed. Add it to any package, or take it on its own.
What we need: Access to your code, and a test environment.

Includes:
- Browser and mobile tests for your main customer journeys
- API tests for the services behind them
- Set up to run on each release
- A handover, so your team can add more

---

## Comparison

| Feature | Black box | Code and architecture | Review and fix |
| --- | --- | --- | --- |
| Functional testing | Yes | Yes | Yes |
| Non-functional testing | Yes | Yes | Yes |
| Written report | Yes | Yes | Yes |
| Back-end code review | No | Yes | Yes |
| Database optimization check | No | Yes | Yes |
| Architecture review | No | Yes | Yes |
| Basic security audit | No | Yes | Yes |
| Fixes for the issues we report | No | No | Yes |
| Advanced security audit | No | No | Optional |
| Automated tests | Add-on | Add-on | Add-on |
