# Abhishek Kumar Singh: interactive portfolio

A static site built with React, TypeScript, Vite, Tailwind CSS, Motion, GSAP and Three.js. It has eight working
engineering simulations, a guided tour, dark and light themes, and one file that holds all personal content.

## Run it

You need Node.js 22 or newer.

```bash
npm install
```

```bash
npm run dev
```

| Command | What it does |
| --- | --- |
| `npm run dev` | Local server, drafts and photo placeholders visible |
| `npm run build` | Type check and production build into `dist/`, drafts left out |
| `npm run build:drafts` | The same, with drafts visible. For your own review, never for publishing |
| `npm run preview` | Serves whatever is in `dist/` |
| `npm run typecheck` | TypeScript only |

## Drafts: nothing unconfirmed is published

Entries with `confirmed: false` and photo slots with an empty `src` carry a **DRAFT** tag while you develop and are left out
of the production build. Remove the flag once the detail is right. Empty links (`""`) are hidden everywhere.

## Make it yours

Everything is in [`src/data/portfolio.ts`](src/data/portfolio.ts):

| Export | Holds |
| --- | --- |
| `site` | Page title, optional address, description. Also feeds the sitemap, robots.txt, share card and structured data |
| `person` | Name, roles, summary, profile photo |
| `links` | GitHub, LinkedIn, email, phone, Instagram, resume |
| `jobs` | Internships, responsibilities, photos |
| `education` | The timeline |
| `skillGroups` | Skills. A skill connects to a project when both use the same name |
| `projects` | Features, stack, case studies, architecture, repository and demo links, screenshots |
| `achievements`, `gallery` | Certificates and photos |

The tour is in `src/data/tour.ts`, the texts of the simulations are in `src/data/simulations.ts`.

### Files

- **Profile photo:** replace `public/images/profile-320.webp` and `profile-580.webp` (square, 320 and 580 pixels).
- **Resume:** put the PDF in `public/resume/` and set `links.resume`, for example `"resume/abhishek-kumar-singh.pdf"`. The download button then appears.
- **Certificates:** put them in `public/certificates/` as WebP or JPEG and set `src`, for example `"certificates/nptel.webp"`.
- **Event and workplace photos:** put them in `public/images/`. Only use NTPC photographs you have permission to publish.
- **Project screenshots:** set `thumbnail`, for example `"images/snapcart.webp"`. It replaces the illustration.
- **Share image:** `public/images/share.jpg`, 1200 × 630 pixels.

About 1600 pixels wide in WebP is plenty for photos. [Squoosh](https://squoosh.app) converts them in the browser.

### Contact form

The form stays hidden until there is a real service behind it. Create an access key for your address at
[Web3Forms](https://web3forms.com), then copy `.env.example` to `.env.local` and set `VITE_WEB3FORMS_KEY`. This key is meant to
be public; do not put real secrets in any `VITE_` variable, because they end up in the page.

## Structure

```
src/
  components/    Shared pieces: header, tour, dialogs, guide, globe
  sections/      One file per page section
  simulations/   Eight simulations, and engine/ which they all share
  hooks/         Scroll reveals, active section, visibility
  context/       Theme and motion, open simulation and tour
  data/          All content
  styles/        Theme colours and keyframes
public/          images, certificates, resume, favicon
```

To add a simulation, extend `GraphSim` (machines and packets) or `Sim` (anything else), export it with `defineSim`, and
register it in `src/data/simulations.ts`.

## Publish

You do not have to enter an address: GitHub Pages and Vercel supply it during the build, for the sitemap and share cards. Set
`site.url` in `src/data/portfolio.ts` only if you use your own domain.

**GitHub Pages.** The workflow in `.github/workflows/deploy.yml` builds and publishes on every push to `main`. In the repository,
open Settings, Pages, and choose GitHub Actions as the source. For the contact form, add `VITE_WEB3FORMS_KEY` under Settings,
Secrets and variables, Actions, Variables. With a custom domain, add a `public/CNAME` file that contains the domain.

**Vercel.** Import the repository. `vercel.json` holds the settings. Add `VITE_WEB3FORMS_KEY` as an environment variable if you want the form.

## Good to know

- All simulations run in the browser on made-up data. No request leaves the page.
- Simulation code is loaded when its card comes near the screen, and everything rests while it is off screen.
- With reduced motion turned on, decorative movement stops. The pause button in the header does the same.
- The visual direction was inspired by [sunny-github69.github.io](https://sunny-github69.github.io/). The code, characters and scenes here are original.
