---
name: stick-figure-canvas
description: Write scenes.js for the zero-install Canvas stick-figure engine from an MP3, SRT and lyrics or script.
---
# Task
Input: the MP3 (or its length), the SRT, the lyrics or script. Output: ONE complete `scenes.js`, nothing else. Do not edit engine.js or index.html.
If you cannot hear the audio, take all timing from the SRT and say nothing about the music's beat.


## Visual & Motion Style Reference (`reference-style.mp4` & Shot Sheet)
Every generated `scenes.js` file MUST replicate the exact visual style, character proportions, and motion pacing demonstrated in:
- **`reference-style.mp4`** (motion rhythm, camera zoom speed, subtle idle bobbing, lip-sync cadence, and scene transition timing)
- **`Exact character & video style ref first_30_seconds_shot_sheet.jpg`** (moody dark sets, warm spotlight cones, round white heads with thick dark outlines, outfits, and bottom-centered captions)
- **User-Attached Overrides:** If the user attaches extra reference videos or screenshots in the chat, adopt their specific scene choreography and mood while preserving this engine's character rig and drawing syntax.


## Story rules
- Act out every idea with characters, props, light and camera. It must read with the sound off.
- Keep subtitles as the only always-on text. Use `sc.title` sparingly for a clean chapter/header overlay when the script calls for one; avoid fact cards, chips, floating labels and stamps.
- In-scene text belongs on a relevant prop (for example a door sign, phone, scroll, book, card or monitor), one short piece at a time.
- Hook (0-3 s), problem, twist, payoff, closing question or turn. One hero, at most two others.
- Original characters: one costume colour plus one hair or hat detail each, kept fixed. Never copy a channel or a known character.
- Facts must be checked against a primary source; never invent statistics.
- Actively invent custom props, environments, accessories, held items and effects to illustrate the specific objects, settings and actions in `script.txt` or `lyrics.txt` and the `.srt`; do not force a scene to use only the presets below.
- Match the reference with `INK = '#16161d'`, thick dark-ink outlines (usually `5–7` canvas units), rounded shapes and the engine's `path`, `oval`, `box`, `words` and `light` helpers. Keep custom drawings coherent with the white-headed stick-figure rig and moody lighting.

## Timing
- Cut every 2.5-4 s, on SRT cue starts. Scenes are back to back with no gaps and cover the whole audio.
- Actions land on the word: start them 0.1 s early. In instrumental gaps, keep something moving.
- Shot order: wide, object, medium, close-up, acted-out idea, payoff, close-up.

## Format
`window.STORYBOARD = { partSeconds:60, chunk:true, subtitles:[{start,end,text}], scenes:[...] }`
(`subtitles` is only a fallback when no SRT is loaded.)

Scene: `{ start, end, bg, camera:{z0,z1,fx,fy}, light:{x,y,tx,spread,color}, weather, shake:[seconds], dip, title, effect, actors:[], props:[] }`
- `bg`: built-in `stage`, `street`, `room`, `park`, `office`, `temple`, `ship`, `void`, or any library background preset below; or a custom `(ctx, W, H, G, t) => { ... }` Canvas 2D function for a script-specific setting, sky, map, architecture or other environment.
- weather: dust (default), rain, confetti
- camera: one slow push, z 1.00 to 1.14; fx, fy are fractions
- light color: 6-digit hex; one light per scene
- dip: true = 2 black frames before a reveal
- `light` adds the built-in motivated spotlight. Add custom light shapes in `bg` or `effect` when the story needs more lighting.
- `title`: optional string or `{text, color, size, x, y}` chapter/header overlay. `x` is a width fraction; `y` is a canvas coordinate. Keep it short and legible.
- `effect`: optional `(ctx, t, W, H) => { ... }` custom effect, or one of the library string presets: `embers`, `snow`, `speedLines`, `vignette`, `flash`, `glitch`, `shockwave`.

Actor: `{ x, y, scale, facing, coat, hair, hairColor, hat, hatColor, hatBand, hood, hoodColor, crown, crownColor, aura, customAccessory, hold, holdColor, holdCustom, scarf, glasses, labCoat, mood, look:[px,px], armL, armR, elbowL, elbowR, headTilt, sweat }`
- hair: tuft, bun, short, long, none. hat: cap, beanie, tophat; `hatBand` colors the tophat band. `hood`, `crown` and `aura` add a hood, crown and `'#hex'` glow.
- `customAccessory: (ctx, hy) => { ... }` draws any custom hat, mask, halo or wearable in the character's local coordinates; `hy` is the head center's y coordinate. `holdCustom: (ctx) => { ... }` draws a custom item at the character's right hand. Use the `ctx` argument and save/restore context state if changing it.
- mood: neutral, worried, sly, happy, surprised, sad, angry
- arms: degrees from hanging, positive = forward. facing: 1 right, -1 left
- A changing x makes the figure walk.

Prop: `{ type, x, y, scale, at, color, text, open, flip, progress, front }`
- Built-in types: `mobile` (glowing screen; `phone` remains an alias), `pen`, `pencil`, `inkwell`, `book` (typewriter text with `progress` 0-1), `notebook`, `scroll`, `card` (`symbol:'heart'|'star'`), `coffee`, `food`, `cane`, `revolver`, `sword`, `coin`, `wallet`, `mic`, `orb`, `magnifyingGlass`, `chair`, `table`, `desk`, `bookshelf`, `bed`, `throne`, `door` (`open` 0-1), `window`, `lamp`, `streetlamp`, `clock`, `monitor`, `sun`, `moon`, `bloodMoon`, `cloud`, `tree`, `mountain`, `candle`, `lightning`, `custom`. `at` = pop-in second. Most furniture is grounded at its base. Props can also be held with `hold:'mobile'` etc.
- Make unlimited story-specific props with `{type:'custom', draw:(ctx,o)=>{ ... }}`. The engine calls `draw` in the prop's translated/scaled coordinate system; `o` contains the scene prop fields and current time `o.t`. Use Canvas 2D vector drawing and the `path`, `oval`, `box`, `words` and `light` helpers for the reference style.
- `sc.bg` custom functions receive `(ctx, W, H, G, t)`; `sc.effect` receives `(ctx, t, W, H)`. These hooks can draw custom sets, weather, particles, atmospheric effects or motivated light.

## Keyframes
Any actor value, and prop x, y, scale, open, text, color, progress: `[[second,value],...]`, using absolute seconds. Numbers ease; text switches.

## Reusable library cheat sheet
`index.html` loads `library.js` before the engine. It exposes `window.STICKMAN_LIB`; all features below are optional and additive, so legacy `scenes.js` files continue to work unchanged.

- **Character templates** — set `character:'protagonist'|'scholar'|'noble'|'captain'|'worker'|'mystic'|'crowd'` on an actor. Templates provide coat, hair, hats, glasses, scarf, tie, hood/crown, lab coat and/or aura as appropriate. Any actor field overrides its template. Supported hat names: `tophat`, `cap`, `beanie`; `hood:true`, `crown:true`, `glasses:true`, `scarf:'#hex'`, `tie:'#hex'`, and `aura:'#hex'` are independently available.
- **Expressions** — `mood` supports `neutral`, `happy`, `laughing`, `sad`, `crying`, `angry`, `furious`, `worried`, `scared`, `terrified`, `surprised`, `shocked`, `sly`, `thinking`, `confused`, `sleeping`, and `dead`. Mood keyframes smoothly interpolate facial features. The rig adds timed blinks, pupil changes, blush, tears/sweat, and anger marks where appropriate.
- **Actions** — Base: `idle`, `walk`, `run`, `talk`, `eat`, `drink`, `type`, `write`. Fantasy/action: `slash`, `block`, `castSpell`, `powerUp`, `kneel`. Tech/news/finance: `checkPhone`, `present`. History/war/geopolitics: `march`, `salute`, `speech`. Slice-of-life/travel: `drive`, `slump`, `wave`, `jump`. Two-character: `handshake`, `highFive`, `clash`, `backToBack`, `whisper`. Actions can be keyframed, for example `action:[[0,'walk'],[3,'thinking'],[6,'talk']]` (pose names are also accepted). Idle breathes; talk moves the mouth and gestures; eat/drink bring a hand toward the face; type alternates hands; write animates the writing arm. `walk`/`run` can replace old x-motion-driven walking when explicitly set.
- **Poses** — `pose:'thinking'|'scared'|'point'|'armsCrossed'|'handsUp'|'headache'|'sit'|'bow'`, also keyframeable. Thinking/scared supply matching gaze or facial cues; scared trembles and sweats; sit bends the legs (place a `chair` prop beneath the actor).
- **Complete prop registry** — Legacy: `mobile`, `phone` (alias), `pen`, `pencil`, `inkwell`, `book`, `notebook`, `scroll`, `card`, `coffee`, `food`, `cane`, `revolver`, `sword`, `coin`, `wallet`, `mic`, `orb`, `magnifyingGlass`, `monitor`, `chair`, `table`, `desk`, `bookshelf`, `bed`, `throne`, `door`, `window`, `lamp`, `streetlamp`, `clock`, `sun`, `moon`, `bloodMoon`, `cloud`, `tree`, `mountain`, `candle`, `lightning`. Fantasy/action: `dagger`, `spear`, `shield`, `staff`, `potion`, `portal`, `treasureChest`, `systemWindow`, `constellationStar`. Tech/finance/news: `laptop`, `tv`, `camera`, `microphoneStand`, `headphones`, `serverRack`, `rocket`, `chart`, `briefcase`, `newspaper`. History/war/geopolitics: `globe`, `mapScroll`, `flag`, `cannon`, `crown`, `scales`, `torch`, `compass`. Slice-of-life/travel: `car`, `train`, `bus`, `bicycle`, `umbrella`, `backpack`, `guitar`, `suitcase`, `plate`, plus legacy `coffee`. Props work in `scene.props` (`{type,x,y,scale,...}`) and with actor `hold:'propName'`.
- **Prop options** — `holdColor` tint, `progress` reveal, `open` for door, `flip` for card animation, `text` for labels/UI/newspaper/tv/text props, `title` and `text` for `systemWindow`, `trend:'up'|'down'` for `chart`, `color` for `tv`, `flag`, and other colored props, `symbol:'heart'|'star'` for card faces.
- **Library backgrounds** — Fantasy/action: `ruins`, `dungeon`, `starryAbyss`. Tech/finance/news: `newsroom`, `lab`, `cyberGrid`. History/war/geopolitics: `throneRoom`, `battlefield`, `library`. Slice-of-life/travel: `subway`, `cafe`, `classroom`, `beach`.
- **Scene effect presets** — `embers`, `snow`, `speedLines`, `vignette`, `flash`, `glitch`, `shockwave`. String effects are additive alongside custom `effect(ctx,t,W,H)` functions.
- **Lighting presets** — `light:'spotlight'|'bloodMoon'|'candlelight'|'screen'|'divine'|'noir'` selects a motivated cone, glow and atmosphere. Existing custom object lights (`{x,y,tx,spread,color}`) are unchanged; use a 6-digit hex color for custom lights.
- **Style** — library art uses `INK='#16161d'`, `SKIN='#fbfbf8'`, rounded vector shapes and dark outlines generally 4–8 units wide. Presets are starting points: keep character designs consistent and add script-specific custom art whenever the story requires it.

## Layout
x is 0-1 across the width; y is a fraction of height added to the ground line (negative = up).
16:9: hero x .15-.3, second character .75-.85, set in the middle. scale 1.8 wide, 2.6 medium, 3.2 close.
9:16: the same file renders vertically, so for vertical videos keep x within .2-.8, scale 1.4-2.2, at most two characters. Any actor or prop can take `tall:{x,y,scale}`, used only in 9:16 (three doors: x .2, .5, .8, scale .75).

## Check before answering
Valid JavaScript; no gaps or overlaps; only the names listed above.
