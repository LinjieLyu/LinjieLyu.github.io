---
name: "Linjie Lyu"
description: "Personal profile and publication archive"
colors:
  bg: "#fafbfd"
  ink: "#11151e"
  body: "#485366"
  quiet: "#596579"
  line: "#dce1eb"
  blue: "#2158ee"
  button: "#2056ed"
  panel: "#edf2fb"
  white: "#ffffff"
typography:
  display:
    fontFamily: "Manrope, sans-serif"
    fontSize: "clamp(4.3rem, 7.55vw, 6rem)"
    fontWeight: 780
    lineHeight: 1.15
    letterSpacing: "-.04em"
  headline:
    fontFamily: "Manrope, sans-serif"
    fontSize: "clamp(2rem, 3vw, 2.8rem)"
    fontWeight: 710
    lineHeight: 1.15
    letterSpacing: "-.04em"
  title:
    fontFamily: "Manrope, sans-serif"
    fontSize: "clamp(1.25rem, 1.7vw, 1.6rem)"
    fontWeight: 700
    lineHeight: 1.15
    letterSpacing: "-.03em"
  body:
    fontFamily: "Manrope, sans-serif"
    fontSize: "1rem"
    fontWeight: 500
    lineHeight: 1.65
  label:
    fontFamily: "Manrope, sans-serif"
    fontSize: ".95rem"
    fontWeight: 680
    lineHeight: 1.2
rounded:
  pill: "100px"
  panel: "16px"
  search: "10px"
spacing:
  edge: "clamp(24px, 7.8vw, 140px)"
  section: "clamp(72px, 8vw, 120px)"
  work: "24px"
components:
  navigation:
    textColor: "{colors.body}"
    padding: "12px 0"
  button-primary:
    backgroundColor: "{colors.button}"
    textColor: "{colors.white}"
    typography: "{typography.label}"
    rounded: "{rounded.pill}"
    padding: "0 24px"
  button-outline:
    textColor: "{colors.ink}"
    typography: "{typography.label}"
    rounded: "{rounded.pill}"
    padding: "0 24px"
  button-contact:
    backgroundColor: "{colors.ink}"
    textColor: "{colors.bg}"
    rounded: "{rounded.pill}"
    padding: "0 20px"
  button-copy:
    textColor: "{colors.ink}"
    rounded: "{rounded.pill}"
    size: "42px"
  portrait-modes:
    backgroundColor: "{colors.bg}"
    rounded: "{rounded.pill}"
    padding: "4px"
  work-panel:
    backgroundColor: "{colors.panel}"
    textColor: "{colors.ink}"
    rounded: "{rounded.panel}"
    padding: "clamp(26px, 3vw, 44px)"
  publication-search:
    textColor: "{colors.body}"
    rounded: "{rounded.search}"
    padding: "0 18px"
  resource-link:
    textColor: "{colors.blue}"
---
# Design System: Linjie Lyu

## Overview

**Creative North Star: "Point cloud portrait"**

A single photograph introduces Linjie and demonstrates his work in graphics. The face stays legible as the silhouette breaks into cobalt points. A smaller blue dot repeats in the double-L mark, the navigation and the headline punctuation.

Founder and researcher share a line of type. Each gets the same space below, with a globe for Bridge and a wireframe knot for research. In the archive, the original paper figures take over.

**Key Characteristics**

- One portrait with photographic, comparison and point-cloud views.
- Two equally prominent work panels.
- Full-color research figures in flat, ruled rows.

## Colors

The light theme pairs cobalt with cool grays. In `assets/css/profile.css`, `data-theme="dark"` reverses the text contrast and brightens interactive accents.

| Color | CSS | Dark | Use |
| --- | --- | --- | --- |
| Cobalt | `--blue` | `#85adff` | Links, punctuation, venues and focus |
| Action blue | `--button` | unchanged | Primary fill in both themes |
| White | literal | unchanged | Primary button text |
| Ink | `--ink` | `#f6f8fe` | Headings, contact button and selected portrait mode |
| Slate | `--body` | `#bdc7d9` | Prose, navigation and bylines |
| Muted slate | `--quiet` | `#a7b3cb` | Search placeholder and scrollbar |
| Daylight | `--bg` | `#0c1018` | Page and portrait background |
| Ice | `--panel` | `#151e30` | Work panels and toolbar hover |
| Mist | `--line` | `#2c3546` | Dividers and outlines |

## Typography

Use the local Manrope variable font throughout. The display style sizes the name on wide screens. Section headings and paper titles use tighter spacing than body copy. Keep the biography within 49ch and archive prose within 74ch.

**The Equal Weight Rule.** Give Bridge and Research the same heading size, panel width and link treatment, including when they stack.

## Layout

Center both pages in a 1250px maximum width. The introduction takes 47% of the desktop grid. The portrait can extend into the right margin. Archive figures take 32% of the row with a 5% gap before the text.

- At 1100px and below, split the introduction evenly and narrow the work gap to 16px.
- At 850px, collapse the menu and stack the work, education and contact layouts.
- At 720px, move the portrait below the introduction and archive figures above their citations.
- At 510px, tighten panel padding. At 385px, stack selected paper figures above their titles too.

## Elevation & Depth

Use flat surfaces without shadows. Thin rules separate records. The sampled portrait, globe and shaded knot provide depth.

## Shapes

Use pill ends on actions and the portrait switch. Round the work panels and search field. Clip illustrations at the panel edges and keep paper figures fully visible with `object-fit: contain`.

## Components

- **Navigation.** A 5px dot marks the current page. Escape closes the compact menu and returns focus to its button.
- **Actions.** Fill Explore work, outline View CV and invert Get in touch. Hover darkens the primary fill or brings in blue. Keyboard focus uses a 3px blue outline with a 4px offset. Copy feedback appears beside the email address for three seconds.
- **Portrait.** `assets/js/portrait.js` samples `images/profile1.jpg`. An initial scan resolves the point cloud into the photograph. Three `aria-pressed` buttons select Portrait, Compare and Point cloud. The Compare divider responds to dragging, tapping and arrow keys. Reduced motion skips the scan, switches views immediately and disables pointer ripples.
- **Work.** Align the links along the bottom. The globe in `images/globe.svg` uses land contours from [Natural Earth](https://www.naturalearthdata.com/downloads/110m-physical-vectors/110m-land/). `assets/js/figures.js` draws the trefoil.
- **Papers.** Homepage rows link to PDFs. IntrinsicEdit also offers an inline comparison of the original and relit kitchen from the paper. The figure loads on request and uses the same range control as the portrait. Archive entries pair `images/publications/` figures with credits, resource links and native abstract disclosures. The search border turns blue on focus. A live status reports matches or suggests another query.
- **Motion.** Keep the portrait as the focal animation. Work illustrations respond to focus and hover. Where supported, a theme change spreads outward from the theme button. With reduced motion, keep all controls usable and change state directly.
- **Sharing.** `images/share.jpg` is a 1200 × 630 browser capture of the custom design using the repository portrait. The likeness comes directly from the photograph.

## Do's and Don'ts

### Do:

- **Do** keep the original portrait available when canvas rendering fails.
- **Do** preserve author order, figure proportions and direct paper links.

### Don't:

- **Don't** put the portrait inside a panel. Its edges fade into the page.
- **Don't** use the dark theme’s lighter link blue behind white button text.
