# Elevate Studio

Interactive elevator cabin configurator. A demonstration prototype for **Al Abjal Elevators Factory**, Riyadh.

Design a cabin in live 3D, change materials and dimensions, save it, download a PDF specification and send it to a simulated factory, in English or Arabic.

> **This is a demo.** Companies, projects, orders and material codes are fictional. Dimensions are not certified manufacturing specifications. There is no server: everything is stored in the visitor's own browser.

## Run it on your computer

1. Install [Node.js](https://nodejs.org) 22 LTS or newer (20.19 is the minimum).
2. Open a terminal in this folder and run:

```bash
npm install
npm run dev
```

3. Open the address it prints, normally <http://localhost:5173>.

To check the production build, run `npm run build` and then `npm run preview`.

## Publish it on GitHub Pages

The repository includes a workflow that builds and publishes the site on every push to `main`.

1. Create a new, empty repository on GitHub, for example `elevate-studio`.
   On a free GitHub plan it must be **public** for Pages to work.
2. From this folder, run (replace `YOUR-NAME`):

```bash
git init -b main
git add .
git commit -m "Elevate Studio demo"
git remote add origin https://github.com/YOUR-NAME/elevate-studio.git
git push -u origin main
```

3. On GitHub, open **Settings > Pages** and set **Source** to **GitHub Actions**.
4. Open the **Actions** tab. If the first run failed because Pages was not switched on yet, choose **Re-run all jobs**.

The site appears at `https://YOUR-NAME.github.io/elevate-studio/`. Any repository name works, with no configuration change.

A Pages site is visible to anyone who has the link, even though it is a demo.

## Pages

| Address | What it shows |
| --- | --- |
| `#/` | Landing page with a live 3D cabin |
| `#/studio/riyadh-elevators` | 3D configurator, branded for one company |
| `#/workspace/riyadh-elevators` | Company dashboard, projects, orders and branding |
| `#/factory` | Factory admin: orders, companies, materials, models, subscriptions |

The other two sample companies are `modern-lift-solutions` and `gulf-elevators`. **Switch view** in the top bar moves between them.

## Suggested presentation (about five minutes)

1. Landing page: let the doors open, then try the four cabin finishes.
2. **Start designing**, name the project and choose the Luxury Series.
3. Change walls, floor and ceiling. Click a wall in the 3D view to edit only that wall. Open and close the doors, and press a floor button on the control panel.
4. Switch to **Engineering** and change the width.
5. Save, generate the PDF, and submit to the factory.
6. **Switch view > Factory admin**: approve the order.
7. **Branding**: change the colours and logo, then open the designer again.

**Switch view > Restore sample data** returns everything to the starting state before the next presentation.

## Where things are

```
src/
  components/   layout, configurator, materials, dashboard, modals
  pages/        one file per page
  data/         materials, cabin models, sample companies and projects
  three/        the 3D cabin: walls, doors, floor, ceiling, control panel, handrail
  utils/        storage, editor history, PDF, languages
  types/        shared TypeScript types
public/
  textures/     generated marble, wood, stone and metal textures
  previews/     rendered cabin previews
```

- Factory name and its Arabic spelling: `src/data/companies.ts`
- Materials: `src/data/materials.ts`
- Dimension limits and cabin models: `src/data/cabinModels.ts`

## Requirements

A recent Chrome, Edge, Safari or Firefox with hardware acceleration (WebGL 2) turned on.
