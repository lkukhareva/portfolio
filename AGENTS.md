# Portfolio

Keep the Astro site static, with local assets and standard file/404 routing.
Preserve copy, images, layout and link destinations unless the task changes them.

- **Copy or design:** Read [PRODUCT.md](PRODUCT.md) for audience, voice,
  evidence limits and accessibility requirements.
- **Navigation:** Keep Primary links in page order: `./#home`, `./#work`,
  `./#about`. Relative anchors work without JavaScript at both the domain
  root and a GitHub Pages subpath. The main page's only script,
  `public/scroll-nav.js`, uses link order to set `aria-current` without
  changing the URL. Keep `work.html` and `about.html` as legacy jumps and
  Impressum as a separate page.
- **Layout:** Put shared rules in `public/style.css`. Preserve stylesheet
  order. Use component-based class names and grid or flex inside `.container`.
  Allow clearance for the fixed navigation and keep its 44px touch targets.
- **Motion:** Stop autoplay within five seconds. Cycle the five greetings
  once in CSS, returning to Hello. With reduced motion, show only Hello.
  Keep each word's `lang` and verify local font coverage for new text.
- **Tests:** Cover behavior changes with regression tests against observable
  output or behavior. For intentional content changes, update only the
  affected expectations.

## Before finishing

Run `npm run check` and `npm test`. Report failures and any visual or
screen-reader behavior left unverified by source and HTTP checks.
