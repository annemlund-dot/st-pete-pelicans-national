# Deploying the Team Site to stpetepelicansnational.com

Your domain **stpetepelicansnational.com** is registered at **Porkbun** but not yet
pointing at a website (it currently shows Porkbun's "Brand New Domain" placeholder).
This site is a plain static site, so hosting is free. Recommended host: **Netlify**.

> You'll need to be logged into your own Netlify and Porkbun accounts — I can't log in or
> change DNS for you, but these steps take ~15 minutes.

## Step 1 — Put the site on Netlify (free)
1. Go to **app.netlify.com** → sign up / log in.
2. Click **Add new site → Deploy manually**.
3. Drag the **entire `st-pete-pelicans-national` folder** onto the upload area.
4. In a few seconds you'll get a temporary URL like `random-name.netlify.app`. Open it and
   confirm the site + the packet download work.

To update the site later, just drag the folder in again (or connect it to GitHub for
auto-deploys).

## Step 2 — Connect your Porkbun domain
In Netlify: **Domain settings → Add a domain →** type `stpetepelicansnational.com`.
Netlify will show you the DNS records to set. Easiest of the two options:

**Option A (recommended) — use Netlify DNS**
1. Netlify gives you 4 **nameservers** (e.g. `dns1.p0X.nsone.net`).
2. In **Porkbun → your domain → Authoritative Nameservers (NS)**, replace Porkbun's
   nameservers with the 4 from Netlify. Save.
3. Wait for propagation (minutes to a few hours). Netlify auto-issues HTTPS.

**Option B — keep Porkbun DNS, add records**
In **Porkbun → DNS records**, add what Netlify specifies, typically:
- `A` record `@` → Netlify's load-balancer IP (Netlify shows it, e.g. `75.2.60.5`)
- `CNAME` record `www` → your `...netlify.app` address
Then in Netlify mark the domain as primary and enable HTTPS.

## Step 3 — Verify
- `https://stpetepelicansnational.com` loads the team site (not the Porkbun placeholder).
- `https://stpetepelicansnational.com/St-Pete-Pelicans-Sponsorship-Packet.pdf` downloads.
- Padlock (HTTPS) is present.

## Step 4 — Final URLs (use these in the sponsor email + Givebutter)
Once live:
| Purpose | URL |
|---|---|
| Website homepage | `https://stpetepelicansnational.com` |
| Sponsorship landing | `https://stpetepelicansnational.com/#sponsors` |
| Sponsorship packet | `https://stpetepelicansnational.com/St-Pete-Pelicans-Sponsorship-Packet.pdf` |
| Online payment | `https://givebutter.com/StPetePelicans` |

Tell me when it's live and I'll wire the website + packet links into the sponsor email.

## Alternatives to Netlify
Cloudflare Pages, Vercel, and GitHub Pages all host this the same way (drag-drop or Git).
Netlify + Porkbun is just the simplest path here.
