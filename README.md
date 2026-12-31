# mhanik.com portfolio

A lightweight, static professional portfolio for Mehedi Hasan Anik, positioned around technology and product delivery across banking, FinTech and enterprise solutions. It uses HTML, CSS and JavaScript and is designed for GitHub Pages.

## Local preview

Open `index.html` in a browser, or serve this folder with any static file server. No build step or backend is required.

## Site files

- `index.html` — page content, metadata and structured data
- `styles.css` — responsive layout, theme tokens and visual components
- `script.js` — accessible sticky navigation, saved theme preference, lending lifecycle selector, engagement lifecycle tabs and technical workbench tabs
- `new-year.js` — the 10-second New Year greeting. The date check that loads it is in the `<head>` of `index.html`; it stops after 10 January 2027 (Dhaka time). Preview it with `?newyear`. To remove it, delete that block and this file
- `docs/research/` — positioning research, FDE analysis, experience mapping, content plan and evidence register
- `assets/profile/` — selected project illustrations and licensed fonts: JetBrains Mono for labels, Sora and Unbounded for the font switcher and the New Year greeting
- `assets/fonts/` — the other fonts in the font switcher. Plus Jakarta Sans is the default. The switcher sits beside the theme button, and the choice is saved in the visitor's browser
- `data/linkedin-posts.json` — the LinkedIn posts shown under The User Insight. The section stays hidden while the list is empty
- `.github/` — the form and workflow that fill that list
- `robots.txt` and `sitemap.xml` — search crawler guidance

## Update content

Edit the relevant section in `index.html`. Keep client work anonymized where needed, label personal and team projects accurately, and only add measurable outcomes after verifying them. The portfolio describes an FDE-aligned working approach, not an FDE job title. Update the canonical and sitemap URLs if the primary domain changes. The lending workflow, engagement lifecycle and workbench tab content lives in `script.js` alongside accessible tab controls in `index.html`.

## Add a LinkedIn post

1. Copy the link of the post on LinkedIn.
2. Open the [Add a LinkedIn post form](https://github.com/mhanikbd/mhanik.com/issues/new?template=linkedin-post.yml), signed in as the repository owner. Paste the link, a title and one line, then submit.

The `LinkedIn post` workflow reads the date and time from the link, saves the post on `main`, publishes the site and replies on the form. The page shows the three newest posts, in Dhaka time. Edit the form to change a card, or delete the issue to remove it. Forms from anyone else are ignored.

## Deployment

The intended host is GitHub Pages on the `main` branch. The public repository and Pages settings can be connected after portfolio review. Custom domain and Cloudflare DNS changes need a separate review because the profile repository currently has a `CNAME` file and may already be serving the domain. Keep a rollback path by retaining the previous repository deployment until the new site is confirmed.

All font files are distributed under the SIL Open Font License; license copies are in `assets/profile/` and `assets/fonts/`.
