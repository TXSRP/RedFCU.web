# RedFCU website

The official static website for **RedFCU**, an independent software project that publishes a Unity Editor AI assistant and is developing an AI antivirus and a VS Code Assistant.

The site is plain HTML, CSS, and vanilla JavaScript. There is no framework, package manager, build step, backend, analytics, or external service. It can be uploaded to GitHub as-is and served with GitHub Pages.

---

## 1. Pages

| File | Page | Purpose |
| --- | --- | --- |
| `index.html` | Welcome | Pre-entry public resources screen. Crisis contacts, food, housing, healthcare, financial help, family safety, and general services. The "Continue to RedFCU" button at the very bottom opens `home.html`. |
| `home.html` | Home | Product homepage: what RedFCU is, the AI antivirus and VS Code Assistant in development, Unity/Ollama setup flow, and the current release. |
| `getting-started.html` | Getting Started | Import the current Unity package, install Ollama, pull a model, and connect the two. Scoped to the Unity plugin; the upcoming products are not covered. |
| `downloads.html` | Downloads | Current RedFCU Unity Editor plugin from GitHub, its SHA-256 checksum, release history table, requirements summary, Ollama listed separately, and a coming-soon notice for the AI antivirus and VS Code Assistant with no download files. |
| `faq.html` | FAQ | Cost and license, Unity versions, models, hardware, privacy, sharing, the AI antivirus and VS Code Assistant in development, and what the name does and does not mean. Includes in-page search, topic filters, and a shareable direct link on every question. |
| `troubleshooting.html` | Troubleshooting | Setup checks, Ollama connection, performance, and what to include in a report. |
| `community.html` | Community & Support | The RedFCU Discord and Yapin support servers, GitHub Issues, the four company email addresses with routing rules, and Ollama's own resources. |
| `socials.html` | Socials | Every official RedFCU destination: the five platform channels (Discord, Yapin, YouTube, X, and GitHub) plus the four company email addresses for support and licensing, support and applications, programs and appeals, and human resources. Linked from the main navigation and the footer. |
| `programs.html` | Programs | The nineteen RedFCU programs with status and requirements, a "Which program should I apply for?" chooser, and a comparison table. Every card has its own anchor; closed Temporary Program Applications link to their own information pages. |
| `blacklist.html` | Blacklisted Users & Companies | The public list of users and companies with a status of Blacklisted, Pending, or Blacklist Revoked, with search, type and status filters, status meanings, reporting guidance, and a local appeal form. A Blacklisted or Pending listing restricts the user or company from every program RedFCU operates and from RedFCU-owned Discord, Yapin, and other support servers. Linked from the main navigation and the footer. |
| `creator-apply.html` | Verified Creator application | The public Verified Creator form. Builds a downloadable JSON application in the browser and sends nothing. |
| `project-apply.html` | Verified Project application | The public Verified Project form. Builds a downloadable JSON application in the browser and sends nothing. |
| `community-apply.html` | Verified Community application | The public Verified Community form. Builds a downloadable JSON application in the browser and sends nothing. |
| `bot-apply.html` | Verified Bot application | The public Verified Bot form. Builds a downloadable JSON application in the browser and sends nothing. |
| `community-hosting.html` | Community Hosting | Indexed information page for the closed Community Hosting Temporary Program Application (TPA): status banner, description, benefits, planned requirements, notice, and links back to Programs. Not an application route. |
| `early-access.html` | Early Access | Indexed information page for the closed Early Access TPA, with status banner, description, benefits, planned requirements, notice, and links back to Programs. Not an application route. |
| `community-events.html` | Community Events | Indexed information page for the closed Community Events TPA, with status banner, description, benefits, planned requirements, notice, and links back to Programs. Not an application route. |
| `accessibility-review.html` | Accessibility Review | Indexed information page for the closed Accessibility Review TPA, with status banner, description, benefits, planned requirements, notice, and links back to Programs. Not an application route. |
| `localization-help.html` | Localization Help | Indexed information page for the closed Localization Help TPA, with status banner, description, benefits, planned requirements, notice, and links back to Programs. Not an application route. |
| `moderation-help.html` | Community Moderation Help | Indexed information page for the closed Community Moderation Help TPA, with status banner, description, benefits, planned requirements, notice, and links back to Programs. Not an application route. |
| `community-hosting-apply.html` | Community Hosting application redirect | Minimal redirect page to `programs.html#community-hosting` for anyone reaching the closed application address. No CSS or JavaScript assets, navigation, or application form. Not indexed and not in the sitemap. |
| `early-access-apply.html` | Early Access application redirect | Minimal redirect page to `programs.html#early-access` for anyone reaching the closed application address. No CSS or JavaScript assets, navigation, or application form. Not indexed and not in the sitemap. |
| `community-events-apply.html` | Community Events application redirect | Minimal redirect page to `programs.html#community-events` for anyone reaching the closed application address. No CSS or JavaScript assets, navigation, or application form. Not indexed and not in the sitemap. |
| `accessibility-review-apply.html` | Accessibility Review application redirect | Minimal redirect page to `programs.html#accessibility-review` for anyone reaching the closed application address. No CSS or JavaScript assets, navigation, or application form. Not indexed and not in the sitemap. |
| `localization-help-apply.html` | Localization Help application redirect | Minimal redirect page to `programs.html#localization-help` for anyone reaching the closed application address. No CSS or JavaScript assets, navigation, or application form. Not indexed and not in the sitemap. |
| `moderation-help-apply.html` | Community Moderation Help application redirect | Minimal redirect page to `programs.html#moderation-help` for anyone reaching the closed application address. No CSS or JavaScript assets, navigation, or application form. Not indexed and not in the sitemap. |
| `emojis.html` | Emoji Library | The custom RedFCU emoji set: 72 two-tone line icons in the site's own style. Search, filter, tick individual emojis to build a custom ZIP, and download individual emojis as SVG or PNG, copy SVG code, or download the whole set as a ZIP. Logos, wordmarks, and verification badges are not included. Linked from the main navigation, the footer, and a resource block on Community & Support. |
| `graphics-guide.html` | Graphics guide | Beginner guide to making thumbnails, PFPs, and icons with free apps such as Paint, Paint.NET, GIMP, Krita, Inkscape, Canva, Photopea, and Piskel, with a random color picker and notes on AI image maker websites. Linked from the main navigation, the footer, and search. |
| `verification.html` | Badge & verification guidelines | How official RedFCU badges and verification IDs work, how to display a badge, misuse and forged badges, confirming an ID, withdrawals, and what staff never ask for. Linked from the main navigation, the footer, Programs chooser, and Graphics guide. |
| `accessibility.html` | Accessibility statement | What the site does for keyboard access, themes, zoom, and reduced motion, known limitations, compatibility, and how to report an accessibility barrier. Linked from the main navigation and the footer. |
| `pc-check.html` | PC requirements checker | A local-only checklist for the current RedFCU Unity Editor plugin and Ollama. Compares self-reported answers with the published minimum, recommended, and optional high-end tiers and with Ollama's own Windows and GPU requirements; sends, saves, and uploads nothing. Linked from the main navigation, the footer, and search. |
| `credits.html` | Credits | Credits for the project team and the external tools and services RedFCU uses: Unity, Ollama, Qwen and DeepSeek models, GitHub, Discord, Yapin, YouTube, and X, with factual non-affiliation notes. Linked from the main navigation, the footer, and search. |
| `search.html` | Search | Site-wide search using the embedded local index in `assets/js/search-index.js`. Results work from disk and nothing is sent anywhere. Linked from the main navigation and the footer. |
| `about.html` | About | Purpose, the Unity plugin available now, the AI antivirus and VS Code Assistant in development, relationship with Ollama, and what the project publishes. |
| `privacy.html` | Privacy | What the site does and does not do, including the theme preference stored in the browser. |
| `licensing.html` | Licensing | RFCUFUL summary, plus the full license text reproduced on the page. |
| `404.html` | Not found | Shown by GitHub Pages for missing addresses. Links back to the main pages. |

`index.html` is deliberately not the project homepage any more. It is the welcome and public-resources screen, and every "Home" link on the site points to `home.html`. Keep those two roles separate when editing: a change to the welcome portal belongs in `index.html`, and a change to the product homepage belongs in `home.html`.

The **AI antivirus** and **VS Code Assistant** are announced as in development only. Their status is **coming soon**: no download links, release dates, capabilities, requirements, or setup guides have been published for either product. `home.html#upcoming` carries the announcement cards, and the FAQ question `faq-upcoming-products` repeats it. Keep that scope on the homepage, Downloads, About, and Getting Started until the project publishes real details.

Every page also carries a legal notice above the header. It states that RedFCU is an independent software project; that it is not a bank, credit union, or financial institution; that it is not a government body, law-enforcement agency, or federal authority; and that it is not affiliated with or endorsed by any government, regulator, police force, or financial institution. It also states that the project may offer verification, protection, copyright-assistance, and recommendation programs, and that those programs are informational and administrative only. Keep that notice on new pages. It is a disclaimer, not decoration.

Privacy and Licensing are linked from the footer on every page. The footer also carries a Socials column with the official Discord, Yapin, YouTube, X, and GitHub links, plus a copyright line: "© 2026 RedFCU. All rights reserved for original website content, design, graphics, and branding, except where otherwise stated. Unauthorized reproduction or redistribution of protected website materials is prohibited without permission." Keep it on new pages, and keep the Licensing page's "This website's content" paragraph consistent with it. The four company email addresses are listed on `socials.html`, `community.html`, and `privacy.html`, not in the footer's Socials column.

Standard pages also link to **Emojis**, **Search**, **Graphics guide**, **Badge guidelines**, **Accessibility**, **PC requirements checker**, and **Credits** from the footer's Project column, and those same pages are in the main navigation after About. `index.html` keeps its own footer and does not include these links or the main navigation. The six closed TPA information pages carry the standard legal notice, header, navigation, and footer, are listed in the sitemap and search index, and do not mark any main-navigation item as the current page because applications are not in the main navigation. The six `-apply.html` redirect pages are deliberately minimal shell-less pages with canonical/Open Graph/Twitter metadata pointing at the matching Programs card, `noindex, follow`, meta refresh, and an inline JavaScript redirect; they load no CSS or JS assets and are excluded from the sitemap and search index. Every page carries `rel="canonical"`, Open Graph and Twitter card tags, and the shared local preview image `assets/img/og-card.png` (1200 × 630). `sitemap.xml` lists every public informational page except `404.html` and the `-apply.html` redirect pages, and `robots.txt` points to it.

## 2. Files and folders

```text
RedFCU.web/
├── index.html
├── home.html
├── getting-started.html
├── downloads.html
├── faq.html
├── troubleshooting.html
├── community.html
├── socials.html
├── programs.html
├── blacklist.html
├── creator-apply.html
├── project-apply.html
├── community-apply.html
├── bot-apply.html
├── community-hosting.html
├── early-access.html
├── community-events.html
├── accessibility-review.html
├── localization-help.html
├── moderation-help.html
├── community-hosting-apply.html
├── early-access-apply.html
├── community-events-apply.html
├── accessibility-review-apply.html
├── localization-help-apply.html
├── moderation-help-apply.html
├── about.html
├── privacy.html
├── licensing.html
├── emojis.html
├── graphics-guide.html
├── verification.html
├── accessibility.html
├── pc-check.html
├── credits.html
├── search.html
├── 404.html
├── sitemap.xml
├── robots.txt
├── LICENSE
├── README.md
└── assets/
    ├── css/
    │   └── styles.css
    ├── data/
    │   ├── release.json
    │   ├── links.json
    │   ├── staff.json
    │   └── blacklist.json
    ├── img/
    │   ├── red-fcu-logo.png
    │   ├── red-fcu-logo-192.png
    │   ├── red-fcu-logo-96.png
    │   ├── redfcu-verified-creator-badge.png
    │   ├── redfcu-verified-project-badge.png
    │   ├── redfcu-verified-community-badge.png
    │   ├── redfcu-verified-bot-badge.png
    │   ├── og-card.png
    │   ├── favicon-32.png
    │   └── apple-touch-icon.png
    └── js/
        ├── theme.js
        ├── main.js
        ├── apply.js
        ├── project-apply.js
        ├── community-apply.js
        ├── bot-apply.js
        ├── emojis.js
        ├── blacklist.js
        ├── appeal.js
        ├── programs.js
        ├── faq.js
        ├── graphics.js
        ├── pc-check.js
        ├── search-index.js
        ├── search.js
        └── staff.js
```

- `assets/css/styles.css` - the single shared stylesheet: design tokens, dark/light themes, layout, components, the staff panel, responsive rules, and reduced-motion handling.
- `assets/js/theme.js` - a small script loaded in the page head. It applies a saved light/dark choice before the page paints. If local storage is blocked, it quietly falls back to the system theme.
- `assets/js/main.js` - the theme toggle, mobile navigation, footer year, the floating `?` changelog and quick-links button, and the "safe to enhance" class that reveals the header controls only when JavaScript is available.
- `assets/js/apply.js` - validates the Verified Creator application form, builds the JSON file, and downloads it. Nothing is sent anywhere.
- `assets/js/project-apply.js` - validates the Verified Project application form, builds the JSON file, and downloads it. Nothing is sent anywhere.
- `assets/js/community-apply.js` - validates the Verified Community application form, builds the JSON file, and downloads it. Nothing is sent anywhere.
- `assets/js/bot-apply.js` - validates the Verified Bot application form, builds the JSON file, and downloads it. Nothing is sent anywhere.
- `assets/js/emojis.js` - reads the emoji symbols from `emojis.html`, then handles search, category filtering, per-emoji selection checkboxes, selected-only SVG and PNG ZIP downloads, SVG and PNG downloads for the whole set, clipboard copies, and the store-only ZIP archives. Nothing is sent anywhere.
- `assets/js/programs.js` - drives the "Which program should I apply for?" chooser on `programs.html`. It shows each program's status, requirement count, and link; only open programs get an application button, planned programs link to their card, and closed programs link to their dedicated information page. Planned and closed programs are never given a form, email route, or `-apply.html` link.
- `assets/js/faq.js` - adds search, topic filters, and direct links to each question on `faq.html`, and opens the linked question when a `#faq-...` anchor is visited. Nothing is sent anywhere.
- `assets/js/graphics.js` - drives the random color picker on `graphics-guide.html`: random base color, HEX/RGB/HSL values, a five-color palette, and copyable CSS variables. Runs entirely in the browser.
- `assets/js/pc-check.js` - runs the local PC requirements checker on `pc-check.html`: compares the visitor's answers with the published RedFCU tiers and with Ollama's own Windows and GPU requirements, renders separate RedFCU and Ollama result panels, and shows text errors with focus handling. The checker itself sends, saves, and uploads nothing and makes no network request.
- `assets/js/search-index.js` - the embedded local search index used by `search.html`. It is plain JavaScript (not a fetched JSON file) so search works from `file://` as well as GitHub Pages. Regenerate or edit it when page titles, FAQ answers, or programs change.
- `assets/js/search.js` - reads the local index, matches queries in the browser, and renders results. Nothing is sent anywhere.
- `assets/js/staff.js` - fills the release version, date, package name, size, and SHA-256 checksum from `release.json`, applies the active Yapin invite link from `links.json` to every `[data-yapin-link]` anchor, builds the hidden staff panel (Left Alt + F2), and provides the editor Yapin link switch, the admin/owner Verified Creator, Verified Project, Verified Community, and Verified Bot review tools, the verification withdrawal message tool, the blacklist manager with status choices and preset reasons, and the blacklist appeal review tool. Nothing is sent anywhere.
- `assets/js/blacklist.js` - reads `assets/data/blacklist.json`, normalises each entry's status (missing or unrecognised values default to Blacklisted), and renders the public Blacklist page with search and User/Company and status filters. Each card shows the status badge and an **Appeal this listing** button that prefills the appeal form. Names, statuses, and reasons are inserted with `textContent` only, never as HTML. Nothing is sent anywhere.
- `assets/js/appeal.js` - validates the blacklist appeal form, checks for private information, builds the `redfcu.blacklist-appeal` JSON file, offers download or copy, and fills a `mailto:` draft to `appeals-programs@red-federal-code-union.com` for the visitor's own email app. It states that an appeal needs no RedFCU Discord or Yapin ticket and must be emailed only once. It never sends, saves, or uploads anything.
- `assets/data/release.json` - the current release details. Edit this one file after a release; every page reads it.
- `assets/data/links.json` - the Yapin invite links. It keeps both the new invite (`https://yapin.gg/invite/CKgjRGCWEQ`) and the old invite (`https://yapin.gg/invite/RedFCU`), and `yapin.useNewInvite` chooses which one appears on `socials.html` and every footer. Set it to `true` for the new link or `false` for the old link. Every page reads it.
- `assets/data/staff.json` - the public allowlist for the staff panel, with instructions inside the file.
- `assets/data/blacklist.json` - the public blacklist entries shown on `blacklist.html`. Each entry has `type` (`user` or `company`), `name` (public username or company name), `status` (`Blacklisted`, `Pending`, or `Blacklist Revoked`), `reason`, and `date` (`YYYY-MM-DD`). A missing or unrecognised status defaults to `Blacklisted` for backward compatibility. Only public names, statuses, and reasons belong here, never private or personal information.
- `assets/img/` - the RedFCU emblem, supplied by the owner. `red-fcu-logo.png` is the 512px master with the corners masked to transparency; the other four files are generated sizes for the header, footer, browser tab, and iOS home screen. Replace the master and regenerate the rest if the artwork changes. `redfcu-verified-creator-badge.png`, `redfcu-verified-project-badge.png`, `redfcu-verified-community-badge.png`, and `redfcu-verified-bot-badge.png` are the four 512px badge images supplied by the owner; the review tool offers them for download unchanged and never generates a badge. `PROJECT_BADGE_AVAILABLE`, `COMMUNITY_BADGE_AVAILABLE`, and `BOT_BADGE_AVAILABLE` in `staff.js` are `true` because those PNGs are present. If any file is ever removed, set its constant back to `false` so the panel shows a note instead of requesting a missing file.
- The homepage hero orbit is CSS and inline SVG decoration around the real RedFCU emblem (`assets/img/red-fcu-logo.png`), which is placed on the orbit ring as an image. All other decoration is CSS.
- Pages that use custom icons carry a hidden inline SVG sprite at the bottom of the file (symbols named `i-mental`, `i-food`, `i-home`, and so on). `emojis.html` carries its own sprite of 72 downloadable symbols named `e-…`. Custom icons are referenced with `<use href="#i-…">` and emojis with `<use href="#e-…">`. There are no emoji fonts and no icon fonts anywhere: every glyph is a drawn SVG so it renders identically on Windows, macOS, Linux, Android, and iOS.

Every page uses the same legal notice, header, navigation, and footer. Navigation labels are: Home, Getting Started, Downloads, FAQ, Troubleshooting, Community & Support, Socials, Programs, Blacklist, About, Emojis, Search, Graphics guide, Badge guidelines, Accessibility, PC requirements checker, Credits. The desktop navigation wraps onto two compact rows, and collapses into the menu button below 1120px. The mobile menu has a maximum height and scrolls when the list is taller than the viewport.

### The name and the notices

| | |
| --- | --- |
| Long name | **Red Federal Code Union** |
| Short name | **RedFCU** |
| Where they appear | Every `<title>`, meta description, Open Graph tag, the header wordmark, the footer, the About page, and the FAQ |

The wordmark renders as `Red<span class="brand-accent">FCU</span>`. `Red Federal Code Union` is spelled out in full on `about.html` and `faq.html`, where a visitor is most likely to ask what the name means, and the About page also explains why the name does not make this a financial or government body.

The long name uses words, but the site only ever renders the **short** name in the header, titles, and body copy. That is deliberate: it keeps the pages readable and makes the notice, not the name, carry the meaning.

**Identifiers deliberately left as "CodePilot".** These are real names already in the world, and renaming them in the site would break links or misstate the license:

- `RedFCU-AI.unitypackage` - the actual package file name in the current release. Releases before 4.0 used `Codepilot-AI.unitypackage`, which stays as it is in those older downloads.
- `https://github.com/TXSRP/CodePilot` (and its `/releases`, `/issues` paths) - the actual repository.
- `CodePilot-Unity.AI@proton.me` - the original contact address that appears in the reproduced RFCUFUL text in the `LICENSE` file. It is kept only so the license file stays word for word; active pages use `support@red-federal-code-union.com` for general support and licensing or permission requests.

Local storage keys use the current `redfcu-` prefix: `redfcu-theme`, `redfcu-staff`, `redfcu-release-draft`, `redfcu-links-draft`, and `redfcu-blacklist-draft`. Renaming them would silently sign staff out and reset visitor themes.

The license is not on that list. It is the **RedFCU Free Use License (RFCUFUL) 1.0.0**, reproduced in full on `licensing.html`. Only the repository URL and the package file name still carry the earlier name.

`downloads.html` carries a short note saying that the repository and the package file name still use the earlier name, so the mismatch is explained rather than hidden. `licensing.html` reproduces the license text as supplied by the rights holder; its reproduced Section 14 and its active permission contact use `support@red-federal-code-union.com`, while the repository `LICENSE` file keeps the original text and address unchanged.

The deployment path is `RedFCU.web` in the folder name. Every page links relatively, so the folder name on the web only has to match whatever the repository is called; nothing in the HTML assumes it.

### The welcome and public-resources screen

`index.html` is a pre-entry screen, not product documentation. Visitors read the resource listings and reach the **Continue to RedFCU** button at the very bottom, which opens `home.html`. Nothing else on that page links to `home.html`.

- The sections run in this order: mental health, food, housing, healthcare, financial, family safety, general help, then the safety notice. Each has an `id`, so the jump bar near the top works without JavaScript.
- Each listing is an `<article class="resource-card">`: a country tag, the service name, any phone or text numbers, the supplied description, the official link, and a badge. Badge classes are `badge-confirmed` and `badge-unverified`.
- The Philippines NCMH entry is deliberately `UNVERIFIED` and must stay that way until its contact arrangement is confirmed. Do not flip it to `CONFIRMED` just because the other entries are.
- The "last reviewed" date reads **November 18, 2026**. If a number, link, or description is re-checked, update that date. Do not silently change a supplied number, URL, or description; fix the listing and note what changed.
- Phone numbers use `tel:` links built from the displayed digits. The visible text is never shortened or reformatted.
- External listings use `target="_blank"` and `rel="noopener"`, so they open in a new tab.

### The emoji library

`emojis.html` is the download page for the custom RedFCU emoji set: 72 original two-tone line icons in eight categories (care and wellbeing, status and symbols, tech and tools, RedFCU, nature and world, everyday, communication, people and community). Every glyph uses the same 24 × 24 recipe as the site's `i-…` icons: a 1.5px `currentColor` stroke, a main shape filled at 16% opacity, and `currentColor` detail lines. It is not a logo or badge page. The RedFCU logo, wordmark, and the four verification badges are deliberately excluded, and the page says so.

- Each card is `<article class="emoji-card" data-emoji="name">`, and its artwork is `<use href="#e-name">`. The matching `<symbol id="e-name">` at the bottom of the page is the single source of truth: the card, the SVG download, and the PNG render all come from that one symbol. When adding an emoji, add the symbol, add the card, and keep the two names identical.
- `assets/js/emojis.js` serializes the symbol into a standalone SVG, replaces any `currentColor` with the brand blue `#78a1ff` so the download keeps the same two-tone line style, and rasterizes it to a 256 × 256 PNG with a transparent background. SVG and PNG files are named `redfcu-emoji-name.svg` and `redfcu-emoji-name.png`.
- The two "Download all" buttons build store-only ZIP archives in the browser, named `redfcu-emojis-svg.zip` and `redfcu-emojis-png.zip`. Each card also has a checkbox: **Select shown**, **Clear selection**, and the two **Download selected** buttons build `redfcu-emojis-selected-svg.zip` or `redfcu-emojis-selected-png.zip` with only the ticked emojis. Selection follows the search and category filters. There is no server, no library, and no network request; the ZIP writer and CRC32 are implemented in `emojis.js`.
- The page is linked from the main navigation, the footer of every standard page, and a resource block on `community.html`.
- The download permission is stated on the page: free for Discord, videos, streams, and community projects; no resale, no redistribution as a competing pack, and no use that implies RedFCU endorsement. Keep that wording consistent with the RFCUFUL and the licensing page.

### Programs

`programs.html` describes nineteen programs. Verified Creator, Verified Project, Verified Community, and Verified Bot are open for applications, each with its own form page. The other fifteen are marked **Listed soon available** or **Closed until further notice**: Protected, Copyright Assistance, Recommended, Open Source Help, Security Review, Verified Asset, Verified Repository, Verified Mod, Verified Tutorial, Community Hosting, Early Access, Community Events, Accessibility Review, Localization Help, and Community Moderation Help. The nine planned programs are not accepting applications; Community Hosting, Early Access, Community Events, Accessibility Review, Localization Help, and Community Moderation Help are closed until further notice. Closed programs are Temporary Program Applications (TPAs): they open only at certain times and days and are otherwise closed until further notice. Each closed TPA has its own indexed information page (`community-hosting.html`, `early-access.html`, `community-events.html`, `accessibility-review.html`, `localization-help.html`, and `moderation-help.html`) with a closed status banner, description, benefits, planned requirements, notice, contact note, and a link back to Programs. Those information pages are not application routes. Each closed TPA also has a dedicated `<slug>-apply.html` redirect page that immediately sends visitors to `programs.html#<slug>` using a meta refresh, an inline `location.replace`, and a no-JavaScript link. The redirect pages load no CSS or JS assets, use `noindex, follow`, and carry canonical/Open Graph/Twitter metadata for the Programs card hash. They are excluded from the sitemap and search index. Closed cards and their programs-page links point to `<slug>.html` and never to `-apply.html`; those cards must not offer a form or submission route.

The page opens with a **Which program should I apply for?** chooser (`assets/js/programs.js`) that matches one stated goal to a program and shows its status, requirement count, and link. Below it, a collapsible comparison table lists all nineteen programs with status, best fit, requirement count, and route. Only the four open programs get an application link; planned programs link to their card and closed programs link to their dedicated `<slug>.html` information page, with a clear not-accepting/closed note. Every card has a stable anchor: `#verified-creator`, `#verified-project`, `#verified-community`, `#verified-bot`, `#protected`, `#copyright-assistance`, `#recommended`, `#open-source-help`, `#security-review`, `#verified-asset`, `#verified-repository`, `#verified-mod`, `#verified-tutorial`, `#community-hosting`, `#early-access`, `#community-events`, `#accessibility-review`, `#localization-help`, and `#moderation-help`. Keep the chooser data and comparison counts in step with the cards when a program changes.

Every program card lists its **Requirements**, or **Planned requirements** with a note that they may change before the program opens. The label shows how many requirement items are in that list (for example, `Requirements (7)`). The six applicant confirmations belong to the application form's separate Confirmations section and are not listed or counted as requirements. Keep the count updated with the list. Keep requirements on open cards aligned with what the matching form actually validates. Requirements on planned or closed cards exist so people can prepare; the program is still not accepting applications.

Every program card also carries the RedFCU server setup requirement: the applicant creates and keeps a RedFCU category with a promotion channel for RedFCU (official RedFCU invite pinned) and an announcement channel that follows the official RedFCU announcement channel, which stays visible to members, lets only members with the RedFCU Staff role post, and has any message from anyone else deleted immediately; plus a RedFCU Staff role with Display role members separately from online members enabled and no Administrator or moderation permissions. Both are kept until the person leaves the program. The four open forms carry a sixth confirmation for this setup, and the staff reader in `assets/js/staff.js` requires `serverSetup: true` in the application file. Each closed TPA information page mirrors its Programs card, including the planned requirements and the server setup item. Every TPA information page also ends with a contact note: program questions go to a RedFCU support server (primary or secondary) listed on `socials.html`, or optionally to `appeals-programs@red-federal-code-union.com`; emailing is not required, and emailing after making a Discord or Yapin ticket, or emailing more than once, will be denied. That note is not an application route.

When a program opens:

1. Change its status pill and the page-level note.
2. Replace the "not open yet" notice with the real process.
3. Update its requirements from planned wording to the real process, and keep the card's own **Notice**. Those sentences limit what the program claims.
4. Keep the "What these programs are not" block. It mirrors the site-wide banner and the `about.html#name` full notice, and all three should agree.

### FAQ search, site search, and reporting guidance

- `faq.html` keeps all 28 questions in five topic groups (`data-faq-group="start"`, `upcoming`, `models`, `license`, `site`). `assets/js/faq.js` adds the search box, topic chips, result status, and empty state. Every question is a `<details class="faq-item">` with its own `id` (for example `faq-is-redfcu-free` and `faq-which-models`); the script appends a visible direct link to each answer and opens the matching question when a `#faq-...` URL is opened. Do not reuse a topic heading's `id` on a question. The FAQ search always runs in the browser against the page's own text. The `upcoming` group answers questions about the AI antivirus and VS Code Assistant without announcing downloads, release dates, requirements, features, pricing, or license terms that the project has not published.
- `search.html` uses `assets/js/search-index.js` and `assets/js/search.js`. The index is a plain JavaScript array covering all public pages plus individual entries for each FAQ question and each program card, so results can deep-link straight to a question or card. Because it is a script rather than a fetched JSON file, search works from `file://`. Regenerate the index (or edit it by hand) when page titles, descriptions, FAQ answers, or programs change.
- `blacklist.html` includes a **How to report** section (`#how-to-report`) with three cards: what to send staff, what never to send, and what happens with a report, plus where to send a report. Keep it consistent with the legal notice and the blacklist scope list. The section never asks for physical addresses, phone numbers, IP addresses, SSNs, driver's license/state ID numbers, last names, or middle names.
- `graphics-guide.html` teaches how to make thumbnails, PFPs, and icons with free apps, includes a random color picker (`assets/js/graphics.js`), lists AI image maker websites with warnings about their terms, private uploads, and badge forgery, and keeps the badge rules linked to `verification.html`. External app and AI-site links open in a new tab with `rel="noopener"`; RedFCU does not control or endorse those services.
- `verification.html` is the badge and verification guidelines page; `accessibility.html` is the accessibility statement. Both are linked from the main navigation and the footer, and `verification.html` is also linked from the Programs chooser and Graphics guide.

---

## 3. Preview the website locally

You do not need to install anything.

1. Open the `RedFCU.web` folder in File Explorer.
2. Double-click `index.html`. It opens in your default browser.
3. Use the navigation to move between pages. The theme toggle, mobile menu, and footer year should work normally from disk.

Notes:

- The theme toggle starts from your operating system's light/dark setting. Your manual choice is remembered in the browser.
- Narrow the browser window (or use the browser's responsive view) to check the mobile navigation.
- **`404.html` previews from disk like any other page.** Every link on it is relative, so it renders when opened straight from the folder. A small script in its `<head>` supplies the site root only when GitHub Pages answers for a missing address deeper than one folder (for example `…/RedFCU.web/old/page`), where relative links would otherwise resolve inside the missing path.
- **The release numbers and Yapin link still work from disk, but the staff list does not load.** Browsers block `fetch` for files opened with `file://`, so `release.json`, `links.json`, and `staff.json` cannot be read. The pages then keep the fallback numbers written into the HTML, which match `release.json` at the time of writing, and the new Yapin invite written into the HTML. The staff panel offers **Load staff.json from disk** and **Load links.json from disk** for exactly this case. The Blacklist page cannot read `blacklist.json` from disk either and shows an explanation instead of the list; the staff panel's blacklist tool offers **Load blacklist.json from disk** for that case. Everything works normally when the site is served over HTTP, as GitHub Pages does.

---

## 4. Create the GitHub repository manually

1. Sign in at [github.com](https://github.com).
2. Select **+** (top right) → **New repository**.
3. Enter a repository name. The site was built and tested for the name **`RedFCU.web`** - see section 8 if you choose a different name.
4. Choose **Public**.
5. Do **not** add a README, `.gitignore`, or license at this step, so the upload does not conflict with the files here.
6. Select **Create repository**.

## 5. Upload the files through the GitHub website

1. On the new repository page, select **Add file** → **Upload files**.
2. Open the `RedFCU.web` folder on your computer.
3. Select everything **inside** the folder (all HTML files, `README.md`, and the `assets` folder), then drag it into the GitHub upload area.
   - `index.html` must end up at the **top level** of the repository, not inside a subfolder.
4. Wait for all files to appear in the upload list. The `assets/css` and `assets/js` folders must keep their structure.
5. Enter a short commit message, such as `Add RedFCU website`.
6. Select **Commit changes**.

To confirm the upload worked, the repository file list should show `index.html`, the other HTML pages, `README.md`, and an `assets` folder at the top level.

Two of those pages are new in this version: `home.html` (the project homepage that the welcome screen leads to) and `programs.html`. If either one is missing, the navigation and the **Continue to RedFCU** button will lead to a 404. `creator-apply.html`, `project-apply.html`, `community-apply.html`, and `bot-apply.html` are also reached from Programs; if any is missing, those links will lead to a 404. `community-hosting.html`, `early-access.html`, `community-events.html`, `accessibility-review.html`, `localization-help.html`, and `moderation-help.html` are the indexed closed TPA information pages linked from the closed Programs cards and comparison table. Their matching `-apply.html` pages immediately redirect visitors to `programs.html#<slug>`; if any of those files is missing, the closed application route would 404 instead of returning to Programs. The TPA information pages also link to `socials.html` for program questions.

## 6. Enable GitHub Pages

1. In the repository, open **Settings**.
2. In the left sidebar, select **Pages**.
3. Under **Build and deployment**, set **Source** to **Deploy from a branch**.
4. Set **Branch** to **main** and the folder to **/ (root)**.
5. Select **Save**.
6. GitHub shows the site address after it builds, usually within a few minutes. For a repository named `RedFCU.web`, it will look like:

   `https://YOUR-USERNAME.github.io/RedFCU.web/`

7. Open that address and click through every page. Test the mobile menu and the theme toggle.
8. The address opens the welcome screen (`index.html`). Scroll to the very bottom and use **Continue to RedFCU** to reach `home.html`. That button and the footer's **Public resources** link are the only doors between the two halves of the site, so check both directions.

This step is intentionally left to you. The site has not been published, and no repository or Pages setting has been created on your behalf.

## 7. Update the website later

1. Open the repository on GitHub.
2. Navigate to the file you want to change.
3. Select the pencil icon (**Edit this file**), make the change, and commit it.
4. To replace files or add new ones, use **Add file** → **Upload files** with the revised files. Keep the same paths and folder names.
5. GitHub Pages republishes automatically after a commit. A change can take a minute or two to appear; a normal browser refresh is usually enough.

If a page looks wrong after an update, check that `assets/css/styles.css` and `assets/js/` are still at the same paths and that HTML files are still at the repository root.

HTML files link to `assets/css/styles.css` and `assets/js/*.js` with a `?v=YYYYMMDD` query string (append a letter, such as `20261218a`, for a later change on the same day). Bump that value in every page when the stylesheet or a script changes, so browsers fetch the new file instead of reusing a cached copy. GitHub Pages also caches HTML for about ten minutes; a hard refresh (`Ctrl+F5`) picks up the new page immediately.

---

## 8. If you rename the repository

Every page, including `404.html`, uses relative links, so the site works under any repository name and from disk. `404.html` carries one small script that works out the project folder from the address GitHub Pages used, so a missing page deep in the site still finds the stylesheet.

If the repository is **not** named `RedFCU.web`, nothing needs editing - the address supplies the name.

Two cases still need a look:

- **Hosted at a domain root** (a custom domain, or a `<username>.github.io` repository with no project folder): `404.html` would guess the wrong root for a missing address deeper than one folder. Its links are relative, so the usual root-level miss is still fine.
- **A different site layout** (pages moved into folders): keep the pages and `assets/` at the repository root, or adjust the links in `404.html` accordingly.

---

## 9. Release links and what to edit after a new version

These are the destinations the site uses. They are all real, public pages, verified when this README was written.

| What | Address | Used on |
| --- | --- | --- |
| Latest release (primary download button) | `https://github.com/TXSRP/CodePilot/releases/latest` | `downloads.html`, `getting-started.html`, `faq.html`, `troubleshooting.html` |
| All releases | `https://github.com/TXSRP/CodePilot/releases` | `downloads.html`, `getting-started.html`, `community.html` |
| Repository | `https://github.com/TXSRP/CodePilot` | several pages and the footer |
| Issue tracker | `https://github.com/TXSRP/CodePilot/issues` | `community.html`, `licensing.html`, `faq.html`, `troubleshooting.html` |
| Computer specs | `https://github.com/TXSRP/CodePilot/blob/main/Computer%20Specs.md` | `downloads.html`, `faq.html`, `troubleshooting.html` |
| README | `https://github.com/TXSRP/CodePilot#readme` | `getting-started.html` |
| Discord (main support server) | `https://discord.gg/Hj7wKR7rqj` | `getting-started.html`, `community.html`, `faq.html`, `troubleshooting.html`, `socials.html`, and the footer |
| Yapin (second support server) | `https://yapin.gg/invite/CKgjRGCWEQ` (active) | `socials.html` and the footer |
| YouTube | `https://www.youtube.com/@Red-Federal-Code-Union` | `socials.html` and the footer |
| X | `https://x.com/Red_FCU` | `socials.html` and the footer |
| GitHub (RedFCU organization) | `https://github.com/TXSRP/Red-Federal-Code-Union` | `socials.html` and the footer |
| General support and licensing | `support@red-federal-code-union.com` | `socials.html`, `community.html`, `privacy.html`, `licensing.html` |
| Support and applications | `support-applications@red-federal-code-union.com` | `socials.html`, `community.html`, `privacy.html` |
| Programs and appeals | `appeals-programs@red-federal-code-union.com` | `socials.html`, `community.html`, `privacy.html`, `blacklist.html`, and the TPA information pages |
| Human resources | `human-resources@red-federal-code-union.com` | `socials.html`, `community.html`, `privacy.html` |

The four company email addresses use `mailto:` links without `target="_blank"` because they open the visitor's own email app. Routing: `support@` is for general support and licensing or permission requests. `support-applications@` is for support and applications, including future voluntary roles, which are not paid jobs. `appeals-programs@` is for programs and appeals, including Blacklist appeals; for programs, the primary route is one of the RedFCU support servers (primary or secondary) listed on `socials.html`, and emailing programs is optional, not required; emailing after making a Discord or Yapin ticket, or emailing more than once, will be denied. Blacklist appeals need no RedFCU Discord or Yapin account or ticket and must be sent only once by email. `human-resources@` is for human resources.

There is no longer an affiliation link. `codepilot.com` is not referenced anywhere on the site, because the project is no longer presented as a near-namesake of that company: it has its own name, and the notice warns against confusion with any similarly named organisation instead.

The Yapin invite is controlled by `assets/data/links.json`. It stores both invites: `newInvite` is `https://yapin.gg/invite/CKgjRGCWEQ` and `oldInvite` is `https://yapin.gg/invite/RedFCU`. When `useNewInvite` is `true`, every Yapin link on the site uses the new invite. When it is `false`, every Yapin link switches back to the old invite from the same file without either address being deleted. Staff editors can preview either choice in the panel and download `links.json` to publish it.

The download buttons point at `releases/latest` rather than at a file, so they keep working after every new release. That is deliberate: do not replace them with a link to a single `.unitypackage` unless you want that version pinned forever.

### After publishing a new release

Edit one file: `assets/data/release.json`.

```json
{
  "version": "4.6.0",
  "released": "2027-01-15",
  "package": "RedFCU-AI.unitypackage",
  "sizeKB": 392,
  "sha256": "0123456789abcdef0123456789abcdef0123456789abcdef0123456789abcdef"
}
```

- `version` has no leading `v`. Pages add one where the text needs it.
- `released` is always `YYYY-MM-DD`, and is displayed as `15 January 2027`.
- `sizeKB` is a plain number. The site writes the `KB` itself.
- `sha256` is the 64-character hexadecimal SHA-256 checksum of the current package file. It appears on `downloads.html` and in the staff panel editor.
- `_help` is a note to whoever opens the file. It is ignored by the site.

`downloads.html` also carries a static release history table with older GitHub releases, their package names, sizes, checksums, and release page links. It is plain HTML so it stays readable without JavaScript; update it by hand when a new release is published. Use the package's real checksum, not a placeholder.

The version appears on five pages: `downloads.html`, `getting-started.html`, `home.html`, `faq.html`, and `troubleshooting.html`. All of them read the same file, so they cannot fall out of step. The download links in the table above do not change between releases, because they point at `releases/latest`.

The staff panel in section 10 writes this file for you: press Left Alt + F2, change the fields, and select **Download release.json**.

The numbers still hard-coded in the HTML are fallbacks, used only if `release.json` cannot be loaded (JavaScript disabled, or the page opened from disk). They are not read when the file is available, so they do not need updating on every release. Refresh them occasionally so a visitor without JavaScript does not see something ancient.

If the release changes the package file name, update `package` in the same file. If the requirements or supported model list change, update the "What RedFCU needs" card to match `Computer Specs.md`.

If the Discord invite ever expires, regenerate it in Discord and replace the address in both pages above. A dead invite is worse than no invite, so check it occasionally.

### Ollama

The Ollama installer link (`https://ollama.com/download/OllamaSetup.exe`) and the Ollama site links are genuine Ollama destinations and are clearly labelled as third-party. Leave them attributed to Ollama and do not present them as RedFCU downloads.

---

## 10. Release data and the staff panel

### One data file

`assets/data/release.json` drives every release number on the site. Each value is marked in the HTML with a `data-release` attribute, and `staff.js` fills it in:

| Attribute | Example | Where it appears |
| --- | --- | --- |
| `version` | `4.5.0` | hero note and notice heading on the homepage |
| `v-version` | `v4.5.0` | Downloads, Getting Started, FAQ, Troubleshooting |
| `date` | `6 December 2026` | Downloads, FAQ |
| `package` | `RedFCU-AI.unitypackage` | Downloads, Getting Started, FAQ, Troubleshooting |
| `size` | `385 KB` | Downloads, FAQ, Troubleshooting |
| `sha256` | `ed3e8d31...edbbb9` | Downloads |

The text between the tags is the fallback used when JavaScript is off. Keep it roughly current, but do not hand-edit it on every release.

### Yapin invite link

`assets/data/links.json` holds both Yapin invites and the boolean that chooses between them:

```json
{
  "yapin": {
    "newInvite": "https://yapin.gg/invite/CKgjRGCWEQ",
    "oldInvite": "https://yapin.gg/invite/RedFCU",
    "useNewInvite": true
  }
}
```

- `useNewInvite: true` shows the new invite everywhere. `useNewInvite: false` shows the old invite everywhere.
- Both URLs stay in the file so the old link can be turned back on later, or the new one brought back, without editing the HTML.
- Every Yapin anchor carries `data-yapin-link`, and `staff.js` applies the active URL from this file. The `href` written into the HTML is the fallback for JavaScript being off or the page being opened from disk.
- Editor rank and above can open the panel, choose `true` or `false`, preview the change on the page, and select **Download links.json** to replace the file in the repository.

### The staff panel

Press **Left Alt + F2** on any page. The panel is built by `staff.js`, so pages need no extra markup, and it stays out of the way until someone uses the key combination.

1. Type a Discord username, or a Discord or Yapin user ID, from `assets/data/staff.json`.
2. If that account has a `codeHash`, the panel asks for its staff code.
3. Change the version, date, package name, size, and SHA-256 checksum. **Preview on this page** applies them immediately and remembers them in that browser.
4. **Download release.json** produces the exact file to replace `assets/data/release.json` in the repository. Commit it, and GitHub Pages publishes the change for everyone.
5. Open **Yapin invite link** and choose `true` for the new invite or `false` for the old invite. The change previews immediately on the page. **Download links.json** produces the exact file to replace `assets/data/links.json`, then commit it.
6. **Sign out**, or wait twelve hours, and the browser shows the published values again.

While a preview is active, a "Staff preview" button sits in the bottom-left corner, and every version number on the page is dotted-underlined and clicks back to the panel.

The key combination is matched on the left Alt key specifically: right Alt (AltGr) is ignored. Browsers do not report which Alt was held on the `F2` event itself, so the script remembers the last Alt keydown.

### What it is not

Be clear about this with anyone who asks:

- **It is not Discord sign-in.** There is no OAuth, no client ID, and no request to Discord. The site has no backend, and adding one would break the static-file constraint.
- **It is not authentication.** `staff.json` is public. Anyone can read which names are allowed, and a name-only account can be used by anyone who types it. Do not put anything private behind the panel; there is nothing private to put there.
- **It is not publishing.** Edits live in one browser's local storage. Visitors see a change only after `release.json` or `links.json` is committed.
- **The optional staff code is a speed bump, not a password.** Codes are stored as PBKDF2-SHA256 values with 600,000 iterations and a per-account salt, so the public file cannot be used to read a code back and an offline guess is deliberately expensive. It is still a browser-only check with no backend, so treat it as a lock on a cupboard, not on a vault.

If real sign-in is ever required, it needs a backend or a GitHub token flow, and the Privacy page and the "no accounts" wording would have to change with it.

### Adding a staff account

Hiring is restricted to the account whose `role` is `owner`, and it asks for that account's staff code again each time.

1. Press Left Alt + F2 and sign in with the owner account. Any other role is refused when hiring.
2. Open **New staff account**. Enter the new person's Discord username, display name, user ID (Discord or Yapin), and role. Optionally add the first or public name and pronouns for the introduction. Leave the name blank to use the username. Never ask for a last or middle name.
3. Press **Hire staff account**, then re-enter the owner username and owner staff code. A different account or a wrong code is refused.
4. Copy the **staff code** and give it to the new person privately. It is shown once and never stored; only its hash goes into the file.
5. Copy the **introduction** and send it to the person. It is generated in the browser from the username or chosen name and optional pronouns; it does not include rank, age, favorites, or any of the personal information the notice lists.
6. Copy the **account entry** JSON.
7. Open `assets/data/staff.json`, paste the entry inside `accounts` after the last account, and add a comma after the previous account's closing brace.
8. Upload the file to `assets/data/staff.json` and commit.

Set `"enabled": false` to suspend an account without deleting it.

The hiring result also includes the introduction. It is plain text with Discord subtext lines (`-#`) and is generated from the username or the optional first/public name plus optional pronouns. Rank, age, and favorites are always `Not Disclosed`, and DMs are `Open for business requests only`. It is never stored in `staff.json`; copy it and send it to the person. If the template changes, edit `buildIntroduction()` in `staff.js`.

The generated code is six random words plus four digits, for example `sample-words-only-not-a-code-0000`. Six words are used instead of four because the word list and the format are both public: at four words an attacker with the file could try the whole space in seconds, while six words plus the 600,000-iteration derivation makes the same search last for years.

Ranks, weakest first. Each one adds exactly one power:

| Rank | Preview release and Yapin link | Review applications | Withdraw verifications | Manage blacklist | Replace own code | Replace other codes | Hire |
| --- | --- | --- | --- | --- | --- | --- | --- |
| `viewer` | no - read only | no | no | no | no | no | no |
| `editor` | yes | no | no | no | no | no | no |
| `maintainer` | yes | no | no | no | yes | no | no |
| `admin` | yes | yes | yes | yes | yes | yes, except the owner's | no |
| `owner` | yes | yes | yes | yes | yes | yes | yes |

An unknown or missing `role` is treated as `viewer`, so a typo never grants more than intended. Keep exactly one owner.

The panel enforces the rank when someone signs in: a `viewer` sees the release numbers with every field disabled and no Yapin link switch, an `editor` gets no **Replace a staff code** section, the **Blacklisted users and companies** section only appears for admin and owner, and the **New staff account** section only appears for the owner. The check runs in the browser against the public file, so it is a speed bump for casual use, not real access control. Someone who copies the site and edits their own copy can change the file; they still cannot change yours.

**Before publishing the site, check the account list.** A name-only account (an empty `codeHash`) can be used by anyone who reads the file. The current list holds the owner account with a PBKDF2 code.

### Reviewing a Verified Creator, Verified Project, Verified Community, or Verified Bot application

The public forms are `creator-apply.html` (script `assets/js/apply.js`), `project-apply.html` (script `assets/js/project-apply.js`), `community-apply.html` (script `assets/js/community-apply.js`), and `bot-apply.html` (script `assets/js/bot-apply.js`). None of them sends anything. On submit each validates the answers and downloads a JSON file named after the project, community, or bot.

A Verified Creator file looks like this:

```json
{
  "type": "redfcu.verified-creator.application",
  "version": 1,
  "created": "2026-11-21T12:00:00.000Z",
  "note": "Unsigned self-reported application. ...",
  "application": {
    "name": "Creator or studio",
    "discord": "username",
    "discordId": "000000000000000000",
    "projectName": "Project",
    "projectUrl": "https://example.com/project",
    "role": "owner",
    "platforms": ["github", "discord"],
    "evidence": "https://... - official project page",
    "notes": ""
  },
  "confirmations": {
    "accurate": true,
    "authority": true,
    "notLegal": true,
    "notPlatform": true,
    "mayDecline": true,
    "serverSetup": true
  }
}
```

In all four schemas, `discordId` is optional and accepts either a numeric Discord ID or a Yapin ID, which is a UUID such as `8a2c94c1-de91-4e73-a425-dfd178c390dc`. Every URL must be an `https://` address with a dot in the host name; plain `http://` is rejected. The Verified Project schema also accepts an optional `creatorId`, which must be an existing Verified Creator ID in the form `RFCU-VC-YYYY-XXXXXX`. The `serverSetup` confirmation records the applicant's agreement to create and keep the RedFCU category and RedFCU Staff role requirement described on `programs.html`.

A Verified Project file looks like this:

```json
{
  "type": "redfcu.verified-project.application",
  "version": 1,
  "created": "2026-12-16T12:00:00.000Z",
  "note": "Unsigned self-reported application. ...",
  "application": {
    "name": "Creator or studio",
    "discord": "username",
    "discordId": "000000000000000000",
    "projectName": "Project",
    "projectUrl": "https://example.com/project",
    "role": "owner",
    "creatorId": "RFCU-VC-2026-ABC234",
    "platforms": ["github", "discord"],
    "evidence": "https://... - official project page",
    "notes": ""
  },
  "confirmations": {
    "accurate": true,
    "authority": true,
    "notLegal": true,
    "notPlatform": true,
    "mayDecline": true,
    "serverSetup": true
  }
}
```

A Verified Community file looks like this:

```json
{
  "type": "redfcu.verified-community.application",
  "version": 1,
  "created": "2026-11-25T12:00:00.000Z",
  "note": "Unsigned self-reported application. ...",
  "application": {
    "name": "Applicant",
    "discord": "username",
    "discordId": "000000000000000000",
    "communityName": "Community",
    "communityUrl": "https://example.com/community",
    "platform": "discord",
    "role": "owner",
    "memberCount": "1200",
    "evidence": "https://... - public owner listing",
    "notes": ""
  },
  "confirmations": {
    "accurate": true,
    "authority": true,
    "notLegal": true,
    "notPlatform": true,
    "mayDecline": true,
    "serverSetup": true
  }
}
```

A Verified Bot file looks like this:

```json
{
  "type": "redfcu.verified-bot.application",
  "version": 1,
  "created": "2026-12-20T12:00:00.000Z",
  "note": "Unsigned self-reported application. ...",
  "application": {
    "name": "Applicant or developer name",
    "discord": "username",
    "discordId": "000000000000000000",
    "botName": "Bot",
    "botUrl": "https://example.com/bot",
    "role": "owner",
    "platform": "discord",
    "purpose": "What the bot does and which services it contacts.",
    "evidence": "https://... - official bot page",
    "notes": ""
  },
  "confirmations": {
    "accurate": true,
    "authority": true,
    "notLegal": true,
    "notPlatform": true,
    "mayDecline": true,
    "serverSetup": true
  }
}
```

The applicant sends that file to staff. An `admin` or `owner` signs in, presses **Left Alt + F2**, opens **Review a creator, community, project, or bot application**, and chooses the file. The reviewer:

1. Checks the applicant and project, community, or bot details, opens the URL and evidence links, and reads the confirmations.
2. Ticks all five review checklist boxes.
3. Chooses **Decline application** or **Accept application**.

On decline, the tool closes the review, builds a message (with an optional reason), and reminds staff to message the applicant. No badge is produced.

On accept, the tool creates a verification ID and a message to send, and offers the official badge image for download. Creator IDs use `RFCU-VC-YYYY-XXXXXX` and `assets/img/redfcu-verified-creator-badge.png`; project IDs use `RFCU-VP-YYYY-XXXXXX` and `assets/img/redfcu-verified-project-badge.png`; community IDs use `RFCU-VCM-YYYY-XXXXXX` and `assets/img/redfcu-verified-community-badge.png`; bot IDs use `RFCU-VB-YYYY-XXXXXX` and `assets/img/redfcu-verified-bot-badge.png`. The badge preview is itself a download link, and **Download badge PNG** saves the file with the verification ID in its name. In Chrome and Edge the click opens a save dialog and writes the PNG directly; other browsers use their normal download. A browser that cannot download an image will open it instead, so the panel also says to right-click or long-press and choose **Save image as…**. The tool does not generate or alter badges; every badge image is supplied by RedFCU. Staff send the message and the badge file to the applicant themselves. Nothing is sent or published automatically, and the site stores no application.

`PROJECT_BADGE_AVAILABLE`, `COMMUNITY_BADGE_AVAILABLE`, and `BOT_BADGE_AVAILABLE` in `staff.js` are all `true` because the owner supplied all four badge PNGs. If any file is ever removed, set its constant to `false`: accepting that program then hides the badge preview and download link, shows a note naming the missing file, and the accept message says the badge will be sent separately once the artwork is available.

The reader is deliberately strict: 256 KB maximum, exact `type`, `version: 1`, required strings and length limits, an `https` URL with a dot in the host name, known roles and platforms, a Discord or Yapin user ID when one is supplied, a Verified Creator ID in the right form when one is supplied, all six confirmations set to `true`, and no application text inserted as HTML. A malformed or edited file is refused rather than displayed; a file downloaded before the `serverSetup` confirmation was added is refused too, so ask the applicant to download a fresh file. The file is unsigned and self-reported, so confirming the sender and checking the evidence is the reviewer's job; the file itself proves nothing.

### Withdrawing a verification

A badge image that has already been sent cannot be deleted or recalled. The staff panel therefore includes **Withdraw a verification** for `admin` and `owner`. Enter the verification ID, choose the program (Verified Creator, Verified Project, Verified Community, or Verified Bot), add the recipient name and the project, community, or bot name, and optionally a reason. The tool generates a message saying that the ID is no longer valid, that the badge must be taken down, and that RedFCU cannot remove copies already held. Copy and send it yourself; the site stores no revocation list, so keep a private record of every withdrawal.

The tool accepts IDs in the form `RFCU-VC-YYYY-XXXXXX`, `RFCU-VP-YYYY-XXXXXX`, `RFCU-VCM-YYYY-XXXXXX`, or `RFCU-VB-YYYY-XXXXXX`. It cannot confirm that an ID was ever issued, because the site has no database, and it does not check that the ID prefix matches the program selected. Withdrawal is a permission change and a record-keeping action, not a technical deletion.

### Managing the blacklist

`blacklist.html` reads `assets/data/blacklist.json` and shows the public list. If the list is empty the page shows a clear empty state; the published file currently contains the real `novalabs` company listing with `"status": "Blacklisted"`. Each entry is one object:

```json
{
  "type": "user",
  "name": "public-username",
  "status": "Blacklisted",
  "reason": "Short factual reason shown on the public page.",
  "date": "2026-12-17"
}
```

`type` is `user` or `company`; `name` is the public username or company name (up to 80 characters); `status` is `Blacklisted`, `Pending`, or `Blacklist Revoked`; `reason` is up to 1000 characters; `date` is `YYYY-MM-DD`. A missing or unrecognised `status` defaults to `Blacklisted` so older files keep working, and `blacklist.js` also accepts lower-case aliases when reading. Only public names, statuses, and reasons belong in the file. Never add legal names, addresses, phone numbers, IP addresses, identification numbers, or other private or personal information.

The three statuses mean:

- **Blacklisted** - the restriction is in effect.
- **Pending** - the listing is under staff review, and the restriction remains in effect until the status is changed.
- **Blacklist Revoked** - the listing is kept on the public page with revoked status, and the restriction is lifted.

A Blacklisted or Pending listing restricts the listed user or company from every program RedFCU operates, including all current, planned, and future programs on `programs.html`, and from RedFCU-owned Discord, Yapin, and other support servers only. A Blacklist Revoked listing stays public for transparency but no longer restricts the person or company. A listing is an administrative decision, not a legal finding, and it does not by itself withdraw a verification badge.

Admins and owners manage the list in the staff panel under **Blacklisted users and companies**:

1. Sign in as an admin or owner and open the section. Over HTTP the panel loads the published `blacklist.json` automatically. From disk, use **Load blacklist.json from disk** first; adding entries stays disabled until the published list is loaded so existing entries are not overwritten.
2. Choose User or Company (the name label and placeholder switch with the type), choose a status (**Blacklisted**, **Pending**, or **Blacklist Revoked**), pick the date listed, and enter the public name. Pick a preset reason under **Preset reason** or write your own; choosing a preset fills the reason field with editable, public-safe wording. Live counters show the 80-character name and 1000-character reason limits. Duplicate type and name pairs are refused.
3. Press **Add to list**. The working list tags each entry with its type and status, marks new entries, and shows whether the draft matches the published file or has unpublished changes. A status-only edit counts as an unpublished change because status is part of the comparison signature. **Reset to published list** stays disabled until there are unpublished changes. Unpublished changes are kept in this browser (`redfcu-blacklist-draft`) until downloaded or signed out.
4. Press **Download blacklist.json** and replace `assets/data/blacklist.json` in the repository with the downloaded file, then commit it. **Copy JSON** copies the same entries without the `_help` text. The downloaded file always writes the canonical status strings `"Blacklisted"`, `"Pending"`, or `"Blacklist Revoked"`.
5. To change an existing entry's status, reason, or date, remove the existing entry and add it again with the new values; the panel does not edit entries in place. Remove an entry with the **Remove** button beside it, or use **Reset to published list** to discard every unpublished change.
6. The public page shows the updated list, including each entry's status badge, after GitHub Pages republishes.

### Appealing a listing

Blacklist appeals must not require a RedFCU Discord or Yapin account, and people on the list should not open a Discord or Yapin ticket about the listing. Instead, `blacklist.html#appeal` contains a local appeal form. It validates the answers in the browser and builds an appeal JSON file. It does not send, save, or upload anything. The listed person then emails that file once to `appeals-programs@red-federal-code-union.com` from their own email app with the file attached. The result panel offers **Open email draft**, which opens a `mailto:` draft in the visitor's email app with the subject and message filled in; nothing is sent until the visitor attaches the file and presses send. **Copy JSON instead** helps when an attachment is not possible. The page and the draft state that sending more than one appeal email, or emailing after opening a Discord or Yapin ticket, will be denied.

Each listing card also has an **Appeal this listing** button that fills the listing type and public name into the form and moves focus to the reason field. The form contains:

- **Listing type** - `user` or `company` (required).
- **Listed public name** - the public username or company name exactly as listed (required, up to 80 characters).
- **Current public name** - optional, up to 80 characters.
- **Reply email** - optional, up to 254 characters, basic email format. Staff normally reply to the email the appeal was sent from.
- **Appeal reason** - required, at least 20 and at most 3000 characters. The form rejects text that looks like a Social Security number, an IP address, or a phone or identification number.
- **Public evidence links** - optional, one `https://` URL per line, up to 10 links, each up to 300 characters.
- **Four confirmations** - all required: the information is accurate, no private information was included, the person understands an appeal does not guarantee removal, and the person understands the page sends nothing, they must email the file once themselves, they have not opened and will not open a Discord or Yapin ticket about the listing, and they will send only one appeal email.

The downloaded file is named `redfcu-blacklist-appeal-<slug>-<YYYYMMDD>.json` and has this shape:

```json
{
  "type": "redfcu.blacklist-appeal",
  "version": 1,
  "created": "2026-12-20T12:00:00.000Z",
  "note": "Unsigned self-reported blacklist appeal. RedFCU staff must confirm the sender and check the public evidence before changing a listing.",
  "appeal": {
    "listingType": "company",
    "listedName": "example-company",
    "currentName": "",
    "replyEmail": "",
    "reason": "The listing is based on outdated information. The public page now shows the corrected details.",
    "evidence": ["https://example.com/public-page"]
  },
  "confirmations": {
    "accurate": true,
    "publicInfo": true,
    "mayDecline": true,
    "sendByEmail": true
  }
}
```

Staff must never ask for or accept physical addresses, phone numbers, IP addresses, Social Security numbers, government or driver's license/state ID numbers, last names, middle names, passwords, private messages, or other people's private information in an appeal. The form and confirmation wording say so, and staff should stop reviewing an appeal that includes such details and reply asking for a fresh file without them. Appeals are handled by email only: do not ask the person to join RedFCU's Discord or Yapin servers or open a ticket, and treat an appeal emailed after a Discord or Yapin ticket, or more than one appeal email, as denied.

An `admin` or `owner` reviews an appeal in the staff panel under **Review a blacklist appeal**:

1. Choose the `.json` appeal file the person emailed. It is read in the browser only, up to 256 KB, and is never uploaded.
2. The reader is strict: exact `type`, `version: 1`, a valid `created` date, known listing type, required and length-limited fields, valid optional reply email, `https` evidence links with a dot in the host name, and all four confirmations set to `true`. A malformed or edited file is refused. The file is unsigned and self-reported, so confirm who sent the email and open the evidence links yourself.
3. The tool matches the appeal's listing type and lowercased public name against the working blacklist and shows the entry's current status (`Blacklisted`, `Pending`, or `Blacklist Revoked`) and date. If a match is found, it offers **Remove listing from working list**. That removes the entry from the browser's working copy only and refreshes the blacklist status; staff still have to download `blacklist.json` from **Blacklisted users and companies** and publish it. The public list changes only after GitHub Pages republishes. To keep a listing public with a different status, use the remove-and-re-add procedure in **Blacklisted users and companies**: review the appeal, decide whether the listing stays `Blacklisted`, becomes `Pending` while under review, or becomes `Blacklist Revoked` to lift the restriction while keeping the listing visible, then download and publish the updated file.
4. Reply to the appeal by email once yourself. An appeal does not guarantee removal, and nothing is sent or published automatically. The tool stores no appeal; closing it or signing out clears the loaded file from the panel.

### How a code is stored

An account's `codeHash` now holds one self-describing string:

```
pbkdf2-sha256$600000$<salt base64>$<key base64>
```

The browser derives the key with PBKDF2-HMAC-SHA256 over the typed code, the stored random salt, and the stored iteration count, then compares. The salt is public on purpose; its job is to stop precomputed tables and to stop two people with the same code from sharing a value. The iteration count is what makes each guess expensive.

A bare 64-character hex value from an older `staff.json` is still accepted: it is checked with a single SHA-256 and the panel asks for that code to be replaced. That fallback exists so an upgrade never locks anyone out. It only affects accounts that have not been rotated yet.

### Setting a staff code

- **New account:** hiring generates the code and the `codeHash` together, and prints the finished entry.
- **Existing account:** sign in, open **Derive a codeHash from a code**, type the new code, and press **Derive codeHash**. Paste the whole result (it is longer than 64 characters) into that account's `codeHash` field, in quotes, then commit the file.

A long, unique code is the only kind worth using, because the value is public and can be attacked offline. Six words plus digits is the floor, not the target.

### Forgetting or leaking a code

A stored `codeHash` cannot be turned back into a code. PBKDF2 runs one way, so no master password, decoder, or recovery key can reverse it - a tool that claims to is guessing one candidate at a time, which is exactly what an attacker would do, only slower.

So a code is **replaced**, never recovered:

1. Sign in with any working account.
2. Open **Replace a staff code**, enter the username or user ID, and press **Generate new code**.
3. Your own account always works from maintainer up. Replacing someone else's code needs admin or owner, and only the owner can replace the owner's own code.
4. Give the person the new code privately, paste the new `codeHash` (or the whole entry) over that account's block, and commit `staff.json`.

The old code stops working as soon as the new hash is published. Whoever can upload `staff.json` is the real authority here, so the replacement step has to pass through them anyway; that is why there is no self-service "unlock" shortcut.

**Do not use a birthday, a word, or anything guessable as a staff code or as a shared "master key".** The repository is public, an eight-digit date is attacked in milliseconds, and a shared secret becomes public the moment one team member leaves.

---

## 11. Still open

1. **Unity Asset Store listing** - the download page says a listing is in preparation, with no link. When the store page exists, add it to `downloads.html` (and the homepage notice if you want it there) and remove the "in preparation" sentence.
2. **Creator attribution** - the site names no individual. It credits "the project team". Adjust only if you want a public name or handle on the About page.
3. **Screenshots** - the site uses no product screenshots, so it cannot show an interface that is out of date. The repository has screenshots; if you want them here, save the images into `assets/` and add them with real captions. Do not hotlink GitHub.
4. **Repository name and production URL** - done for `https://www.red-federal-code-union.com/` on 2026-12-19. Every page has a canonical link, Open Graph and Twitter metadata, and a local 1200 × 630 preview image at `assets/img/og-card.png`; `sitemap.xml` and `robots.txt` list the site and its pages. If the repository or production URL ever changes, update those absolute URLs together with the JSON-LD `url` values if any are added.
5. **Free-project wording** - the site describes RedFCU as free to use under the RFCUFUL. Adjust if the Asset Store release changes that.
6. **Repository license file** - the `LICENSE` file in the GitHub repository still contains the earlier MIT-style text. A matching `LICENSE` now exists in this copy: it is the RFCUFUL 1.0.0, extracted word for word from the full text on `licensing.html`. Upload it to the repository root and commit so the repository and the site agree.
7. **Logo** - done. The supplied emblem is in `assets/img/`, wired into the header, footer, browser tab, iOS home screen, and the About page. If the artwork changes, replace `red-fcu-logo.png` and regenerate the other sizes from it. One caution: the emblem is badge-shaped with a star and the word "Federal", which reinforces the official-agency reading the notices exist to deny. A less badge-like mark would carry less risk of confusion.
8. **Staff allowlist** - the placeholder account has been replaced by the real owner account (`notnewman191`), and its code is stored as a PBKDF2 value (600,000 iterations, per-account salt). Changing that code means generating a new one in the panel (section 10) and committing `staff.json`. The previous four-word code was rotated out when the derivation changed.
9. **Renaming the identifiers** - the package and repository still carry "CodePilot" (listed in section 2), and the original contact address remains only in the reproduced RFCUFUL text in `LICENSE`. Renaming the package or repository is a separate job with real consequences: a new package name breaks saved download links, and a repository rename breaks every GitHub URL on the site and needs the `404.html` path updated. Active site contact uses `support@red-federal-code-union.com`.
10. **Legal caution about the name** - "Red Federal Code Union" contains "Federal", "Code", and "Union", and the short form "RedFCU" reads like a credit union. In several countries, using "federal", "bank", "credit union", or "union" in a business or product name is restricted, and the notices on this site are a disclaimer, not a legal clearance. If the project ever takes money, registers a company, or ships to a wide audience, have a local lawyer check the name before relying on it.
11. **Public resource contacts** - the welcome screen was built from the supplied list reviewed on November 18, 2026. Phone numbers, hours, eligibility, and web addresses change. Re-check the official sites before moving that date forward, and do not mark the NCMH number `CONFIRMED` without the provider's own confirmation. `Find A Helpline` is intentionally `CONFIRMED`: it is a website that points visitors to the crisis line for their country, so it has no single number to verify and none should be added to it.
12. **Program statuses** - Verified Creator is open at `creator-apply.html`, Verified Project is open at `project-apply.html`, Verified Community is open at `community-apply.html`, and Verified Bot is open at `bot-apply.html`; all four forms send nothing and produce only a JSON file for staff. The other fifteen programs on `programs.html` are listed as planned or closed until further notice: nine are planned and six, Community Hosting, Early Access, Community Events, Accessibility Review, Localization Help, and Community Moderation Help, are closed until further notice. Closed programs are Temporary Program Applications (TPAs) that open only at certain times and days and are otherwise closed until further notice. Each closed TPA has its own indexed information page (`community-hosting.html`, `early-access.html`, `community-events.html`, `accessibility-review.html`, `localization-help.html`, and `moderation-help.html`) linked from its Programs card and comparison-table row. Each also has a matching `<slug>-apply.html` redirect page that immediately returns visitors to `programs.html#<slug>`; those redirect pages are noindex, excluded from the sitemap and search index, and load no assets. When a new closed TPA is added, create the same pair: an indexed `<slug>.html` information page with the shared shell and all planned requirements, and a minimal `<slug>-apply.html` redirect to `programs.html#<slug>`. Every program card lists requirements; planned or closed cards mark them as planned. Keep those statuses, requirements, and notices accurate. Do not add a form, application email address, or submission route to a closed program, and do not imply guaranteed acceptance; the optional program-questions note on a TPA information page is not an application route. When another program opens, follow the checklist in section 2, update `programs.html` and its TPA page, and keep the pages consistent with the banner and `about.html#name`. All four badge PNGs, including the Verified Bot badge, are now supplied by the owner.

---

## 12. The license (RFCUFUL)

RedFCU is licensed under the **RedFCU Free Use License (RFCUFUL) 1.0.0**, a custom license written for this project. It is **source-available, not open source**, and the site says so in several places.

What that means for editing the site:

- Never describe RedFCU as "open source", "OSI-approved", or "MIT licensed". The current wording is "free to use", "custom source-available license", or the full license name.
- The full license text is reproduced on `licensing.html`, in a `.license-doc` block. It was transcribed from the text supplied by the rights holder; do not rewrite, summarise, or reorder it. If a new license version is published, replace that block and update the version number in the `lic-meta` list and the page's hero line.
- The repository-root `LICENSE` file holds the RFCUFUL 1.0.0 as plain text, originally generated from that block. It intentionally keeps the original 1.0.0 text and its original contact address in Section 14 unchanged. `licensing.html` shows the current company address `support@red-federal-code-union.com` in Section 14 and explains that the repository file keeps the original text. If the license wording itself changes, update `LICENSE` and the page block together; do not maintain them by hand in parallel.
- Section 2 of the supplied text defines "RedFCU" twice, with the second line clearly meant to read "Software". It is reproduced as written. If the rights holder issues a corrected version, replace the whole block rather than patching one line.
- The summary above the text ("What you can do" / "What needs written permission") is plain-language, not legal wording. Keep it consistent with the license text if the text changes.
- Do not claim that copies may be redistributed or sold. The license permits private, free sharing only, and the site's Downloads, About, and Licensing pages all restate that.
- Public redistribution or branding use requires prior written permission, so link permission requests to GitHub Issues or `support@red-federal-code-union.com` (both are the rights holder's channels). General support and licensing questions also use `support@red-federal-code-union.com`.

---

## 13. Maintenance notes

- Keep pages static. Do not add a framework, build step, package manager, or backend.
- Do not add analytics, advertising, tracking pixels, contact forms, accounts, cookies, or third-party scripts. The Privacy page describes the current behavior and would need updating if that changes. The application forms and the blacklist appeal form are local-file based: they build JSON in the browser and send nothing themselves. The appeal form only opens a `mailto:` draft in the visitor's own email app, and the visitor still has to attach the file and press send. The PC requirements checker on `pc-check.html` is local-only: it compares answers in the page and sends, saves, and uploads nothing. The staff panel is another local-only form-like element, documented in section 10. Do not add a server endpoint, form `action`, or hosted form service for applications, appeals, or the checker. The four public company contact routes are `support@red-federal-code-union.com` (general support and licensing or permission), `support-applications@red-federal-code-union.com` (support and applications, including future voluntary roles), `appeals-programs@red-federal-code-union.com` (programs and appeals, including Blacklist appeals; for programs the primary route is a support server and email is optional), and `human-resources@red-federal-code-union.com` (human resources). The Blacklist appeal route is email only to `appeals-programs@red-federal-code-union.com`: no RedFCU Discord or Yapin account or ticket, and one email only; emailing after opening a ticket or emailing more than once will be denied. For programs, the primary route is one of the support servers listed on `socials.html`. Company email links use `mailto:` without `target="_blank"` because they open the visitor's own email app.
- Five local storage keys exist, all written inside `try`/`catch` blocks so blocked storage does not break the page: `redfcu-theme` (`light` or `dark`), `redfcu-staff` (staff session, twelve hours), `redfcu-release-draft` (a local preview of edited release numbers), `redfcu-links-draft` (a local preview of the chosen Yapin invite), and `redfcu-blacklist-draft` (a local working copy of blacklist entries). The PC requirements checker writes no storage key and keeps its answers only in the page.
- Keep the two light-theme token blocks in `styles.css` in sync: one is for the system preference, the other for the manual toggle.
- All internal links are relative, on every page including `404.html`, so the site works from disk and under any GitHub Pages subpath.
- When adding a page, copy the legal notice, header, and footer from an existing page, update the `<title>`, meta description, Open Graph title/description, and `aria-current="page"`, and add the page to the navigation, the footer "Site" column, and the `404.html` links where appropriate.
- The navigation breakpoint is defined twice and must stay in sync: `@media (max-width: 1119px)` in `styles.css` and `window.innerWidth > 1119` in `main.js`. The desktop navigation now carries seventeen items and wraps onto two compact rows using smaller link padding and line-height, so the header still fits at 1120px without overflowing. Below the breakpoint it collapses into the menu button; the open menu has a maximum height and scrolls so all links stay reachable on short screens. If navigation labels change, re-check the header at widths just above the breakpoint and the mobile menu at short viewport heights.
- External links should stay clearly marked, open in a new tab with `target="_blank"` and `rel="noopener"`, and should only point to verified destinations. The site currently links only to `github.com/TXSRP/CodePilot`, `github.com/TXSRP/Red-Federal-Code-Union`, `discord.gg`, `yapin.gg`, `youtube.com`, `x.com`, `unity.com`, `ollama.com`, `docs.ollama.com`, and `github.com/ollama/ollama`. The four company email addresses use `mailto:` links without `target="_blank"` because they open the visitor's own email app, and internal links stay in the same tab.
- The Credits page (`credits.html`) credits the project team and external tools and services factually, with non-affiliation wording. Do not add invented ownership, endorsement, partnership, or sponsorship claims. Third-party names and marks belong to their respective owners.
- The PC requirements checker (`pc-check.html`) must stay in step with `Computer%20Specs.md`, which takes precedence for RedFCU tiers, and with Ollama's own documentation for Ollama. Keep the RedFCU and Ollama results clearly separate, attribute Ollama limits to Ollama, and never claim the checker benchmarks a computer or guarantees performance. The checker runs entirely in the browser with no storage, and the checker itself makes no network requests.
- The notice above the header is a legal disclaimer, not decoration. Keep it on every page. It is plain HTML, so it still appears if JavaScript fails.
- Status pills: `.pill-ok` for available/positive states, `.pill-warn` for caution, and `.pill-info` for neutral informational statuses. Keep their colors readable in both themes.
- Release numbers come from `assets/data/release.json` (section 10). Do not reintroduce hard-coded versions in new markup: add `data-release="version"` (or `v-version`, `date`, `package`, `size`, `sha256`) and let `staff.js` fill it. The copy already inside the tag is only a fallback for visitors without JavaScript.
- Yapin invite links come from `assets/data/links.json` (section 10). Do not hard-code a Yapin invite URL in new anchors: add `data-yapin-link` and let `staff.js` apply the active URL. The `href` in the HTML is only the fallback. The three Blacklist statuses are `Blacklisted`, `Pending`, and `Blacklist Revoked`; a missing or unrecognised `status` defaults to `Blacklisted` so older `blacklist.json` files keep working. Keep the status wording on `blacklist.html`, the staff help in `staff.json`, `staff.js`, `blacklist.js`, and the README in step.
- When page content changes, refresh `assets/js/search-index.js` and keep `sitemap.xml` current when pages are added or renamed. Keep the absolute URLs in the canonical links, Open Graph/Twitter tags, `sitemap.xml`, and `robots.txt` pointed at `https://www.red-federal-code-union.com/`. The six TPA information pages are in the search index and sitemap; the six `-apply.html` redirect pages and `404.html` are deliberately excluded, and the redirect pages must keep `noindex, follow`, their canonical/OG target hash, meta refresh, and inline redirect with a no-JavaScript fallback link.
- External AI image websites and graphics apps on `graphics-guide.html` are linked as unaffiliated third parties with `target="_blank" rel="noopener"`. Do not claim RedFCU owns them or guarantees their terms, pricing, or output.
- The floating `?` button at the bottom right is built by `main.js` on every page, including `index.html`. Its dated changelog entries and quick links are the `changelogEntries` and `quickLinks` arrays near the bottom of `main.js`; update them when site changes or release details change. The panel closes with Escape, its close button, or a click outside it.
