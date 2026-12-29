# Reference libraries: what they do and the bar we must beat

Sources: uipeak.io (live demo plus a screenshot of its grid; the grid loads lazily), cult-ui.com (llms.txt, ~130 items; Dynamic Island docs read in full), animate-ui.com (llms.txt, ~100 items).
Not done: no interaction testing and no code read. Study patterns only; never copy code or designs.

---

## 1. UI Peak: "Interfaces you can feel"
**Positioning:** shaders, springs and physics. Small catalogue, very high polish. Mostly Pro.

**Seen:** Switch (Light, Gravity), Segmented (Dots/Lines/Mesh), Range slider, Hold to Confirm, Stepper (− 1…5 +), Magnetic Smear, Fire Cursor, Web Loader, Glass Tab Bar, Smart Field (inline validation check), Carousel (numbered cards, round arrows), Dialog, Toast (pill), Action Button (Saving fill → Save changes), Segmented/Tabs in 3 styles (solid pill, outline pill, underline), Password field (eye toggle with a morphing icon).

**What makes it feel premium**
- Every control has a **physical metaphor**: gravity, hold-to-fill, liquid glass, smear.
- **One component, several styles**: each control ships in solid, outline and underline.
- **State transitions are the feature**: idle → loading → success inside one button.
- Light theme, soft shadows, generous radius, tiny caps-mono category labels.
- The homepage is a **live playground**: you try components before you read docs.

## 2. Cult UI: shadcn registry, motion-rich, niche
**Positioning:** ~130 copy-paste shadcn items: components, illustrations, heroes, mockups.

**Families worth noting**
- **Halo system** (one visual language across 15 parts): Badge, Button, Card, Dropzone, Field, Input, Notification, Progress, Search, Segmented, Select, Switch, Tabs, Toast, Toggle Group. Gradient rim, frosted fill, staggered label, loading state.
- **Border Beam family**: Button, Card, Input.
- **Morphing surfaces**: Dynamic Island (14 size presets, scheduled animation queue, `useDynamicIslandSize`), Expandable, Expandable Screen, Floating Panel, Popover, Popover Form, Morph Surface, Family Button/Drawer.
- **Device mockups**: iPhone 17 Pro, Watch Ultra, Pro Display XDR, Keyboard, Browser Window, Mac Screen.
- **Shader heroes** (Paper Design WebGL): Color Panels, Dithering, Heatmap, Liquid Metal, Radial Gradient; Fluted Glass, Lens Blur, AI Blob Warp.
- **SVG illustrations for SaaS**: Gateway/route/endpoint diagrams, Circuit Board, Globe, Graph, Cursor, Comment Bubble, Security Checkpoint.
- **AI UI**: Prompt Composer, Prompt Library, AI Instructions, Agent Suggest Card Stack.
- **Product widgets**: Kanban, Sortable List, Feature Voting, Polls, Timer, Color Picker, Onboarding, Wizard, Intro Disclosure, Terminal Animation, Code Block, Copy Button.
- **Marketing**: Feature Carousel, Feature Sticky Section, Tabs Illustration, Logo Carousel, Tweet Grid, Marketing Hero Analytics.
- **Text**: Text Animate (presets), Typewriter, Gradient Heading (CVA), Pixel Heading, Rolling Number, Text GIF.
- **Texture/backgrounds**: Fractal Dot Grid, Grid Beam (with a headless hook), Stripe Guides, Texture Overlay, SVG Bands, Edge Blur, Distorted Glass.

**Docs pattern:** preview/code tabs, an "inspiration" credit, install via `@cult-ui/name`, Usage, Anatomy, presets table, API tables, Best Practices, `.md` per page plus llms.txt and an MCP server.

## 3. Animate UI: animated primitives
**Positioning:** animated **drop-in replacements** for Radix, Base UI and React Aria primitives (same API), plus their own effects. React and Vue.

**Primitives (×3 backends):** Accordion, Alert Dialog, Checkbox, Collapsible, Combobox, Context Menu, Dialog, Drawer, Dropdown, Hover Card, Menubar, Navigation Menu, Pagination (outline slides between pages), Popover, Preview Link Card, Progress, **Questionnaire** (slides between questions while height glides), Radio, Select, Sheet, **Sidebar** (one gliding highlight, collapses on one curve), Slider, Switch, Tabs, Toast, Toggle, Toggle Group, Tooltip.

**Own primitives (partial list):** Auto Height, Avatar Group (hovered rises, tooltip glides), Blur/Fade/Effect entrances, Bottom Navigation (shrinks/hides on scroll), Button (press), Carousel (embla drop-in), Click effects (ring, ripple, crosshair, burst, particles), Code Block (types itself), Copy Button, Counting Number, Cursor plus label, Flip Button, GitHub Stars, Gradient Text, Highlight Text, Highlight (gliding background), Icon Button (particle burst), Image Zoom, Input OTP (pop-in, staggered paste), Liquid Button, Magnetic.

**Pattern:** a **shared "gliding highlight"** primitive reused in tabs, sidebar, pagination, avatar group and toggle group. Also **drop-in API compatibility** (input-otp, embla, vaul) so adoption costs nothing.

---

## 4. What the best of all three do (our bar)

1. **Systems, not one-offs.** Halo (Cult) and the gliding highlight (Animate UI) give one visual language across many parts. We need the same: one "rim/beam", one "glide", one "morph" primitive reused everywhere.
2. **Variants plus styles per component.** At least 3 styles (solid, outline, ghost/underline) and 2–4 animation presets.
3. **State choreography.** Loading → success → error inside the component (buttons, inputs, toasts, uploads).
4. **Morphing surfaces.** Button → panel, card → full screen, island-style presets with a queue.
5. **Physical feel.** Springs, hold-to-confirm, drag momentum, magnetic, gravity. Touch parity.
6. **Drop-in compatibility.** Same API as Radix/Base UI/embla/vaul/input-otp where we wrap them.
7. **Headless hooks** alongside components (`useGridBeam`, `useDynamicIslandSize`, `useTimer`).
8. **Docs that sell:** live playground homepage, preview/code tabs, presets tables, anatomy, best practices, `.md` per page, llms.txt and MCP.
9. **Accessibility and reduced motion** stated per component (Animate UI and Cult both do this).

## 5. Where we can beat them
- **Dashboard depth:** none of them ships a full Data Table, Charts, Calendar or Date Picker at our level. That's our moat; keep pushing it.
- **One cohesive dark brand** across landing, dashboard and sections. Cult is eclectic; UI Peak is tiny.
- **Performance and fallbacks:** off-screen pause, seeded randomness, quality levels (U0 hooks). The others rarely document cost.
- **Sections and templates** built from our own primitives, so Pro blocks are consistent.

## 6. Per-component revamp template (use for each one)
For component X, before building:
1. List every feature X has in UI Peak, Cult UI, Animate UI, Magic UI, Aceternity, Motion Primitives.
2. Union of features → must-have list; pick 1–2 ideas nobody has.
3. Styles (≥3), animation presets (≥2–4), sizes, states (idle/hover/active/loading/success/error/disabled).
4. API: compound parts, controlled and uncontrolled, `asChild`, drop-in compatibility if it wraps a library.
5. Headless hook if the behaviour is reusable.
6. A11y, reduced motion, touch, RTL, off-screen pause, SSR safety.
7. Docs: playground, preview/code, presets table, anatomy, API, best practices.

## 7. Gaps vs. references (candidates to add)
Switch, Segmented / Toggle Group, Slider/Range, Hold to Confirm, Input OTP, Password field, Smart Field, Action Button (stateful), Copy Button, Code Block (typing), Dynamic Island, Morphing Popover / Floating Panel, Expandable card, Drawer, Sheet, Dropdown, Context Menu, Select, Checkbox/Radio, Avatar Group, Bottom Navigation, Carousel (3D, numbered), Device mockups, Shader hero backgrounds, Click effects, Cursor, Image Zoom, Kanban, Sortable List, Timer, Color Picker, Questionnaire / Onboarding wizard, Terminal Animation, Prompt Composer (AI UI).

---

## 8. Second review (deeper notes)

**UI Peak:** 19 components; most cards show two style skins side by side. Tiny state stories: Saving fill, eye that closes, field check, hand-drawn wobble outline, glass tab bar with a lens. "N copies" social proof and Pro badges per card.

**Cult UI:** ~140 items, organised by use case (AI, Workspace, Onboarding, Illustrations, Mockups). Ships MCP, llms.txt and skills. Some pages are thin (Halo Toast is a Sonner wrapper).

**Animate UI (best docs):** a written motion philosophy: exits are quicker than entrances, transform/opacity only, interruptible, no motion on keyboard navigation. A global tempo provider. Every page has Animation, How it works, an API table with `transition` and `exitTransition`, and a reduced-motion description.
- **Input OTP:** typed char grows in; paste staggers; the focus ring glides between slots; backspace shrinks out; clear cascades last-to-first; completion runs a wave. Each has its own reduced-motion fallback.
- **Toast:** stack unfolds on hover with stagger; swipe-dismiss with rubber-banding; icons draw by type (error also shakes); `toast.promise` spinner morphs to check while height glides; remaining-time bar pauses on hover; anchored and top-edge placement; reduced-motion version.

**motion-primitives:** Text Effect per char/word/line, presets, custom variants, delay, trigger, exit, speed, `as`, `onAnimationComplete`. Flexible, light on states and docs.

### Bar for "fully featured"
- [ ] Every state animated: idle, hover, press, focus, loading, success, error, disabled, empty, exit, interrupted
- [ ] Style skins (filled, outline, glass, minimal) on one behaviour
- [ ] Interruptible motion (retargets, never restarts)
- [ ] Imperative API alongside declarative (`toast.promise`, `setSize`)
- [ ] Documented motion spec plus per-effect reduced-motion behaviour
- [ ] Composable anatomy (Provider, Root, parts)
- [ ] Realistic demos, no lorem ipsum
- [ ] A few "wow" hooks (liquid glass, smear, shader backgrounds)
- [ ] Distribution: CLI, MCP, llms.txt, skills
- [ ] Global tempo/motion provider; exits faster than entrances; no motion on keyboard nav

---

## 9. Animate UI button pages (studied: Click, Icon Button, Flip Button)

**Click (effect primitive):** variants ring, ripple, **crosshair**, burst, particles. Props: `variant`, `color`, `size` (100), `duration` (400 ms), `scope` (a ref: effect plays for clicks inside that area; without it, page-wide), `disabled`. Plays on **pointer up**, in a **fixed layer that never catches the pointer**; every click gets its own effect; particles start staggered. Reduced motion: none.

**Icon Button:** particles burst from a chosen **side** (`side`, `sideOffset`, `align`, `alignOffset`), `count` 6, `radius` 30, `spread` 360°, `duration` 0.8 s, stagger 50 ms; a click mid-burst restarts it. Like demo: scale keyframes [1, 1.3, 1] on like, [1, 0.85, 1] on unlike (unlike gets its own motion). Press = `tapScale` 0.97 on spring (550/30); `hoverScale` optional. `useIconButton()` exposes burst count. A global `<AnimateUIProvider tempo>` paces springs.

**Flip Button:** `FlipButtonFront` / `FlipButtonBack` parts; on hover the front rotates 90° away while the back rotates in `from` top/bottom/left/right on a bouncy spring (280/20) that overshoots. Faces share one grid cell, so the button takes the larger face's size. Reduced motion: crossfade. `useFlipButton()` hook.

### What to adopt
- [ ] Click effects: add **crosshair**; `color`, `size`, `duration` props; play on pointer up; a standalone `<ClickEffect scope>` for any area, not only buttons.
- [ ] Particles: `side`, `align`, `count`, `radius`, `spread`, stagger; restart on re-click.
- [ ] Toggles animate **both directions** differently (like ≠ unlike).
- [ ] `tapScale` / `hoverScale` / `transition` props on AnimatedButton (today press is fixed at 0.97).
- [ ] A `<ButtonsProvider tempo>` (global speed multiplier for all springs/durations).
- [ ] New: **Flip Button** (front/back faces, 4 directions, grid-cell sizing).
- [ ] Docs: every page gets "Animation" (exact timings) and "Reduced motion" sections, and a live props panel (their demos expose variant/size/duration controls).
