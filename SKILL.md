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

Scene: `{ start, end, bg, camera, light, weather, timeOfDay, shake:[seconds], dip, title, effect, actors:[], props:[], environment:[], interactions:[] }`
- `bg`: built-in `stage`, `street`, `room`, `park`, `office`, `temple`, `ship`, `void`, or any library background preset below; or a custom `(ctx, W, H, G, t) => { ... }` Canvas 2D function for a script-specific setting, sky, map, architecture or other environment.
- weather: `dust` (default), `rain`, `confetti`, `clear`, `snow`, `wind`, `sakura`
- `timeOfDay`: `day`, `sunset`, or `night`
- camera: legacy `{z0,z1,fx,fy}` remains supported; new camera can set `zoom`, `focusActor`, `panX`, `panY`, `shake`, and `splitScreen`
- light color: 6-digit hex; one light per scene
- dip: true = 2 black frames before a reveal
- `light` adds the built-in motivated spotlight. Add custom light shapes in `bg` or `effect` when the story needs more lighting.
- `title`: optional string or `{text, color, size, x, y}` chapter/header overlay. `x` is a width fraction; `y` is a canvas coordinate. Keep it short and legible.
- `effect`: optional `(ctx, t, W, H) => { ... }` custom effect, or one of the library string presets: `embers`, `snow`, `speedLines`, `vignette`, `flash`, `glitch`, `shockwave`.

Actor: `{ id, x, y, scale, size, depth, depthFrom, depthTo, facing, bodyAngle, lookAt, eyes, mouth, emote, emoteText, preset, build, skinColor, inkColor, hair, hairColor, outfit, outfitColor, accentColor, eyewear, facialHair, faceMark, hat, hatColor, backGear, coat, hold, holdColor, holdCustom, mood, armL, armR, elbowL, elbowR, headTilt }`
- Legacy hair values `tuft`, `short`, `long`, and `bun` remain supported; omitted hair keeps the original tuft, while `hair:'none'` removes it. `character` templates remain available and `preset` selects a new wardrobe archetype; an actor's own fields override both.
- `hat` includes `tophat` (legacy), `cap`, `beanie`, `crown`, `helmet`, `hood`, `headband`, `horns`, and `halo`; `hatColor`, `hatBand`, `hoodColor`, `crownColor`, and `aura` customize existing accessories.
- `customAccessory: (ctx, hy) => { ... }` draws any custom hat, mask, halo or wearable in the character's local coordinates; `hy` is the head center's y coordinate. `holdCustom: (ctx) => { ... }` draws a custom item at the character's right hand. Use the `ctx` argument and save/restore context state if changing it.
- mood: neutral, worried, sly, happy, surprised, sad, angry
- `bodyAngle`: degrees; `0` upright, `-90` or `90` horizontal. `lookAt` accepts another actor's `id`, `camera`, `up`, or `down`.
- `eyes`: `normal`, `happy`, `angry`, `sad`, `shocked`, `closed`, `deadpan`, `sparkle`; `mouth`: `neutral`, `talk`, `smile`, `frown`, `gasp`, `yawn`, `grit`.
- `emote`: `zzz`, `idea`, `question`, `exclamation`, `anger`, `heart`, `music`, `thought`; optional `emoteText` adds a short label.
- Sizing/depth: `size` presets map to scale multipliers below; `depth`/`z` is `0` foreground to `1` horizon. `depthFrom`/`depthTo` animate distance over the scene. When a new sizing/depth/camera mode is used, omitted scale defaults to `1.0`; older scenes retain their historical defaults.
- arms: degrees from hanging, positive = forward. facing: 1 right, -1 left
- A changing x makes the figure walk.

### Character design & wardrobe

Character design layers are optional; plain stickmen retain the classic rig. Hair, clothing, accessories, and their strokes follow `bodyAngle`, `scale`, `size`, and `depth`. `skinColor` and `inkColor` default to `#fbfbf8` and `#16161d`. Outfit color uses `outfitColor` (or legacy `coat`); `accentColor` colors outfit details.

| Field | Presets |
|---|---|
| `hair` | `none`, `spiky`, `messy`, `parted`, `curly`, `buzz`, `mohawk`, `bob`, `longStraight`, `ponytail`, `twinTails`, `bun`, `braid`; legacy `tuft`, `short`, `long` remain valid |
| `outfit` | `none`, `casual`, `hoodie`, `suit`, `schoolUniform`, `labCoat`, `pajamas`, `trenchCoat`, `armor`, `cape`, `robe`, `military`, `kingRobe` |
| `build` | `slim`, `athletic`, `stocky`, `muscular` |
| `eyewear` | `none`, `glasses`, `sunglasses`, `monocle`, `eyepatch`, `visor` |
| `facialHair` | `none`, `mustache`, `beard`, `goatee` |
| `faceMark` | `none`, `scar`, `blush`, `bandaid` |
| `hat` | `none`, `cap`, `beanie`, `crown`, `helmet`, `hood`, `headband`, `horns`, `halo`; legacy `tophat` remains valid |
| `backGear` | `none`, `backpack`, `swordSheath`, `wings` |
| `preset` | `readerHero`, `regressor`, `businessman`, `student`, `scientist`, `knight`, `wizard`, `king`, `detective`, `ninja` |

Example: `{ id:'hero', x:.4, preset:'knight', outfitColor:'#586577', hair:'none', backGear:'wings' }`. A preset supplies defaults only; explicit actor fields take precedence.

Prop: `{ type, x, y, scale, size, depth, depthFrom, depthTo, heightScale, floors, at, color, text, open, flip, progress, front }`
- Built-in types: `mobile` (glowing screen; `phone` remains an alias), `pen`, `pencil`, `inkwell`, `book` (typewriter text with `progress` 0-1), `notebook`, `scroll`, `card` (`symbol:'heart'|'star'`), `coffee`, `food`, `cane`, `revolver`, `sword`, `coin`, `wallet`, `mic`, `orb`, `magnifyingGlass`, `chair`, `table`, `desk`, `bookshelf`, `bed`, `throne`, `door` (`open` 0-1), `window`, `lamp`, `streetlamp`, `clock`, `monitor`, `sun`, `moon`, `bloodMoon`, `cloud`, `tree`, `mountain`, `candle`, `lightning`, `custom`. `at` = pop-in second. Most furniture is grounded at its base. Props can also be held with `hold:'mobile'` etc.
- Make unlimited story-specific props with `{type:'custom', draw:(ctx,o)=>{ ... }}`. The engine calls `draw` in the prop's translated/scaled coordinate system; `o` contains the scene prop fields and current time `o.t`. Use Canvas 2D vector drawing and the `path`, `oval`, `box`, `words` and `light` helpers for the reference style.
- `sc.bg` custom functions receive `(ctx, W, H, G, t)`; `sc.effect` receives `(ctx, t, W, H)`. These hooks can draw custom sets, weather, particles, atmospheric effects or motivated light.
- `environment` (or `landmarks`) accepts prop-like set elements and participates in depth sorting. `building` and `landmark` props support `floors:2..12`, `heightScale`, `size`, `scale`, and `depth`. `depthHaze:false` disables distance haze.

### New scene helpers
Use the library helper wrappers when constructing scenes. They preserve the normal storyboard format while adding fluent `sc.interact(...)` and `sc.camera(...)` methods:
```js
const sc = STICKMAN_LIB.withCamera(STICKMAN_LIB.withInteractions({
  start: 0, end: 4, actors: [{id:'a',x:.35}, {id:'b',x:.65}]
}));
sc.interact('a', 'b', 'handshake', { spacing: 1 });
sc.camera({ zoom: 1.2, focusActor: 'a', panX: 0, panY: -.05, shake: 0, splitScreen: false });
```
Equivalent data can be supplied as `interactions:[{actorA:'a',actorB:'b',type:'hug',options:{}}]`. `camera` also accepts the existing `{z0,z1,fx,fy}` fields.

| Cheat sheet | Names / values |
|---|---|
| New actions | `stand`, `standAlert`, `standSlouch`, `lay`, `laySide`, `sleep`, `wakeUp`, `faint`, `sneak`, `stretch`, `cry`, `laugh`, `shrug`, `nod`, `shakeHead`, `carry`, `push`, `fall` |
| New poses | `stand`, `standAlert`, `standSlouch`, `lay`, `laySide`, `sleep`, `wakeUp`, `faint`, `sneak` |
| Paired interactions | `handshake`, `highFive`, `hug`, `shoulderPat`, `whisper`, `toast`, `handItem`, `swordClash`, `punchBlock`, `pushShove`, `argue`, `helpUp`, `carryPerson`, `comfort`, `backToBack` |
| Size presets | `tiny:.45`, `child:.68`, `teen:.88`, `adult:1`, `tall:1.18`, `giant:1.85` |
| New home/medical props | `pillow`, `couch`, `alarmClock`, `wardrobe`, `mirror`, `stairs`, `hospitalBed`, `ivStand`, `building`, `landmark` |
| New home backgrounds | `bedroom`, `livingRoom`, `kitchen`, `hospital`, `rooftop` |
| Weather | `clear`, `rain`, `snow`, `wind`, `sakura` (also legacy `dust`, `confetti`) |
| Emotes | `zzz`, `idea`, `question`, `exclamation`, `anger`, `heart`, `music`, `thought` |
| Eyes / mouth | Eyes: `normal`, `happy`, `angry`, `sad`, `shocked`, `closed`, `deadpan`, `sparkle`; mouth: `neutral`, `talk`, `smile`, `frown`, `gasp`, `yawn`, `grit` |
| Camera options | `zoom`, `focusActor`, `panX`, `panY`, `shake`, `splitScreen` |
| Depth fields | `depth`/`z`, `depthFrom`, `depthTo`, `depthHaze`; buildings also use `floors` and `heightScale` |

## Keyframes
Any actor value, and prop x, y, scale, open, text, color, progress: `[[second,value],...]`, using absolute seconds. Numbers ease; text switches.

## Reusable library cheat sheet
`index.html` loads `library.js` before the engine. It exposes `window.STICKMAN_LIB`; all features below are optional and additive, so legacy `scenes.js` files continue to work unchanged.

- **Character templates** — set `character:'protagonist'|'scholar'|'noble'|'captain'|'worker'|'mystic'|'crowd'` on an actor. Templates provide coat, hair, hats, glasses, scarf, tie, hood/crown, lab coat and/or aura as appropriate. Any actor field overrides its template. Supported hat names: `tophat`, `cap`, `beanie`; `hood:true`, `crown:true`, `glasses:true`, `scarf:'#hex'`, `tie:'#hex'`, and `aura:'#hex'` are independently available.
- **Expressions** — `mood` supports `neutral`, `happy`, `laughing`, `sad`, `crying`, `angry`, `furious`, `worried`, `scared`, `terrified`, `surprised`, `shocked`, `sly`, `thinking`, `confused`, `sleeping`, and `dead`. Mood keyframes smoothly interpolate facial features. The rig adds timed blinks, pupil changes, blush, tears/sweat, and anger marks where appropriate.
- **Actions** — `idle`, `walk`, `run`, `talk`, `eat`, `drink`, `type`, `write`, `slash`, `block`, `castSpell`, `powerUp`, `kneel`, `checkPhone`, `present`, `march`, `salute`, `speech`, `drive`, `slump`, `wave`, `jump`, `handshake`, `highFive`, `clash`, `backToBack`, `whisper`, `stretch`, `cry`, `laugh`, `shrug`, `nod`, `shakeHead`, `carry`, `push`, `fall`. Actions can be keyframed; all are optional additions.
- **Poses** — `thinking`, `scared`, `point`, `armsCrossed`, `handsUp`, `headache`, `sit`, `bow`, `stand`, `standAlert`, `standSlouch`, `lay`, `laySide`, `sleep`, `wakeUp`, `faint`, `sneak`. Horizontal stances use `bodyAngle`; `sleep` adds closed eyes, breathing and Zzz; `wakeUp` eases from horizontal to seated/upright.
- **Paired interactions (`INTERACTIONS`)** — `handshake`, `highFive`, `hug`, `shoulderPat`, `whisper`, `toast`, `handItem`, `swordClash`, `punchBlock`, `pushShove`, `argue`, `helpUp`, `carryPerson`, `comfort`, `backToBack`. `sc.interact(actorA,actorB,type,options)` aligns the pair, synchronizes poses and draws contact VFX. Give actors stable `id` values. For `handItem`, set `options.prop` (for example `phone`, `scroll`, `sword`, or `briefcase`).
- **Sizing & perspective** — `size` values: `tiny` .45, `child` .68, `teen` .88, `adult` 1.0, `tall` 1.18, `giant` 1.85. Numeric `scale` multiplies geometry and stroke width. `depth`/`z` ranges foreground `0` to far horizon `1`; distance scales by `1 - depth*.65`, shifts toward the horizon and Z-sorts actors, props and environment elements. Haze starts at depth `.45`. Use `depthFrom`/`depthTo` for a scene-length approach/retreat.
- **Dynamic camera** — `sc.camera({zoom,focusActor,panX,panY,shake,splitScreen})` eases zoom and tracks the selected actor. `panX`/`panY` are frame fractions; `shake` is a strength (or `true`); `splitScreen` draws separate actor panes. Existing `z0`, `z1`, `fx`, and `fy` remain valid.
- **Expressions & gaze** — `lookAt` accepts actor `id`, `camera`, `up`, or `down`; gaze resolves across actor size and depth. `eyes`: `normal`, `happy`, `angry`, `sad`, `shocked`, `closed`, `deadpan`, `sparkle`. `mouth`: `neutral`, `talk`, `smile`, `frown`, `gasp`, `yawn`, `grit`.
- **Comic emotes** — `emote:'zzz'|'idea'|'question'|'exclamation'|'anger'|'heart'|'music'|'thought'` with optional `emoteText`.
- **Complete prop registry** — Legacy & fantasy: `mobile`, `phone` (alias), `pen`, `pencil`, `inkwell`, `book`, `notebook`, `scroll`, `card`, `coffee`, `food`, `cane`, `revolver`, `sword`, `coin`, `wallet`, `mic`, `orb`, `magnifyingGlass`, `monitor`, `chair`, `table`, `desk`, `bookshelf`, `bed`, `throne`, `door`, `window`, `lamp`, `streetlamp`, `clock`, `sun`, `moon`, `bloodMoon`, `cloud`, `tree`, `mountain`, `candle`, `lightning`, `dagger`, `spear`, `shield`, `staff`, `potion`, `portal`, `treasureChest`, `systemWindow`, `constellationStar`. Tech/finance/news: `laptop`, `tv`, `camera`, `microphoneStand`, `headphones`, `serverRack`, `rocket`, `chart`, `briefcase`, `newspaper`. History/war/geopolitics: `globe`, `mapScroll`, `flag`, `cannon`, `crown`, `scales`, `torch`, `compass`. Travel/everyday: `car`, `train`, `bus`, `bicycle`, `umbrella`, `backpack`, `guitar`, `suitcase`, `plate`. Home/medical: `pillow`, `couch`, `alarmClock`, `wardrobe`, `mirror`, `stairs`, `hospitalBed`, `ivStand`, `building`, `landmark`. Props work in `scene.props` or `scene.environment` and with actor `hold:'propName'`.
- **Prop options** — `holdColor` tint, `progress` reveal, `open` for door, `flip` for card animation, `text` for labels/UI/newspaper/tv/text props, `title` and `text` for `systemWindow`, `trend:'up'|'down'` for `chart`, `color` for `tv`, `flag`, and other colored props, `symbol:'heart'|'star'` for card faces.
- **Library backgrounds** — Fantasy/action: `ruins`, `dungeon`, `starryAbyss`. Tech/finance/news: `newsroom`, `lab`, `cyberGrid`. History/war/geopolitics: `throneRoom`, `battlefield`, `library`. Slice-of-life/travel: `subway`, `cafe`, `classroom`, `beach`. Home/medical: `bedroom`, `livingRoom`, `kitchen`, `hospital`, `rooftop`.
- **Scene effect presets** — `embers`, `snow`, `speedLines`, `vignette`, `flash`, `glitch`, `shockwave`. String effects are additive alongside custom `effect(ctx,t,W,H)` functions.
- **Lighting presets** — `light:'spotlight'|'bloodMoon'|'candlelight'|'screen'|'divine'|'noir'` selects a motivated cone, glow and atmosphere. Existing custom object lights (`{x,y,tx,spread,color}`) are unchanged; use a 6-digit hex color for custom lights.
- **Style** — library art uses `INK='#16161d'`, `SKIN='#fbfbf8'`, rounded vector shapes and dark outlines generally 4–8 units wide. Presets are starting points: keep character designs consistent and add script-specific custom art whenever the story requires it.

## Layout
x is 0-1 across the width; y is a fraction of height added to the ground line (negative = up).
16:9: hero x .15-.3, second character .75-.85, set in the middle. scale 1.8 wide, 2.6 medium, 3.2 close.
9:16: the same file renders vertically, so for vertical videos keep x within .2-.8, scale 1.4-2.2, at most two characters. Any actor or prop can take `tall:{x,y,scale}`, used only in 9:16 (three doors: x .2, .5, .8, scale .75).

## Check before answering
Valid JavaScript; no gaps or overlaps; only the names listed above.
