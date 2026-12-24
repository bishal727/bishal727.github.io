# bishal727.github.io

Personal website of Bishal Lamichhane: Ph.D. student in Chemical and Petroleum Engineering, University of Kansas.

Hand-written static site (HTML, CSS, plain JavaScript; no build step, no libraries).

- `index.html`: short home page that links to `research.html`, `agents.html`, `projects.html`, `journey.html` and `toolbox.html`. The header and contact footer are repeated in each file, so change them in all six
- `css/site.css`: styles, including the four-colour key (simulation, AI agents, process engineering, lab research)
- `fonts/`: the two fonts, served from the site itself: Source Serif 4 for headings and Source Sans 3 for text. They are cut down to Latin letters, superscripts and arrows, so add characters there if new text needs them
- `js/site.js`: the interactive parts, shared by every page (hydration-shell lab, Gaussian-process agent demo, scale explorer, journey route, poster viewer)
- `js/atoms.js`: draws the glossy atoms and molecules (ray-traced spheres in WebGL2, with a plain 2D fallback)
- `img/`: poster images, social-share card (`og-card.jpg`) and touch icon, the 404 page's water molecule; `files/`: CV
- `img/scene.webp`, `img/sakura.webp`: the background landscape and the cherry branch, blended from real photos. Each has a `-dark` version for dark mode; `scene-s` and `scene-dark-s` are for phones. Photos from Unsplash (free licence): Mount Everest by Alexander Zabrodskiy, Boudhanath stupa by Meghraj Neupane, Mount Fuji with Chureito Pagoda by Fabio Montello, cherry branch by JJ Ying
- `img/journey/`: photos for the journey page. Each has a full version (`name.webp`) and a small one (`name-s.webp`); `pin-*.webp` are the round pictures on the route. Strip location data from new photos before adding them
- `favicon.svg`, `404.html`, `robots.txt`, `sitemap.xml`: site plumbing for browsers, GitHub Pages and search engines

Printing a page gives a clean version: the interactive demos are hidden and every click-to-open part is shown.

To preview locally, open `index.html` in a browser. GitHub Pages serves it at https://bishal727.github.io once the repository is public.
