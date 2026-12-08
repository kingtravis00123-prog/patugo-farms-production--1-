# Patugo Farms Design System

A reusable system for the Patugo site. For another client, swap the tokens in `src/index.css` (`@theme`), the content in `src/data/site.js` and the logos in `public/logos/`. Components stay the same.

## 1. Direction

**Concept: "Clean water."** Catfish farming is won or lost on water quality, so the whole site behaves like a pond: deep green surfaces, slow ripples, light moving across the surface, and clear pale space between sections. Trust comes from showing the real routines (water, feed, health, biosecurity), not from stock-photo claims.

Avoid: stock fish photos with gradient overlays, identical card grids on every page, fake statistics, fake testimonials, and animation on every element.

## 2. Colour

| Token | Hex | Use |
|---|---|---|
| `pond` | `#052e22` | Hero, footer, dark sections, page headers |
| `pond-2` | `#0a4331` | Secondary dark surfaces, gradients |
| `patugo` | `#118a3e` | Brand green: buttons, icons, stat band |
| `patugo-600` | `#0d6f32` | Hover state, links on light backgrounds |
| `reed` | `#8ccb5e` | Highlights and ripples on dark backgrounds only |
| `silt` | `#eef4ec` | Page background |
| `mist` | `#d5e3d3` | Chips, tinted panels, icon tiles |
| `ink` | `#0e1a14` | Body text on light backgrounds |
| `amber` | `#e8a33d` | Primary call to action, focus ring |

Contrast: `ink` on `silt` and white on `pond` or `patugo` meet WCAG AA. Do not put `reed` text on light backgrounds. Do not put white text on `amber` (use `pond`).

Logos: the white-background logo is primary and sits on light areas (navbar badge, About). The black-background logo is for dark green areas (hero, footer, page transition). The `Logo` component removes each image's box using blend modes. Replace the JPGs with transparent SVG or PNG when you have them.

## 3. Typography

- Display (self-hosted via Fontsource): **Bricolage Grotesque** 700 to 800 for headings. Tight tracking (`-0.02em`), line height 1.05.
- Body: **Hanken Grotesk** 400 to 600.
- Scale: hero `clamp(2.6rem, 7vw, 5.6rem)`, page title `clamp(2.4rem, 6vw, 4.8rem)`, section `text-4xl` to `text-6xl`, card title `text-2xl`, body `text-base` to `text-xl`.
- Line length: 68 characters maximum (set globally on `p`).
- Sentence case everywhere. No all-caps labels.

## 4. Spacing and layout

- 4px base unit (Tailwind scale). Section padding `py-20` to `py-28`. Page gutter `px-5`. Content width `max-w-7xl` (`max-w-5xl` for reading pages).
- Radius: pills (`rounded-full`) for buttons and chips, `rounded-3xl` for panels, `rounded-2xl` for inputs and icon tiles.
- Left-align text. Centre only short items (team cards, 404).
- Alternate dark (`pond`), light (`silt`) and brand (`patugo`) bands to give the page rhythm.

## 5. Components

- **AnimatedButton**: `primary` (amber, main action), `green` (secondary action), `ghost` (outline on dark). One primary per view. Minimum 48px tall.
- **ProductCard / ThreeDCard**: tilt on mouse only, flat on touch.
- **Inputs**: 48px tall, 2px border, visible label above, never placeholder-only.
- **FAQ**: one open at a time, button inside a heading, `aria-expanded` set.
- **PageHeader**: dark pond band with the page's `h1`.

## 6. Motion

Motion shows *what changed* or *where to look*. Spend it in a few places.

| Moment | Tool | Component |
|---|---|---|
| Hero entrance, logo float, background parallax | GSAP timeline | `Hero` |
| Headline word reveals | GSAP + ScrollTrigger | `TextReveal` |
| Staggered section content | GSAP | `ScrollReveal` |
| Image or panel parallax | GSAP | `Parallax` |
| Product strip pinned and scrolled sideways (desktop) | GSAP pin | `HorizontalScroll` |
| Counting numbers | GSAP | `CountUp` |
| Route change curtain with logo | Motion `AnimatePresence` | `PageTransition` |
| Nav pill that slides between links, mobile menu wipe | Motion `layoutId` | `Navbar` |
| Press, hover and spring feedback | Motion | `AnimatedButton` |
| 3D tilt | Motion springs | `ThreeDCard` |
| Accordion, gallery filter, form feedback | Motion | `FAQ`, `Gallery` |
| Spotlight, drifting light, ripples | CSS / SVG | `Spotlight`, `PondBackground` |

Rules: durations 0.3 to 1s for UI, up to 1.6s for the hero only. Use `expo.out` or spring easing. Animate `transform`, `opacity` and `clip-path` only. Every GSAP effect checks `prefersReducedMotion()` and Motion runs inside `MotionConfig reducedMotion="user"`. The horizontal scroll falls back to a swipeable row below 1024px.

## 7. Responsive rules

Mobile first. Breakpoints: `sm` 640, `md` 768, `lg` 1024 (desktop nav and horizontal scroll start here), `xl` 1280. No horizontal page scroll at 360px (tested in `tests/responsive.spec.js`). Tap targets are at least 44px. Mobile menu replaces the nav below `lg`.

## 8. Accessibility

Skip link, one `h1` per page, labelled landmarks, visible amber focus ring, labelled form fields, `role="status"` for form feedback, alt text on every image, decorative elements `aria-hidden`, motion reduced on request, no information carried by colour alone.

## 9. Content integrity

Statistics with `value: null`, empty testimonials, team, milestones and certifications are hidden in production. Add only what you can prove. Dev mode shows badged samples so layouts can be checked.

## 10. Industry direction (for other clients)

Keep this structure and change the concept: aquaculture (water, ripple, glass), poultry or crops (soil, sun, grain texture), food brands (warm surfaces, large photography). Change the palette first, the display typeface second, the hero moment third.

## 11. Forms, consent and admin

- **Forms**: every field uses `Field` (visible label, 48px height, error text linked with `aria-describedby`, `role="alert"`). Validation runs in `lib/validate.js`; never rely on placeholder text alone.
- **Cookie banner**: pond-green panel bottom-centre, three equal-weight choices (Accept all, Reject non-essential, Choose). Rejecting is as easy as accepting. Reopen from the footer.
- **Admin**: sidebar on desktop, scrollable tab bar on mobile. White cards on `silt`, status badges (amber = needs attention, sky = in progress, emerald = done, red = cancelled), one dark primary button per toolbar. The admin is `noindex` and excluded from the sitemap.
