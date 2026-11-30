# AI Knowledge Base

A self-contained teaching site about how AI works, from the first artificial neuron to today's chatbots and agents. It is made of seven chapters, a picture summary and two hands-on companions. Everything runs in the browser, with no build step, server or external images.

---

## 1. What is in the repository

```
/
├─ README.md                      ← this file
├─ index.html                     ← AI KB home: timeline, chapter rows, glossary, companions
├─ chapters/
│  ├─ 01-can-machines-think.html
│  ├─ 02-winters-and-revival.html
│  ├─ 03-deep-learning-arrives.html
│  ├─ 04-language-and-attention.html
│  ├─ 05-modern-chatbots.html
│  ├─ 06-the-landscape-today.html
│  ├─ 07-ai-in-education.html
│  └─ simplified-ideas.html
├─ act-0/                         ← Companion: Data and Chance (16 chapters, 4 parts)
│  ├─ index.html                  page, header and all styles
│  ├─ core.js                     routing, views, controls, theme and reading level
│  ├─ fx.js                       canvas drawing helpers, scene runtime, thumbnails
│  └─ scenes-f.js                 the 16 animated scenes, their notes and the parts list
└─ explorer/                      ← Companion: Neural Network Explorer (27 chapters, 8 acts)
   ├─ index.html
   ├─ core.js
   ├─ fx.js
   ├─ scenes-a1.js  scenes-a2.js  ← algorithm scenes
   ├─ scenes-m1.js  scenes-m2.js  ← model scenes
   ├─ scenes-new.js               ← later scenes (neuron, activations, loss, embeddings,
                                    dropout, decoding, agent loop, diffusion)
   ├─ order.js                    ← the 8 acts and the chapter order
   └─ content.js                  ← per-chapter notes: idea, story, before/after, formula reading
```

Rename the knowledge base files however you like. Only the links between them (section 3) need to match.

---

## 2. Decisions worth knowing before you review

| Decision | Why |
|---|---|
| **Pictures are embedded in the HTML** as encoded text (`data:image/webp;base64,…`). | Nothing can go missing during upload, and each page works offline as a single file. The cost is very long lines, which are marked `[KB:IMG]` so you can skip them. |
| **No build step, no frameworks.** Plain HTML, CSS and JavaScript. | Anyone can open a file and read it. |
| **The companions are split into files**, while the knowledge base pages are single files. | The companions hold a lot of drawing code; splitting keeps each file readable. |
| **"See it in motion" links on the chapter pages are added by a small script** at the end of each page, not written into the text. | The chapter pages were finished and source-checked before the companions existed. The script attaches the links without touching the checked text. Look for `[KB:LINK companions]`. |
| **No dead code.** Overridden styles and unused functions were removed in the November 2026 cleanup (section 6). | Every rule you read is in use. |

---

## 3. How the pages link together

```
                ┌──────────── AI KB home (index.html) ────────────┐
                │  Chapters ▾ menu · timeline rows · glossary      │
                └──┬──────────────┬──────────────┬────────────────┘
                   │              │              │
          Chapters 01–07    Simplified ideas   Companion resources
                   │              │              │
                   └── "See it in motion" ──►  Act 0  ◄──►  Explorer
                                                 ▲            ▲
                         AI KB ▾ menu in both companions links back to every page
```

- **Chapter pages → companions:** "See it in motion" lines at the end of matching sections and explainers.
- **Glossary → companions:** 29 terms come from the companions, and about 40 chapter terms have a "See it in motion" link.
- **Companions → everything:** the `AI KB ▾` menu in each header.
- **Deep links:** `#chapter-id` opens one companion chapter directly, for example `explorer/#backpropagation` or `act-0/#bayes`.

All links between pages are **relative paths** (for example `../act-0/index.html#bayes`), so the repository works on its own on GitHub Pages or from a local folder. Keep the folder layout from section 1, or the links will break. The published claude.ai addresses are listed in section 7 for reference only.

**Simplified ideas** is added by hand as `chapters/simplified-ideas.html`. If you download it from claude.ai, its own links still point to claude.ai. Replace each address in it with the matching path from section 7.

---

## 4. Review markers

Every important part of every file starts with a comment marker. **Search for `[KB:` to jump through a file.**

| Marker | Marks | Example |
|---|---|---|
| `[KB:SEC name]` | A part of the page (HTML) | `<!-- [KB:SEC header] -->` |
| `[KB:CSS name]` | A block of styles | `/* [KB:CSS header] */` |
| `[KB:JS name]` | A block of script | `/* [KB:JS router] */` |
| `[KB:SCENE id]` | One animated chapter in a companion | `/* [KB:SCENE bayes] */` |
| `[KB:DATA name]` | Data lists: glossary terms, notes, chapter order | `/* [KB:DATA glossary] */` |
| `[KB:LINK name]` | Links between pages | `<!-- [KB:LINK companions] -->` |
| `[KB:IMG name]` | Embedded pictures. **Skip these.** | `/* [KB:IMG illustrations] */` |

**Useful searches**

- `[KB:` → everything marked
- `[KB:CSS` → only style blocks
- `[KB:SCENE` → every companion chapter, in order
- `[KB:LINK` → every cross-link between pages
- `[KB:SCENE bayes]` → one specific chapter

Markers are plain comments. The browser ignores them, and they change nothing on screen.

---

## 5. How to review

### A suggested path

1. **Start with this README** and the map in section 1.
2. **Open one companion's `index.html`.** Read `[KB:SEC header]`, `[KB:CSS tokens]` (the colour system) and `[KB:CSS header]`.
3. **Read its `core.js` from top to bottom.** It is short and drives everything: `[KB:JS router]` → `[KB:JS home-view]` / `[KB:JS chapter-view]` → `[KB:JS start]`.
4. **Pick one scene.** Search `[KB:SCENE` and read one end to end (shape in the next section).
5. **Then the knowledge base pages.** Jump between `[KB:SEC` parts, read the `[KB:JS` blocks near the end, and skip `[KB:IMG]`.

### What a companion scene looks like

```js
{ id, name, short, cap,            // identity and labels
  say, formula, formulaLabel, tips,// text around the demo
  init(S, o),                      // set up state S
  step(S, dt, t, w, h, api),       // advance the animation
  draw(g, w, h, S, t, mini, api),  // paint on the canvas (mini = thumbnail)
  click, drag, controls(host, api) // interaction
}
```

The explorer adds its text from `content.js`, matched by `id`, and its order from `order.js`. Act 0 keeps its notes inside each scene.

### Things worth checking

- **Colours:** only the tokens in `[KB:CSS tokens]`. Red (`--acc`) marks what is active or learning, and nothing else.
- **Crosses:** they sit on two opposite corners (`.xc.tl` top-left, `.xc.br` bottom-right), never floating.
- **Accessibility:** every button has text or an `aria-label`, motion respects `prefers-reduced-motion`, and touch targets are at least 38–44 px on phones.
- **Facts:** the chapter pages list their sources in `[KB:CSS references]` / the References section. All sources were re-checked on 27 October 2026.

---

## 6. Test checklist

Run through this on a phone (about 390 px wide) and on a desktop.

- [ ] **Light and Dark** switch on every page, and the choice carries between pages.
- [ ] **Defaults:** every list opens collapsed, and Act 0 opens on **Surface**.
- [ ] **Surface / Deep (Act 0):** the buttons switch the whole page. "Go deeper" opens one chapter's Deep part and leaves both buttons unselected.
- [ ] **Header:** same layout as the AI KB home. On phones it wraps to two rows, and the `AI KB ▾` menu opens across the screen under the header.
- [ ] **Navigation:** next and previous slide sideways, "All chapters" fades back to the chapter you came from, and the back-to-top button appears after scrolling.
- [ ] **Links:** every `See it in motion`, menu and glossary link opens the right page **and** the right chapter.
- [ ] **Demos:** every companion chapter animates, and its sliders, buttons, taps and drags respond.
- [ ] **Printing** a chapter page hides the header and controls.

**How the November 2026 cleanup was verified**

- **Styles:** for both companions, the computed style of every element was compared before and after the cleanup, in 65–75 page states (every chapter, light and dark, Surface and Deep, menus open, lists expanded) at 390, 760 and 1280 px. Every state matched.
- **Scripts:** every companion chapter was loaded and its controls exercised with no errors.

---

## 7. Page addresses

| Page | Published at | Suggested file |
|---|---|---|
| AI KB home | https://claude.ai/artifact/JohVhi37Mfj7Wyx5Ao1drA | `index.html` |
| 01 Can machines think? | https://claude.ai/artifact/EiSQmuwLT5HvADjqGSpiV5 | `chapters/01-can-machines-think.html` |
| 02 Winters and revival | https://claude.ai/artifact/5wks86dKyU4Xk4WiAeAYMJ | `chapters/02-winters-and-revival.html` |
| 03 Deep learning arrives | https://claude.ai/artifact/86cDjxQS41RFTgY7AxjtS1 | `chapters/03-deep-learning-arrives.html` |
| 04 Language and attention | https://claude.ai/artifact/85BNt1fxEUery22mqYYWgJ | `chapters/04-language-and-attention.html` |
| 05 Modern chatbots | https://claude.ai/artifact/JkUHZp4gtoaxYRodKJKvU4 | `chapters/05-modern-chatbots.html` |
| 06 The landscape today | https://claude.ai/artifact/FiqZNptbYBog4SE9haLeTi | `chapters/06-the-landscape-today.html` |
| 07 AI in education | https://claude.ai/artifact/Jk7FaJC2pkSGcPLMZUzjbn | `chapters/07-ai-in-education.html` |
| Simplified ideas | https://claude.ai/artifact/AybFWaFqUUeotAhzmHH3Jr | `chapters/simplified-ideas.html` |
| Act 0 · Data and chance | https://claude.ai/artifact/2s2MMTraMLvkPQXs4BC3kZ | `act-0/index.html` |
| Neural network explorer | https://claude.ai/artifact/Uv9VcKpt8Bha11Atk9HNQX | `explorer/index.html` |

---

## 8. House rules for future changes

1. **Mark new parts.** Every new section, style block, script block, scene or data list gets a `[KB:…]` marker.
2. **Edit, don't stack.** Change the existing rule instead of adding an override at the bottom.
3. **Remove what you replace.** No commented-out code and no unused functions.
4. **Use the tokens.** Take colours and fonts from `[KB:CSS tokens]`, never hard-coded values.
5. **Keep the header identical** across all pages: same metrics, same menu behaviour, same Light/Dark switch.
