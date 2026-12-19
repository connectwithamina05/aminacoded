# Amina Iqbal (Meena) | Personal portfolio

Targeted refinement of Amina-Portfolio-Olive-Footer.zip. The existing HTML5, CSS3 and vanilla JavaScript website, original artwork, services, process, toolkit and coffee animation are preserved. No framework, build step or dependency installation is required.

## Preview locally

Extract the ZIP, open the amina-portfolio folder in Antigravity IDE, and preview index.html. Alternatively, run `python -m http.server 8000` from the project folder and visit http://localhost:8000.

## Files

- `index.html`: portfolio content, contact questionnaire, existing contact links and footer.
- `css/style.css`, `css/refinements.css`: existing layout, service and process demos, toolkit and responsive styles.
- `css/experience.css`: common liquid-glass material tokens, balanced hero typography, orbit styling, four-step form, and footer refinements.
- `css/fonts.css`: bundled original DM Sans (400/500/600/700) and Jersey 10 (400), with font licenses in assets/fonts/.
- `css/coffee.css`: original coffee interaction styling.
- `js/script.js`: persistent theme, responsive navigation lens, menu, year, original lightbox.
- `js/portfolio-interactions.js`: original coffee reveal and visible service/process playback.
- `js/orbit.js`: drag rotation, depth layering, scroll-responsive collapse/reveal, keyboard control and reduced-motion behavior.
- `js/quote-form.js`: four-step form, field validation, answer preservation, WhatsApp message encoding and popup fallback.
- `assets/`: all original image assets, 15 icon files, artwork and local fonts retained byte-for-byte.

## Orbit interaction

Drag the icons with a mouse or touch to rotate them around Amina. Scrolling down moves the ring back behind her; scrolling up reveals it. The original character button toggles the ring, and arrow keys rotate it when focused. Escape hides the ring. The icons gently turn once on first revealing the hero, with no sound. A very quiet synthesized mechanical tick plays only when visitors deliberately rotate the ring by dragging or using the arrow keys; no visible caption or sound control is included. Audio is initialized on a user gesture and silently skipped when the browser does not permit playback. Reduced-motion mode disables the introductory nudge, inertial and eased motion.

## Quote form and WhatsApp

The form stays entirely client-side. It asks for website type, project size, budget in USD, and preferred contact details plus an optional note. Required information is validated. Back and Continue preserve the answers within the open page. Suggested amounts are editable in index.html and are merely starting-point choices, not service prices.

The original WhatsApp destination is the footer link with id footer-whatsapp (https://wa.me/923057230312). The form reads that link, encodes all answers into a WhatsApp click-to-chat URL, and prepares the chat. Visitors must press Send themselves in WhatsApp; the portfolio cannot verify delivery. If a browser blocks the new window, a link opens the same prepared message. No backend, storage of form answers, or WhatsApp API account is required.

## Existing features

The service illustrations remain conceptual CSS demonstrations, not live client projects or editors. The original About coffee character, toolkit design, responsive theme and social URLs remain unchanged. The footer provides the original social destinations and email as links, plus one prominent direct WhatsApp CTA, on a full-width muted olive-green background with cream text and an irregular stepped pixel-art upper edge. Navigation hover retains its soft bubble without a border, and the theme toggle is an icon only.

## Test notes

Browser checks: viewport widths 320, 390, 650, 768, 820, 1024 and 1440 pixels in light and dark modes; local fonts and asset loading; no horizontal overflow; button typography; orbit depth, scroll reveal and input; quote validation, previous-step answer preservation, custom budget, contact details and encoded WhatsApp URL. Actual external messages were not sent; the WhatsApp popup and fallback were tested with simulated window navigation.

## Phone alignment

At the existing mobile breakpoint (650px and below), the header wordmark, hero copy and orbit, section content, illustrations, quote form and footer share a centered alignment. Desktop and tablet layouts, animation geometry and all interactions remain unchanged.
