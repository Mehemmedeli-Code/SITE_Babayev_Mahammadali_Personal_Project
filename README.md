# Babayev Mahammadali — Personal Website

Personal portfolio website built for **SITE 1101 – Principles of Information Systems** (Individual Project).

The visual identity is a **technical blueprint**: every page is a "sheet" in a drawing set, projects are numbered figures, and the About page includes an interactive gamified résumé (*Build the Bot*).

## Pages

| Page | File | Contents |
|---|---|---|
| Home | `index.html` | Profile photo and introduction |
| About | `about.html` | Background, qualifications, skills, activities + gamified résumé |
| Projects | `projects.html` | Project 1 (Logic gates), Project 2 (Hour of Code), Project 3 (Robotics), Project 4 (WatchingYou) |

## Structure

```
├── index.html, about.html, projects.html
├── css/
│   ├── style.css        shared: design tokens, layout, nav, footer, Home hero
│   ├── about.css        About page: résumé + Build the Bot game
│   └── projects.css     Projects page
├── js/
│   ├── main.js          shared: mobile navigation
│   └── about.js         Build the Bot game logic
├── assets/
│   ├── icons/           favicon
│   ├── img/             profile photo, project stills, screenshots
│   └── video/           project videos (H.264, compressed for the web)
└── docs/                AI conversation export
```

## Build the Bot (gamified About page)

The About page opens as a small game: drive a robot around a 9×7 workshop map (arrow keys / WASD, or tap a tile). Each of the five stations shows one section of the résumé and installs one robot part; all five bring the robot online. The plain résumé in the HTML is the single source of content — the game reads it — and it is also what visitors without JavaScript see.

## Tech

Plain HTML, CSS and JavaScript — no frameworks, no build step. Hosted with GitHub Pages.

## Run locally

Open `index.html` in a browser, or serve the folder with any static server.

## Live site

https://mehemmedeli-code.github.io/SITE_Babayev_Mahammadali_Personal_Project/
