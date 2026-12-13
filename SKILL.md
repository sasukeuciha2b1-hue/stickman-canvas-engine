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
- The only always-on text is the plain subtitles. No fact cards, titles, chips, floating labels or stamps.
- In-scene text: one short piece at a time, on a prop (door sign, phone screen).
- Hook (0-3 s), problem, twist, payoff, closing question or turn. One hero, at most two others.
- Original characters: one costume colour plus one hair or hat detail each, kept fixed. Never copy a channel or a known character.
- Facts must be checked against a primary source; never invent statistics.

## Timing
- Cut every 2.5-4 s, on SRT cue starts. Scenes are back to back with no gaps and cover the whole audio.
- Actions land on the word: start them 0.1 s early. In instrumental gaps, keep something moving.
- Shot order: wide, object, medium, close-up, acted-out idea, payoff, close-up.

## Format
`window.STORYBOARD = { partSeconds:60, chunk:true, subtitles:[{start,end,text}], scenes:[...] }`
(`subtitles` is only a fallback when no SRT is loaded.)

Scene: `{ start, end, bg, camera:{z0,z1,fx,fy}, light:{x,y,tx,spread,color}, weather, shake:[seconds], dip, actors:[], props:[] }`
- bg: stage, street, room, park
- weather: dust (default), rain, confetti
- camera: one slow push, z 1.00 to 1.14; fx, fy are fractions
- light color: 6-digit hex; one light per scene
- dip: true = 2 black frames before a reveal

Actor: `{ x, y, scale, facing, coat, hair, hairColor, hat, hatColor, scarf, glasses, labCoat, mood, look:[px,px], armL, armR, elbowL, elbowR, headTilt, sweat, hold, holdColor }`
- hair: tuft, bun, short, long, none. hat: cap, beanie
- mood: neutral, worried, sly, happy, surprised, sad, angry
- arms: degrees from hanging, positive = forward. facing: 1 right, -1 left
- A changing x makes the figure walk.

Prop: `{ type, x, y, scale, at, color, text, open, front }`
- type: door (open 0-1, text), table, lamp, phone (text), orb, mic, coin, wallet. `at` = pop-in second. door, table and lamp sit at their base.

## Keyframes
Any actor value, and prop x, y, scale, open, text, color: `[[second,value],...]`, using absolute seconds. Numbers ease; text switches.

## Layout
x is 0-1 across the width; y is a fraction of height added to the ground line (negative = up).
16:9: hero x .15-.3, second character .75-.85, set in the middle. scale 1.8 wide, 2.6 medium, 3.2 close.
9:16: the same file renders vertically, so for vertical videos keep x within .2-.8, scale 1.4-2.2, at most two characters. Any actor or prop can take `tall:{x,y,scale}`, used only in 9:16 (three doors: x .2, .5, .8, scale .75).

## Check before answering
Valid JavaScript; no gaps or overlaps; only the names listed above.
