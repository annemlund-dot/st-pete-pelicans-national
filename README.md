# St. Pete Pelicans National — Team Website

A fast, on-brand website for the 12U St. Pete Pelicans National that families,
players, and sponsors can follow all season. It's **dynamic**: the season record,
next game, last result, schedule, roster leaders, and news all update automatically
when you edit simple text files — no coding required.

## What's here

```
st-pete-pelicans-national/
├── index.html        ← HOME page (team, photos, roster)
├── sponsor.html      ← SPONSORS page (levels, payment, packet)
├── styles.css        ← the design (brand colors, fonts)
├── app.js            ← fills both pages from your data
├── assets/
│   ├── logo.png, banner.png, givebutter-cover.png
│   └── photos/          ← ★ PUT YOUR TEAM PHOTOS HERE ★
└── data/             ← ★ THE TEXT FILES YOU EDIT ★
    ├── team.json         team name, links, contact, about text
    ├── photos.json       hero + gallery photos (see below)
    ├── roster.json       players (home shows names only)
    ├── sponsors.json     the 5 sponsorship levels + check-payment
    ├── schedule.json     games + scores (hidden until seasonLive:true)
    └── news.json         team updates (hidden until seasonLive:true)
```

## Adding your team photos
Right now the home page shows a branded **placeholder** ("Add your team photo"). To use
real photos:
1. Drop your image files into **`assets/photos/`** (JPG or PNG).
2. Open **`data/photos.json`** and set:
   - `"hero"` → the big hero image (e.g. `"assets/photos/team.jpg"`)
   - each `"src"` in `"gallery"` → your photos, with a short `"caption"`.
Add or remove gallery items freely. Landscape shots (4:3) look best.

## How to update the site (the important part)

Everything you'll change lives in the **`data/`** folder. Open a file in any text
editor (even TextEdit), make your change, and save. The site updates the next time
it loads.

### Turn the season sections on when your schedule is live
The **season snapshot, Schedule & Results, and News** sections are **hidden** right now
(so no sample/placeholder scores are shown publicly). When your real schedule is ready:
1. Enter your real games in `data/schedule.json` and real posts in `data/news.json`.
2. In `data/team.json`, change `"seasonLive": false` to `"seasonLive": true`.
Those sections (and their nav links) reappear automatically. Nothing was deleted.

### Update the sponsorship packet
The downloadable packet is `St-Pete-Pelicans-Sponsorship-Packet.pdf` (built from
`packet-source.html`). To change it, edit `packet-source.html`, then regenerate:
```
"/Applications/Google Chrome.app/Contents/MacOS/Google Chrome" --headless --disable-gpu \
  --print-to-pdf-no-header --virtual-time-budget=10000 \
  --print-to-pdf="St-Pete-Pelicans-Sponsorship-Packet.pdf" \
  "file://$PWD/packet-source.html"
```
The site's "Download Sponsorship Packet" button links to it automatically.

### Post a game result
Open `data/schedule.json`, find the game, and change:
- `"status": "upcoming"` → `"status": "final"`
- `"us": null` → your score (e.g. `"us": 8`)
- `"them": null` → their score (e.g. `"them": 5`)

That's it — the **record, win %, last result, and Results list all recalculate
automatically.** To add a new game, copy an existing block and change the details.

### Post a news update
Open `data/news.json` and add a new block at the **top** of the list:
```json
{ "id": "n4", "date": "2026-05-16", "title": "Your headline", "body": "What happened." },
```

### Add a sponsor to the wall
Open `data/sponsors.json` and add to `currentSponsors`:
```json
{ "name": "Joe's Pizza", "tier": "Single Sponsor", "url": "https://joespizza.com" }
```

### Update the roster / stats
Edit `data/roster.json` (players are seeded from your Spring 2026 stats).

> **Tip:** JSON is picky about commas and quotes. Keep the same format as the
> surrounding lines, and don't leave a trailing comma after the last item in a list.
> If the page ever looks blank, a stray comma is usually why — paste the file into
> [jsonlint.com](https://jsonlint.com) to spot the typo.

## How to view it on your computer

Because the site loads data files, you need to run it through a tiny local server
(double-clicking `index.html` won't load the data). From Terminal:

```
cd ~/st-pete-pelicans-national
python3 -m http.server 4190
```

Then open **http://localhost:4190** in your browser. Press `Ctrl+C` in Terminal to stop.

## How to put it online (deploy)

This is a plain static site, so hosting is free and easy. Easiest option:

1. Go to **[netlify.com](https://www.netlify.com)** → sign up (free).
2. Choose **"Deploy manually" / drag-and-drop**, and drag this whole
   `st-pete-pelicans-national` folder onto the page.
3. You'll get a live URL in seconds (e.g. `stpetepelicans.netlify.app`). You can
   later point your own domain (like stpetepelicans.org) at it.

To update the live site after editing your data files, just drag the folder in again.
(Other free options: GitHub Pages, Vercel, Cloudflare Pages.)

## What's already wired in
- Brand from the team flyer (cream paper, ink black, pelican-eye blue, condensed headlines)
- Pelican logo + colors
- Sponsor button → your Givebutter page (https://givebutter.com/StPetePelicans)
- Instagram + Facebook links
- Contact info, EIN, and Parent Booster USA tax language
- 15 players seeded from your Spring 2026 stats, with auto team leaders (AVG/HR/RBI/SB)

## Ideas for later (just ask)
- Photo gallery, individual player pages, sponsor logos on the wall
- Google Sheet → website sync so you update scores from a spreadsheet
- A "Schedule" that pulls from your league/GameChanger automatically
- Connect it to your real domain
