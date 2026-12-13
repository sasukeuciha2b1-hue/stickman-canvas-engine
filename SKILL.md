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
- `bg`: built-in `stage`, `street`, `room`, `park`, `office`, `temple`, `ship`, `void`; or a custom `(ctx, W, H, G, t) => { ... }` Canvas 2D function for a script-specific setting, sky, map, architecture or other environment.
- weather: dust (default), rain, confetti
- camera: one slow push, z 1.00 to 1.14; fx, fy are fractions
- light color: 6-digit hex; one light per scene
- dip: true = 2 black frames before a reveal
- `light` adds the built-in motivated spotlight. Add custom light shapes in `bg` or `effect` when the story needs more lighting.
- `title`: optional string or `{text, color, size, x, y}` chapter/header overlay. `x` is a width fraction; `y` is a canvas coordinate. Keep it short and legible.
- `effect`: optional `(ctx, t, W, H) => { ... }` drawn over the scene for custom particles, fog, thought bubbles, shockwaves or other atmospheric action.

Actor: `{ x, y, scale, facing, coat, hair, hairColor, hat, hatColor, hatBand, hood, hoodColor, crown, crownColor, aura, customAccessory, hold, holdColor, holdCustom, scarf, glasses, labCoat, mood, look:[px,px], armL, armR, elbowL, elbowR, headTilt, sweat }`
- hair: tuft, bun, short, long, none. hat: cap, beanie, tophat; `hatBand` colors the tophat band. `hood`, `crown` and `aura` add a hood, crown and `'#hex'` glow.
- `customAccessory: (ctx, hy) => { ... }` draws any custom hat, mask, halo or wearable in the character's local coordinates; `hy` is the head center's y coordinate. `holdCustom: (ctx) => { ... }` draws a custom item at the character's right hand. Use the `ctx` argument and save/restore context state if changing it.
- mood: neutral, worried, sly, happy, surprised, sad, angry
- arms: degrees from hanging, positive = forward. facing: 1 right, -1 left
- A changing x makes the figure walk.

Prop: `{ type, x, y, scale, at, color, text, open, progress, front }`
- Built-in types: door (open 0-1, text), table, lamp, phone (text), orb, mic, coin, wallet, cane, scroll (text), book (text, `progress` 0-1 for typewriter reveal), card (text, color), monitor (color, optional text). `at` = pop-in second. door, table and lamp sit at their base.
- Make unlimited story-specific props with `{type:'custom', draw:(ctx,o)=>{ ... }}`. The engine calls `draw` in the prop's translated/scaled coordinate system; `o` contains the scene prop fields and current time `o.t`. Use Canvas 2D vector drawing and the `path`, `oval`, `box`, `words` and `light` helpers for the reference style.
- `sc.bg` custom functions receive `(ctx, W, H, G, t)`; `sc.effect` receives `(ctx, t, W, H)`. These hooks can draw custom sets, weather, particles, atmospheric effects or motivated light.

## Keyframes
Any actor value, and prop x, y, scale, open, text, color, progress: `[[second,value],...]`, using absolute seconds. Numbers ease; text switches.

## Layout
x is 0-1 across the width; y is a fraction of height added to the ground line (negative = up).
16:9: hero x .15-.3, second character .75-.85, set in the middle. scale 1.8 wide, 2.6 medium, 3.2 close.
9:16: the same file renders vertically, so for vertical videos keep x within .2-.8, scale 1.4-2.2, at most two characters. Any actor or prop can take `tall:{x,y,scale}`, used only in 9:16 (three doors: x .2, .5, .8, scale .75).

## Check before answering
Valid JavaScript; no gaps or overlaps; only the names listed above.
