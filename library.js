'use strict';
// Optional, additive asset library for the Canvas stick-figure engine.
(function (root) {
  const INK = '#16161d', SKIN = '#fbfbf8', TAU = Math.PI * 2;
  const CHARACTERS = {
    protagonist: { coat: '#e5674a', hair: 'tuft', hairColor: '#4a3428' },
    scholar: { coat: '#f4f4f2', labCoat: true, hair: 'short', hairColor: '#392f3f', glasses: true, tie: '#e5674a' },
    noble: { coat: '#5b3f8c', hair: 'long', hairColor: '#302033', hat: 'tophat', hatBand: '#f5c331', scarf: '#d34c51', tie: '#f5c331' },
    captain: { coat: '#315b72', hair: 'short', hairColor: '#463326', hat: 'cap', hatColor: '#263d57', scarf: '#e5674a', tie: '#f4f1e8' },
    worker: { coat: '#d38b35', hair: 'tuft', hairColor: '#4a3428', hat: 'beanie', hatColor: '#4a665a' },
    mystic: { coat: '#514080', hair: 'long', hairColor: '#252137', hood: true, hoodColor: '#31284c', aura: '#8fd0ff' },
    crowd: { coat: '#667080', hair: 'tuft', hairColor: '#4a3428' }
  };
  const HAIRSTYLES = Object.freeze(['none','spiky','messy','parted','curly','buzz','mohawk','bob','longStraight','ponytail','twinTails','bun','braid']);
  const OUTFITS = Object.freeze(['none','casual','hoodie','suit','schoolUniform','labCoat','pajamas','trenchCoat','armor','cape','robe','military','kingRobe']);
  const BUILDS = Object.freeze(['slim','athletic','stocky','muscular']);
  const EYEWEAR = Object.freeze(['none','glasses','sunglasses','monocle','eyepatch','visor']);
  const FACIAL_HAIR = Object.freeze(['none','mustache','beard','goatee']);
  const FACE_MARKS = Object.freeze(['none','scar','blush','bandaid']);
  const HEADGEAR = Object.freeze(['none','cap','beanie','crown','helmet','hood','headband','horns','halo']);
  const BACK_GEAR = Object.freeze(['none','backpack','swordSheath','wings']);
  const CHARACTER_PRESETS = Object.freeze({
    readerHero:{hair:'messy',hairColor:'#4a3428',outfit:'casual',outfitColor:'#e5674a',build:'slim',eyewear:'none'},
    regressor:{hair:'spiky',hairColor:'#252137',outfit:'hoodie',outfitColor:'#514080',build:'athletic',eyewear:'none'},
    businessman:{hair:'parted',hairColor:'#302a2a',outfit:'suit',outfitColor:'#263d57',accentColor:'#d7b16b',build:'slim'},
    student:{hair:'ponytail',hairColor:'#4a3428',outfit:'schoolUniform',outfitColor:'#315b72',accentColor:'#e5674a',build:'slim'},
    scientist:{hair:'bob',hairColor:'#392f3f',outfit:'labCoat',outfitColor:'#f4f4f2',build:'slim',eyewear:'glasses'},
    knight:{hair:'none',outfit:'armor',outfitColor:'#697486',accentColor:'#d7b16b',build:'muscular',hat:'helmet',backGear:'swordSheath'},
    wizard:{hair:'longStraight',hairColor:'#252137',outfit:'robe',outfitColor:'#514080',accentColor:'#8fd0ff',hat:'hood',build:'slim'},
    king:{hair:'longStraight',hairColor:'#302033',outfit:'kingRobe',outfitColor:'#5b3f8c',accentColor:'#f5c331',hat:'crown',build:'slim'},
    detective:{hair:'parted',hairColor:'#463326',outfit:'trenchCoat',outfitColor:'#71614f',build:'athletic',eyewear:'monocle'},
    ninja:{hair:'mohawk',hairColor:'#252137',outfit:'military',outfitColor:'#202735',build:'slim',hat:'headband',backGear:'swordSheath'}
  });
  const EXPRESSIONS = {
    neutral:    { eye: 10, pupil: 1, brow: 0, mouth: 0, blush: 0 },
    happy:      { eye: 9, pupil: 1, brow: -3, mouth: 1, blush: .2 },
    laughing:   { eye: 5, pupil: .9, brow: -4, mouth: 3, blush: .25 },
    sad:        { eye: 10, pupil: 1, brow: 6, mouth: -1, blush: 0 },
    crying:     { eye: 12, pupil: 1, brow: 8, mouth: -2, blush: 0, tears: 1 },
    angry:      { eye: 8, pupil: 1, brow: -8, mouth: -2, blush: 0, vein: 0 },
    furious:    { eye: 7, pupil: 1.15, brow: -12, mouth: -3, blush: .1, vein: 1 },
    worried:    { eye: 11, pupil: 1.1, brow: 6, mouth: 0, blush: 0 },
    scared:     { eye: 14, pupil: 1.15, brow: 9, mouth: 2, blush: 0, sweat: 1 },
    terrified:  { eye: 16, pupil: 1.25, brow: 12, mouth: 4, blush: 0, sweat: 1 },
    surprised:  { eye: 14, pupil: 1.1, brow: -10, mouth: 3, blush: 0 },
    shocked:    { eye: 16, pupil: 1.25, brow: -12, mouth: 4, blush: 0 },
    sly:        { eye: 8, pupil: 1, brow: -3, mouth: 2, blush: 0 },
    thinking:   { eye: 9, pupil: 1, brow: 4, mouth: 0, blush: 0, gaze: -9 },
    confused:   { eye: 11, pupil: 1, brow: 7, mouth: -1, blush: 0, tilt: 8 },
    sleeping:   { eye: 2, pupil: 0, brow: 0, mouth: 0, blush: 0 },
    dead:       { eye: 4, pupil: 0, brow: 0, mouth: -2, blush: 0 }
  };
  const CHARACTER_SIZES = Object.freeze({ tiny: .45, child: .68, teen: .88, adult: 1, tall: 1.18, giant: 1.85 });
  const EYES = Object.freeze(['normal','happy','angry','sad','shocked','closed','deadpan','sparkle']);
  const MOUTHS = Object.freeze(['neutral','talk','smile','frown','gasp','yawn','grit']);
  const ACTIONS = [
    'idle', 'walk', 'run', 'talk', 'eat', 'drink', 'type', 'write',
    'slash', 'block', 'castSpell', 'powerUp', 'kneel',
    'checkPhone', 'present',
    'march', 'salute', 'speech',
    'drive', 'slump', 'wave', 'jump',
    'handshake', 'highFive', 'clash', 'backToBack', 'whisper',
    'stand', 'standAlert', 'standSlouch', 'lay', 'laySide', 'sleep', 'wakeUp', 'faint', 'sneak',
    'stretch', 'cry', 'laugh', 'shrug', 'nod', 'shakeHead', 'carry', 'push', 'fall'
  ];
  const POSES = ['thinking', 'scared', 'point', 'armsCrossed', 'handsUp', 'headache', 'sit', 'bow',
    'stand','standAlert','standSlouch','lay','laySide','sleep','wakeUp','faint','sneak'];
  const INTERACTIONS = Object.freeze({
    handshake:{a:'handshake',b:'handshake',spacing:1.05,contact:'spark'},
    highFive:{a:'highFive',b:'highFive',spacing:1.12,contact:'impact'},
    hug:{a:'hug',b:'hug',spacing:.72,contact:'heart'},
    shoulderPat:{a:'shoulderPat',b:'idle',spacing:.92,contact:'heart'},
    whisper:{a:'whisper',b:'whisper',spacing:.88,contact:'thought'},
    toast:{a:'toast',b:'toast',spacing:1.05,contact:'spark'},
    handItem:{a:'handItem',b:'handItem',spacing:1,contact:'spark'},
    swordClash:{a:'swordClash',b:'swordClash',spacing:1.12,contact:'sparks'},
    punchBlock:{a:'punch',b:'block',spacing:1.08,contact:'impact'},
    pushShove:{a:'push',b:'stumble',spacing:1.02,contact:'impact'},
    argue:{a:'argue',b:'argue',spacing:1.08,contact:'anger'},
    helpUp:{a:'helpUp',b:'helpedUp',spacing:.92,contact:'heart'},
    carryPerson:{a:'carryPerson',b:'carried',spacing:.66,contact:'heart'},
    comfort:{a:'comfort',b:'comforted',spacing:.86,contact:'heart'},
    backToBack:{a:'backToBack',b:'backToBack',spacing:.78,contact:'spark',backToBack:true}
  });
  const LIGHTING = {
    spotlight: { color: '#fff0c8', spread: .2, glow: '#ffd36b', intensity: .28 },
    bloodMoon: { color: '#ec4358', spread: .34, glow: '#d21f3c', intensity: .24, atmosphere: '#3e101c' },
    candlelight: { color: '#ffb35c', spread: .16, glow: '#ff8b38', intensity: .3, flicker: .08 },
    screen: { color: '#78cfff', spread: .13, glow: '#438fff', intensity: .28 },
    divine: { color: '#fff7cf', spread: .42, glow: '#ffe995', intensity: .34, rays: true },
    noir: { color: '#d7e2ff', spread: .12, glow: '#8fa9ff', intensity: .2, atmosphere: '#080a16' }
  };

  function keyframe(v, t, fallback) {
    if (v === undefined) return fallback;
    if (!Array.isArray(v) || !Array.isArray(v[0])) return v;
    if (t <= v[0][0]) return v[0][1];
    for (let i = 1; i < v.length; i++) {
      const [a, x] = v[i - 1], [b, y] = v[i];
      if (t < b) return typeof x === 'number' && typeof y === 'number' ? x + (y - x) * ((t - a) / (b - a)) : x;
    }
    return v[v.length - 1][1];
  }
  function transition(v, t, fallback) {
    if (!Array.isArray(v) || !Array.isArray(v[0])) return { from: keyframe(v, t, fallback), to: keyframe(v, t, fallback), mix: 1 };
    if (t <= v[0][0]) return { from: v[0][1], to: v[0][1], mix: 1 };
    for (let i = 1; i < v.length; i++) {
      const [a, x] = v[i - 1], [b, y] = v[i];
      if (t < b) {
        const mix = Math.max(0, Math.min(1, (t - a) / Math.max(.001, b - a)));
        return { from: x, to: y, mix: mix * mix * (3 - 2 * mix) };
      }
    }
    const last = v[v.length - 1][1];
    return { from: last, to: last, mix: 1 };
  }
  function mix(a, b, p) { return a + (b - a) * p; }
  function expressionState(mood, t, blink) {
    const pair = transition(mood, t, 'neutral');
    const a = EXPRESSIONS[pair.from] || EXPRESSIONS.neutral, b = EXPRESSIONS[pair.to] || EXPRESSIONS.neutral;
    const state = {};
    for (const k of Object.keys(a)) state[k] = mix(a[k], b[k] === undefined ? a[k] : b[k], pair.mix);
    state.eye *= blink === undefined ? 1 : blink;
    return state;
  }
  function actionState(actor, t) {
    const action = actor.actionSource === undefined ? actor.action : actor.actionSource;
    const poseValue = actor.poseSource === undefined ? actor.pose : actor.poseSource;
    const requested = keyframe(action, t, 'idle');
    const selected = ACTIONS.includes(requested) ? requested : 'idle';
    const pose = keyframe(poseValue, t, '') || (POSES.includes(requested) ? requested : '');
    let start = actor.actionStart === undefined ? t : actor.actionStart;
    if (Array.isArray(action) && Array.isArray(action[0])) {
      for (const frame of action) if (frame[0] <= t && frame[1] === requested) start = frame[0];
    }
    const phase = (t - start) * (selected === 'run' ? 13 : selected === 'type' ? 18 : selected === 'talk' ? 8 : 5);
    const s = Math.sin(phase), abs = Math.abs(s);
    const result = { action: selected, pose, phase, bob: Math.sin((t - start) * 2.4) * 3 };
    if (selected === 'walk' || selected === 'run') result.walk = phase;
    if (selected === 'talk') Object.assign(result, { mouthOpen: abs, armR: 18 + s * 12, elbowR: -18 });
    if (selected === 'eat') Object.assign(result, { armR: -55 + s * 8, elbowR: -130 + abs * 10, mouthOpen: abs });
    if (selected === 'drink') Object.assign(result, { armR: -40, elbowR: -120, headTilt: -7 + abs * 3 });
    if (selected === 'type') Object.assign(result, { armL: -12 + s * 14, armR: 12 - s * 14, elbowL: 55, elbowR: 55 });
    if (selected === 'write') Object.assign(result, { armR: 36 + s * 9, elbowR: 70 + abs * 8 });
    if (pose === 'thinking') Object.assign(result, { armR: -30, elbowR: -120, headTilt: -8, look: [0, -8], mood: 'thinking' });
    if (pose === 'scared') Object.assign(result, { armL: -28, armR: 28, elbowL: 22, elbowR: -22, headTilt: s * 3, mood: 'scared', sweat: 1, bob: Math.sin(t * 36) * 3 });
    if (pose === 'point') Object.assign(result, { armR: 82, elbowR: -8 });
    if (pose === 'armsCrossed') Object.assign(result, { armL: 48, armR: -48, elbowL: 82, elbowR: -82 });
    if (pose === 'handsUp') Object.assign(result, { armL: -145, armR: 145, elbowL: 15, elbowR: -15 });
    if (pose === 'headache') Object.assign(result, { armL: -115, armR: 115, elbowL: -45, elbowR: 45, headTilt: s * 2 });
    if (pose === 'sit') Object.assign(result, { sitting: true, bob: 0 });
    if (pose === 'bow') Object.assign(result, { bodyTilt: 16, armL: -22, armR: 22 });
    if (selected === 'slash') Object.assign(result, { armR: 105 + s * 35, elbowR: -38, slashArc: abs });
    if (selected === 'block') Object.assign(result, { armL: -58, armR: 58, elbowL: 75, elbowR: -75, block: 1 });
    if (selected === 'castSpell') Object.assign(result, { armR: -125, elbowR: 20, castSpell: 1, mood: 'surprised' });
    if (selected === 'powerUp') Object.assign(result, { armL: -145, armR: 145, elbowL: 5, elbowR: -5, powerUp: 1, bob: abs * 5 });
    if (selected === 'kneel') Object.assign(result, { kneeling: 1, armR: 28, elbowR: -20, bob: 0 });
    if (selected === 'checkPhone') Object.assign(result, { armR: -48, elbowR: -115, headTilt: -12, look: [10, 18], mood: 'thinking', phoneCheck: 1 });
    if (selected === 'present') Object.assign(result, { armR: 82, elbowR: -12, point: 1 });
    if (selected === 'march') Object.assign(result, { walk: (t - start) * 10, march: 1, armL: -18, armR: 18, elbowL: 15, elbowR: -15 });
    if (selected === 'salute') Object.assign(result, { armR: 155, elbowR: -125, salute: 1, mood: 'neutral' });
    if (selected === 'speech') Object.assign(result, { armR: 68 + s * 14, elbowR: 25, armL: -12, elbowL: 55, speech: 1 });
    if (selected === 'drive') Object.assign(result, { armL: 38, armR: -38, elbowL: 70, elbowR: -70, driving: 1 });
    if (selected === 'slump') Object.assign(result, { sitting: true, headTilt: 28, armL: -70, armR: 70, elbowL: 75, elbowR: -75, mood: 'sleeping', slump: 1 });
    if (selected === 'wave') Object.assign(result, { armR: 155, elbowR: -25 + s * 12, wave: 1, mood: 'happy' });
    if (selected === 'jump') Object.assign(result, { jumping: 1, bob: Math.abs(Math.sin(phase)) * -70, armL: -145, armR: 145, elbowL: 10, elbowR: -10 });
    if (selected === 'handshake') Object.assign(result, { armR: 92, elbowR: -15, handout: 1 });
    if (selected === 'highFive') Object.assign(result, { armR: 145, elbowR: -10, armL: -145, elbowL: 10, highFive: 1, mood: 'happy' });
    if (selected === 'clash') Object.assign(result, { armL: -72, armR: 72, elbowL: 12, elbowR: -12, clash: 1, bob: s * 3 });
    if (selected === 'backToBack') Object.assign(result, { backToBack: 1, armL: -38, armR: 38, elbowL: 20, elbowR: -20 });
    if (selected === 'whisper') Object.assign(result, { armR: 112, elbowR: -72, headTilt: -18, look: [16, 0], whisper: 1, mood: 'sly' });
    const stance = selected === 'idle' ? pose : selected;
    if (stance === 'stand') Object.assign(result, { bodyAngle: 0, sitting: false, armL: -10, armR: 10 });
    if (stance === 'standAlert') Object.assign(result, { bodyAngle: 0, sitting: false, armL: -24, armR: 24, elbowL: 12, elbowR: -12, mood: 'surprised' });
    if (stance === 'standSlouch') Object.assign(result, { bodyAngle: 0, sitting: false, bodyTilt: 8, headTilt: 9, armL: -4, armR: 4, mood: 'sad' });
    if (stance === 'lay') Object.assign(result, { bodyAngle: -90, lying: true, armL: -20, armR: 20, bob: 0 });
    if (stance === 'laySide') Object.assign(result, { bodyAngle: -90, lying: true, sideLying: true, armL: -18, armR: 24, bob: 0 });
    if (stance === 'sleep') Object.assign(result, { bodyAngle: -90, lying: true, sleeping: true, eyes: 'closed', mood: 'sleeping', bob: Math.sin(t * 2) * 2 });
    if (stance === 'wakeUp') {
      const progress = Math.max(0, Math.min(1, (t - start) / 1.8));
      const eased = progress * progress * (3 - 2 * progress);
      Object.assign(result, { bodyAngle: -90 * (1 - eased), sitting: progress > .55, eyes: progress > .82 && Math.sin(t * 28) > .25 ? 'closed' : 'normal',
        armL: -145 * (1 - eased) - 25 * eased, armR: 145 * (1 - eased) + 25 * eased, elbowL: -15 * eased, elbowR: 15 * eased,
        bob: Math.sin(t * 4) * 2, mood: progress < .7 ? 'sleeping' : 'surprised' });
    }
    if (stance === 'faint') {
      const progress = Math.max(0, Math.min(1, (t - start) / 1.1));
      Object.assign(result, { bodyAngle: -90 * progress, lying: progress > .75, eyes: progress > .8 ? 'closed' : 'shocked',
        armL: -100 * progress, armR: 105 * progress, mood: 'shocked', bob: 0 });
    }
    if (stance === 'sneak') Object.assign(result, { crouching: true, walk: phase * .55, bodyTilt: 18, armL: -35 + s * 12, armR: 25 - s * 12, headTilt: -8, mood: 'thinking' });
    if (selected === 'stretch') Object.assign(result, { armL: -145 + s * 7, armR: 145 - s * 7, elbowL: 8, elbowR: -8, headTilt: -5 });
    if (selected === 'cry') Object.assign(result, { armL: -52, armR: 52, elbowL: -95, elbowR: 95, mood: 'crying', eyes: 'sad', tears: 1, headTilt: 8 });
    if (selected === 'laugh') Object.assign(result, { armL: 42, armR: -42, elbowL: 65, elbowR: -65, mouthOpen: abs, mood: 'laughing', eyes: 'happy', bob: abs * 8 });
    if (selected === 'shrug') Object.assign(result, { armL: -65, armR: 65, elbowL: 65, elbowR: -65, mood: 'confused', headTilt: s * 5 });
    if (selected === 'nod') Object.assign(result, { headTilt: s * 12, mood: 'happy' });
    if (selected === 'shakeHead') Object.assign(result, { headTilt: s * 15, mood: 'worried' });
    if (selected === 'carry') Object.assign(result, { armL: -25, armR: 25, elbowL: 75, elbowR: -75, carrying: 1 });
    if (selected === 'push') Object.assign(result, { armL: 70, armR: 85, elbowL: -15, elbowR: -15, pushing: 1, bodyTilt: -9 });
    if (selected === 'fall') Object.assign(result, { bodyAngle: -90 * Math.max(0, Math.min(1, (t - start) / .8)), falling: 1, bob: 0 });
    return result;
  }

  function drawProp(name, h, o) {
    const { path, oval, box, words } = h, color = o.color;
    const outlined = (fill, lw) => fill || '#ead9ad';
    switch (name) {
      case 'dagger':
        path('M0,-58L12,22L0,36L-12,22Z','#cfd5dc',5); path('M-28,30L28,30','',7,'#70482d'); path('M0,34L0,58','',7,'#70482d'); break;
      case 'spear':
        path('M0,-150L22,-92L8,-80L-8,-80L-22,-92Z','#cfd5dc',5); path('M0,-82L0,80','',8,'#70482d');
        path('M-26,-105L0,-150L26,-105Z','',4,'#70482d'); break;
      case 'shield':
        path('M-58,-70Q0,-92 58,-70L48,28Q34,72 0,92Q-34,72 -48,28Z',color||'#315b72',7);
        path('M0,-72L0,86M-48,-20L48,-20','',5,'#f4f1e8'); oval(0,-24,12,12,'#f5c331',4); break;
      case 'staff':
        path('M0,82L0,-92','',9,color||'#70482d');
        h.ctx.save();h.ctx.shadowColor= '#8fd0ff';h.ctx.shadowBlur=32;oval(0,-118,25,25,color||'#8fd0ff',5);h.ctx.restore();
        for(let i=0;i<8;i++){const a=i*TAU/8;path(`M${Math.cos(a)*30},${-118+Math.sin(a)*30}L${Math.cos(a)*46},${-118+Math.sin(a)*46}`,'',3,'#8fd0ff')} break;
      case 'potion':
        path('M-12,-54L12,-54L14,-28Q48,-10 38,34Q28,70 -38,34Q-48,-10 -14,-28Z',color||'#8fd0ff',6);
        box(-18,-62,36,12,4,'#70482d',4);oval(0,4,25,20,'rgba(255,255,255,.18)',2); break;
      case 'portal':
        h.ctx.save();h.ctx.globalCompositeOperation='screen';h.ctx.shadowColor=color||'#8f79ff';h.ctx.shadowBlur=36;
        for(let i=0;i<4;i++)oval(0,0,78-i*12,106-i*16,'',5,['#8f79ff','#4b91ff','#d58cff','#f4f1ff'][i]);
        h.ctx.restore();
        for(let i=0;i<8;i++){const a=i*TAU/8+(o.t||0)*3;oval(Math.cos(a)*70,Math.sin(a)*84,5,5,color||'#c78cff',0)} break;
      case 'treasureChest':
        box(-78,-28,156,112,10,color||'#70482d',7);path('M-78,-28Q-78,-82 0,-82Q78,-82 78,-28Z',color||'#70482d',7);
        path('M-78,-28L78,-28M0,-78L0,82','',6,'#d7b16b');box(-18,-18,36,38,5,'#d7b16b',5); break;
      case 'systemWindow':
        box(-150,-100,300,200,12,'rgba(18,28,48,.96)',7);path('M-150,-65L150,-65','',4,'#69baff');
        {const source=String(o.text||''),title=String(o.title||'');
          const progress=Math.max(0,Math.min(1,o.progress??(o.t===undefined?1:Math.max(0,Math.min(1,o.t/3)))));
          if(title){const shownTitle=title.slice(0,Math.ceil(title.length*progress));words(shownTitle,0,-84,24,'#8fd0ff')}
          const show=source.slice(0,Math.ceil(source.length*progress));const lines=show.match(/.{1,24}(?:\s|$)/g)||[];lines.slice(0,4).forEach((line,i)=>words(line.trim(),-130,(-24+i*34),17,'#f4f7ff'))} break;
      case 'constellationStar':
        h.ctx.save();h.ctx.shadowColor='#fff2a1';h.ctx.shadowBlur=38;
        for(let i=0;i<12;i++){const a=i*TAU/12;path(`M${Math.cos(a)*32},${Math.sin(a)*32}L${Math.cos(a)*70},${Math.sin(a)*70}`,'',4,'#fff2a1')}
        oval(0,0,28,28,'#fff2a1',6);h.ctx.restore();if(o.text)words(o.text,0,92,18,'#f4f7ff');break;
      case 'laptop':
        box(-78,-48,156,100,8,'#555d68',6);box(-62,-34,124,72,4,color||'#8fd0ff',3);path('M-112,62L112,62L82,78L-82,78Z','#343945',6);
        if(o.text)words(o.text,0,-2,14,INK);break;
      case 'tv':
        box(-105,-72,210,144,10,'#343945',7);box(-88,-55,176,110,5,color||'#8fd0ff',3);
        path('M-42,76L42,76M-70,86L70,86','',7,'#343945');
        if(o.text){const text=String(o.text);words(text.slice(0,22),0,-4,Math.min(20,170/text.length),INK)}break;
      case 'camera':
        box(-72,-38,144,76,10,'#343945',7);box(-48,-54,58,20,5,'#555d68',4);oval(20,-1,36,36,'#202735',6);oval(20,-1,18,18,color||'#78cfff',4);break;
      case 'microphoneStand':
        path('M0,82L0,-34M-48,82L48,82','',8,'#343945');oval(0,-48,24,16,'#555b70',5);break;
      case 'headphones':
        path('M-68,-2Q-68,-82 0,-82Q68,-82 68,-2','',10,'#343945');box(-82,-20,28,48,8,color||'#555b70',5);box(54,-20,28,48,8,color||'#555b70',5);break;
      case 'serverRack':
        box(-76,-210,152,420,8,'#343945',7);for(let y=-174;y<165;y+=54){box(-58,y,116,36,4,'#202735',4);oval(-38,y,5,5,'#70cfff',2);oval(-22,y,5,5,'#f5c331',2);for(let x=0;x<40;x+=14)path(`M${x},${y+7}l10,0`,'',3,'#697486')}break;
      case 'rocket':
        path('M0,-150Q72,-70 52,62Q26,98 0,98Q-26,98 -52,62Q-72,-70 0,-150Z',color||'#dfe5e8',7);
        oval(0,-42,24,24,'#78cfff',5);path('M-52,62L-82,120L-28,98M52,62L82,120L28,98','',6,'#d34c51');
        path('M-18,98Q0,150 18,98Z','#f5c331',4);break;
      case 'chart':
        box(-96,-78,192,156,8,'#f4f1e8',6);path('M-78,55L78,55M-78,55L-78,-58','',4,'#697486');
        if((o.trend||'up')==='down')path('M-66, -48L-34, -18L-5, -28L28, 20L64, 42','',8,'#d34c51');
        else path('M-66,42L-34,25L-5,32L28,-12L64,-42','',8,'#397f61'); break;
      case 'briefcase':
        box(-82,-42,164,84,10,color||'#70482d',7);box(-30,-70,60,30,8,'#70482d',6);path('M0,-42L0,42M-82,-10L82,-10','',4,'#d7b16b');break;
      case 'newspaper':
        path('M-88,-58L88,-58L76,58L-76,58Z','#f4e7c9',6);path('M-56,-38L54,-38M-56,-20L54,-20M-56,-2L4,-2M20,-2L54,-2M-56,20L54,20M-56,38L54,38','',4,'#9b8c72');break;
      case 'globe':
        oval(0,-10,82,82,color||'#78bde8',7);path('M0,-92L0,72M-82,-10L82,-10M-55,-45Q0,-10 55,-45M-55,25Q0,-10 55,25','',4,'#397f61');break;
      case 'mapScroll':
        box(-128,-78,256,156,8,color||'#ead9ad',6);oval(-128,0,14,70,'#c7ae7c',4);oval(128,0,14,70,'#c7ae7c',4);
        path('M-82,-38Q-40,-5 -65,38Q-20,20 18,38Q64,-5 82,-38','',4,'#5f7182');if(o.text)words(o.text,0,4,15,INK);break;
      case 'flag':
        path('M-96,90L-96,-150','',9,'#70482d');
        {const wave=Math.sin((o.t||0)*5)*12;path(`M-96,-140Q-35,${-165+wave} 20,-140Q70,${-116-wave} 110,-140L110,-58Q70,-78 20,-58Q-35,-78 -96,-58Z`,color||'#d34c51',6)} break;
      case 'cannon':
        path('M-52,20L-52,-20L82,-38L82,30L-52,20Z',color||'#4e5360',7);oval(-52,24,38,38,'#343945',6);oval(-52,24,16,16,'#202735',3);path('M-52,58L-85,82M-52,58L-18,82','',8,'#70482d');break;
      case 'crown':
        path('M-62,-20L-78,-82L-28,-48L0,-100L28,-48L78,-82L62,-20Z',color||'#f5c331',6);box(-62,-20,124,30,6,color||'#f5c331',5);break;
      case 'scales':
        path('M0,70L0,-90M-70,70L70,70','',9,'#70482d');oval(0,-90,12,12,'#f5c331',5);
        for(const s of[-1,1]){path(`M0,-70L${s*80},-25M${s*80},-25L${s*80-38},20L${s*80+38},20Z`,'#cfd5dc',5)}break;
      case 'torch':
        path('M0,74L0,-18','',10,color||'#70482d');h.ctx.save();h.ctx.shadowColor='#ff8b38';h.ctx.shadowBlur=28;
        const torchFlicker=1+Math.sin((o.t||0)*15)*.12;path(`M0,-20Q${-18*torchFlicker},-58 0,-92Q${20*torchFlicker},-58 0,-20Z`,'#ffad44',4,'#d34c51');h.ctx.restore();break;
      case 'compass':
        oval(0,0,72,72,'#ead9ad',7);oval(0,0,54,54,'#f4f1e8',4);path('M0,-48L16,12L0,48L-16,-12Z','#d34c51',4);oval(0,0,8,8,'#70482d',3);break;
      case 'car':
        path('M-128,-20Q-112,-72 -70,-82L42,-82Q90,-72 112,-20L128,-20L128,28L-128,28Z',color||'#315b72',7);path('M-70,-76L-35,-128L38,-128L72,-76Z','#78aeca',5);path('M-10,-128L-10,-76','',5,'#f4f1e8');for(const x of[-78,78]){oval(x,28,30,30,'#343945',6);oval(x,28,12,12,'#cfd5dc',3)}break;
      case 'train':
        box(-140,-150,280,178,24,color||'#315b72',7);box(-118,-128,96,70,6,'#78aeca',4);box(22,-128,96,70,6,'#78aeca',4);for(const x of[-92,92])oval(x,28,28,28,'#343945',5);break;
      case 'bus':
        box(-150,-150,300,178,16,color||'#d7b16b',7);for(let x=-124;x<126;x+=62)box(x,-126,48,72,5,'#78aeca',4);for(const x of[-96,96])oval(x,28,28,28,'#343945',5);break;
      case 'bicycle':
        for(const x of[-84,84])oval(x,30,54,54,'',6);path('M-84,30L-20,-38L20,30L84,30L20,-38L52,-38M-20,-38L-42,-100M52,-38L68,-38M-42,-100L-72,-100','',7,'#315b72');break;
      case 'umbrella':
        path('M-120,-20Q-100,-106 0,-106Q100,-106 120,-20Q58,-42 0,-20Q-58,-42 -120,-20Z',color||'#d34c51',7);path('M0,-20L0,82Q0,112 25,112','',8,'#70482d');break;
      case 'backpack':
        path('M-58,-70Q-58,-112 0,-112Q58,-112 58,-70L72,80Q36,112 -72,80Z',color||'#315b72',7);box(-42,-28,84,72,12,'#47677a',5);path('M-58,-68Q-92,-20 -72,38','',8,'#70482d');break;
      case 'guitar':
        oval(-18,26,38,48,color||'#b97a45',7);oval(18,-10,30,38,color||'#b97a45',7);box(-7,-135,14,150,6,'#70482d',5);box(-17,-150,34,24,5,'#70482d',5);for(let i=0;i<4;i++)path(`M${-18+i*12},-82L${-18+i*12},40`,'',2,'#f4f1e8');break;
      case 'suitcase':
        box(-90,-54,180,108,12,color||'#4e5360',7);box(-38,-82,76,30,8,'#70482d',6);path('M-60,-54L-60,54M60,-54L60,54','',5,'#cfd5dc');break;
      case 'plate':
        oval(0,0,92,30,'#f4f1e8',6);oval(0,-2,62,18,'#dce5ec',3);break;
      case 'mobile': case 'phone':
        box(-24,-42,48,84,10,INK,5); h.glow?.(0,0,20,color||'#8fd0ff',.25); box(-18,-34,36,66,5,color||'#8fd0ff',3);
        if(o.text) words(o.text,0,-8,12,INK); break;
      case 'monitor':
        box(-90,-65,180,120,10,'#343945',7);box(-78,-53,156,94,4,color||'#8fd0ff',3);
        path('M0,55L0,76M-38,78L38,78','',8,'#343945');
        if(o.text)words(o.text,0,-7,Math.min(22,140/Math.max(1,o.text.length)),INK);break;
      case 'pen': case 'pencil':
        path('M-42,24L28,-46L45,-29L-25,41Z',name==='pen'?'#41566a':'#e9bd50',5);
        path('M28,-46L45,-29L52,-53Z','#d7d1c2',4); path('M-25,41L-42,24','',4); break;
      case 'inkwell':
        box(-26,-20,52,42,8,'#28374a',5); box(-15,-35,30,18,4,'#17202d',4); oval(0,-29,7,5,'#18202b',2); break;
      case 'book':
        path('M0,-48Q-40,-62 -82,-45L-82,48Q-38,30 0,48Q38,30 82,48L82,-45Q40,-62 0,-48Z','#f4e7c9',6);
        path('M0,-44L0,44M-68,-24L-16,-20M14,-20L68,-24M-68,-4L-16,0M14,0L68,-4','',3,'#9b8c72');
        if(o.text){const text=String(o.text).slice(0,Math.ceil(String(o.text).length*Math.max(0,Math.min(1,o.progress??1)))).slice(0,24);
          if(text) words(text,0,12,Math.min(13,165/text.length),INK)} break;
      case 'notebook':
        box(-48,-62,96,124,7,color||'#557765',5); box(-38,-51,76,102,3,'#f4e7c9',3);
        for(let y=-34;y<40;y+=16)path(`M-28,${y}L28,${y}`,'',2,'#9b8c72'); break;
      case 'scroll':
        box(-76,-34,152,68,8,color||'#ead9ad',5); oval(-76,0,12,35,'#c7ae7c',4); oval(76,0,12,35,'#c7ae7c',4);
        if(o.text) words(o.text,0,1,Math.min(16,140/Math.max(1,o.text.length)),INK); break;
      case 'card':
        gCard(h,o); break;
      case 'coffee':
        box(-36,-30,65,58,8,'#f4e7c9',5); h.ctx.beginPath();h.ctx.arc(31,-4,17,-Math.PI/2,Math.PI/2);h.ctx.strokeStyle=INK;h.ctx.lineWidth=5;h.ctx.stroke();
        path('M-24,-18Q-12,-26 1,-18','',3,'#70513b');
        for(let i=0;i<2;i++)path(`M${-13+i*19},-38q-8,-10 0,-19`,'',3,'rgba(255,240,200,.8)'); break;
      case 'food':
        oval(0,10,54,18,'#d7e0e0',5); path('M-30,4Q-24,-35 12,-30Q38,-25 32,4Z','#d29a5a',5);
        path('M-15,-16l8,5m15,-12l8,5','',3,'#8a5937'); break;
      case 'cane':
        path('M0,70L0,-70Q0,-105 28,-105Q55,-105 55,-80','',11,'#70482d'); oval(55,-80,6,6,'#d7b16b',3); break;
      case 'revolver':
        path('M-44,-9L12,-9L22,1L8,13L-8,8L-11,34L-28,34L-25,8L-44,8Z','#60636c',5); path('M10,-9L42,-9L42,2L18,2','',6); oval(20,-3,3,3,'#f5c331',0); break;
      case 'sword':
        path('M0,-72L14,28L0,42L-14,28Z','#cfd5dc',5); path('M-32,32L32,32','',8,'#70482d'); path('M0,38L0,72','',9,'#70482d'); break;
      case 'coin':
        oval(0,0,25,25,color||'#f5c331',6); words(o.text||'$ ',0,2,26,INK); break;
      case 'wallet':
        box(-40,-28,80,56,9,color||'#8a5a36',6); box(8,-10,34,22,5,'#6e452a',4); break;
      case 'mic':
        box(-7,-20,14,60,6,'#555b70',5); oval(0,-32,19,21,'#cfd3da',5); break;
      case 'orb':
        h.ctx.save();h.ctx.shadowColor=color||'#ffd36b';h.ctx.shadowBlur=42;oval(0,0,28,28,color||'#ffd36b',5);h.ctx.restore(); break;
      case 'magnifyingGlass':
        h.ctx.beginPath();h.ctx.arc(-8,-8,25,0,TAU);h.ctx.strokeStyle=INK;h.ctx.lineWidth=7;h.ctx.stroke();
        oval(-8,-8,19,19,'rgba(143,208,255,.25)',2);path('M10,10L40,40','',9,'#70482d'); break;
      case 'chair':
        box(-52,-155,104,24,7,color||'#644b3c',6); box(-50,-230,100,82,8,color||'#765844',6);
        path('M-42,-145L-48,0M42,-145L48,0','',10,'#4d392f'); break;
      case 'table': case 'desk':
        box(-230,-190,460,30,8,color||'#5a3d2e',7); path('M-190,-160L-200,0M190,-160L200,0','',16); break;
      case 'bookshelf':
        box(-125,-420,250,420,4,color||'#543e32',7);
        for(let y=-320;y<0;y+=105){box(-112,y,224,10,2,'#765844',3);for(let x=-94;x<92;x+=45)box(x,y-74,35,70,2,['#7d4d52','#48677a','#b48a47'][Math.abs(x/45)%3|0],3)} break;
      case 'bed':
        box(-240,-74,480,48,12,color||'#596a81',6);box(-220,-166,130,86,20,o.pillowColor||'#f4f1e8',5);
        path('M-226,-105Q-90,-150 220,-105L220,-50Q-15,-80 -226,-50Z',o.blanketColor||'#71829a',5);
        box(-250,-235,500,40,9,color||'#596a81',6);path('M-220,-30L-214,0M220,-30L214,0','',12,'#5b483b');break;
      case 'pillow':
        box(-82,-45,164,90,25,color||'#f4f1e8',5);path('M-62,-24Q0,-40 62,-24M-62,24Q0,40 62,24','',3,'#c7ccd4');break;
      case 'couch':
        box(-220,-112,440,100,24,color||'#596a81',7);box(-250,-190,95,170,24,color||'#596a81',7);box(155,-190,95,170,24,color||'#596a81',7);
        box(-210,-26,420,28,8,'#5b483b',5);path('M-190,-20L-200,0M190,-20L200,0','',12,'#5b483b');break;
      case 'alarmClock': {
        const shake=o.ring?Math.sin((o.t||0)*42)*7:0;h.ctx.save();h.ctx.translate(shake,0);
        oval(0,0,66,54,color||'#e5674a',6);oval(0,0,46,36,'#f4f1e8',4);path('M0,0L0,-24M0,0L22,8','',5,'#343945');
        oval(-48,-58,17,14,'#d7b16b',4);oval(48,-58,17,14,'#d7b16b',4);
        if(o.ring){for(let i=0;i<3;i++)path(`M${-78-i*8},${-8-i*6}l-12,-6m${176+i*16},12l12,-6`,'',4,'#f5c331')}
        h.ctx.restore();break;
      }
      case 'wardrobe':
        box(-120,-300,240,600,8,color||'#70482d',7);path('M0,-294L0,294M-90,-220L-18,-220M18,-220L90,-220','',5,'#c7ae7c');oval(-20,0,5,5,'#d7b16b',3);oval(20,0,5,5,'#d7b16b',3);break;
      case 'mirror':
        box(-112,-190,224,380,70,'#70482d',8);oval(0,-4,88,152,'rgba(143,208,255,.2)',4);path('M-48,-100L-20,-60M32,48L60,88','',5,'rgba(255,255,255,.65)');break;
      case 'stairs':
        for(let i=0;i<8;i++)box(-140+i*34,70-i*34,70,34,2,color||'#765844',4);
        path('M-150,80L140,-210','',8,'#5b483b');break;
      case 'hospitalBed':
        box(-220,-118,440,38,10,'#dce5ec',6);box(-205,-180,112,72,16,'#f4f1e8',5);box(-95,-104,284,42,12,color||'#8fd0ff',4);
        path('M-200,-80L-205,0M200,-80L205,0M-235,-80L-235,0M235,-80L235,0','',10,'#697486');
        path('M-220,-120L-220,-250M-220,-250L220,-250L220,-120','',6,'#697486');break;
      case 'building': case 'landmark': {
        const floors=Math.max(2,Math.min(12,Number(o.floors)||5)),height=floors*95;
        box(-150,-height,300,height,4,color||'#475265',7);box(-170,-height-22,340,26,4,'#596273',6);
        for(let y=-height+24;y<-20;y+=95)for(let x=-110;x<=110;x+=74)box(x,y,42,58,5,o.windowColor||'#a9d8e8',3);
        box(-162,-26,324,30,2,'#303847',5);break;
      }
      case 'ivStand':
        path('M0,90L0,-170M-50,90L50,90M0,-170L42,-170','',8,'#697486');box(30,-230,54,94,10,'#dce5ec',5);
        path('M58,-136L58,-54Q58,-24 26,-24','',4,'#78aeca');break;
      case 'throne':
        box(-112,-320,224,340,26,color||'#70474d',8);box(-146,-104,292,40,12,'#b18a46',7);
        path('M-98,-100L-110,0M98,-100L110,0','',14,'#74512c');break;
      case 'door': {
        const k=Math.max(0,Math.min(1,o.open||0));box(-160,-700,320,700,8,'#222a4c',7);box(-140,-680,280,680,0,'#05070f');
        h.ctx.save();h.ctx.translate(-140,0);h.ctx.scale(1-.82*k,1);box(0,-680,280,680,0,color||'#2c3c6e',7);oval(240,-330,13,13,'#ffd36b',4);h.ctx.restore();
        if(o.text){box(-80,-810,160,80,12,'#f6f1ea',6);words(o.text,0,-768,48,INK)} break;
      }
      case 'window':
        box(-100,-130,200,260,5,color||'#5d7890',7);box(-82,-112,164,224,0,'#a8d6e8',3);
        path('M0,-112L0,112M-82,0L82,0','',8,'#f3eee1');break;
      case 'lamp': case 'streetlamp':
        path('M0,0L0,-520', '',name==='lamp'?7:12,'#39415f');
        if(name==='lamp')path('M-70,-90Q-60,-180 0,-180Q60,-180 70,-90Z','#39415f',7);
        else {path('M0,-520L70,-520L100,-485','',9,'#39415f');box(80,-492,48,26,5,'#ffdf95',4)}
        h.ctx.save();h.ctx.globalAlpha=.5;h.ctx.shadowColor='#fff0c8';h.ctx.shadowBlur=26;oval(name==='lamp'?0:-20,name==='lamp'?-88:-480,30,12,'#fff0c8',2);h.ctx.restore();break;
      case 'clock':
        oval(0,0,62,62,color||'#f4f1e8',6);oval(0,0,4,4,INK,0);
        path(`M0,0L${Math.sin((o.t||0)*.52)*38},${-Math.cos((o.t||0)*.52)*38}M0,0L${Math.sin((o.t||0)*.087)*28},${-Math.cos((o.t||0)*.087)*28}`,'',4);break;
      case 'sun':
        for(let i=0;i<12;i++){const a=i*TAU/12;path(`M${Math.cos(a)*42},${Math.sin(a)*42}L${Math.cos(a)*66},${Math.sin(a)*66}`,'',6,color||'#f5c331')}
        oval(0,0,38,38,color||'#ffd36b',6);break;
      case 'moon': case 'bloodMoon':
        if(name==='bloodMoon'){oval(0,0,54,54,'#a31e38',7);oval(0,0,68,68,'',5);oval(0,0,82,82,'',3)}
        else {oval(0,0,52,52,'#f1e8c9',5);oval(22,-12,48,48,'#111020',0)} break;
      case 'cloud':
        oval(-34,4,34,22,color||'#dce5ec',4);oval(0,-10,42,34,color||'#dce5ec',4);oval(38,5,32,21,color||'#dce5ec',4);box(-35,3,70,24,3,color||'#dce5ec',0);break;
      case 'tree':
        path('M-18,0L-12,-160L12,-160L20,0Z','#654634',5);
        for(const [x,y,r] of [[0,-210,72],[-46,-172,50],[48,-171,52],[0,-258,48]])oval(x,y,r,r*.75,color||'#315b44',5);break;
      case 'mountain':
        path('M-160,0L-52,-205L-5,-130L62,-250L180,0Z',color||'#455267',7);
        path('M-78,-154L-52,-205L-27,-164L-50,-172Z','#e7e8e4',3);path('M28,-190L62,-250L92,-187L62,-202Z','#e7e8e4',3);break;
      case 'candle':
        box(-18,-64,36,82,5,color||'#ead9ad',4);path('M0,-64L0,-81','',4);
        const flicker=1+Math.sin((o.t||0)*19)*.12;h.ctx.save();h.ctx.shadowColor='#ffad44';h.ctx.shadowBlur=24;
        path(`M0,-78Q${-16*flicker},-104 0,-125Q${18*flicker},-104 0,-78Z`,'#ffb347',3,'#e5674a');h.ctx.restore();break;
      case 'lightning':
        path('M12,-90L-38,-12L-4,-12L-20,72L42,-20L8,-20Z',color||'#fff3a0',6);break;
      case 'custom': if(typeof o.draw==='function')o.draw(h.ctx,o); break;
      default: return false;
    }
    return true;
  }
  function gCard(h,o) {
    const flip=Math.max(0,Math.min(1,Number(o.flip)||0)),angle=flip*Math.PI;
    h.ctx.save();h.ctx.scale(Math.max(.04,Math.abs(Math.cos(angle))),1);
    h.box(-64,-42,128,84,8,o.color||'#f5f0df',5);
    if(Math.cos(angle)<0){
      h.box(-54,-33,108,66,5,'#39415f',3);
      for(let y=-22;y<=22;y+=22)for(let x=-42;x<=42;x+=28)h.oval(x,y,3,3,'#f5c331',0);
    }else if(o.symbol === 'heart') h.path('M0,25Q-55,-5 -32,-30Q-12,-48 0,-24Q16,-49 36,-28Q58,-3 0,25Z','#d34c51',3);
    else if(o.symbol === 'star') { const pts=[];for(let i=0;i<10;i++){const r=i%2?13:31,a=-Math.PI/2+i*Math.PI/5;pts.push(`${Math.cos(a)*r},${Math.sin(a)*r}`)}h.path(`M${pts.join('L')}Z`,'#f5c331',3)}
    else if(o.text) h.words(o.text,0,0,Math.min(18,112/Math.max(1,o.text.length)),INK);
    h.ctx.restore();
  }
  const PROP_NAMES = [
    'mobile','pen','pencil','inkwell','book','notebook','scroll','card','coffee','food','cane','revolver','sword','coin','wallet','mic','orb','magnifyingGlass','chair','table','desk','bookshelf','bed','throne','door','window','lamp','streetlamp','clock','sun','moon','bloodMoon','cloud','tree','mountain','candle','lightning','monitor','custom',
    'dagger','spear','shield','staff','potion','portal','treasureChest','systemWindow','constellationStar',
    'laptop','tv','camera','microphoneStand','headphones','serverRack','rocket','chart','briefcase','newspaper',
    'globe','mapScroll','flag','cannon','crown','scales','torch','compass',
    'car','train','bus','bicycle','umbrella','backpack','guitar','suitcase','plate',
    'pillow','couch','alarmClock','wardrobe','mirror','stairs','hospitalBed','ivStand','building','landmark'
  ];
  const props = Object.fromEntries(PROP_NAMES.map(name => [name, (helpers, options) => drawProp(name, helpers, options || {})]));
  props.phone = props.mobile;
  const PROPS = Object.freeze(props);

  const BACKGROUND_NAMES = [
    'ruins','dungeon','starryAbyss','newsroom','lab','cyberGrid','throneRoom','battlefield','library','subway','cafe','classroom','beach',
    'bedroom','livingRoom','kitchen','hospital','rooftop'
  ];
  function drawBackground(name, ctx, W, H, G, t) {
    const path = (d, fill, lw, stroke) => { const p = new Path2D(d); ctx.lineJoin = ctx.lineCap = 'round'; if(fill){ctx.fillStyle=fill;ctx.fill(p)} if(lw){ctx.lineWidth=lw;ctx.strokeStyle=stroke||INK;ctx.stroke(p)} };
    const oval = (x,y,rx,ry,fill,lw) => { ctx.beginPath();ctx.ellipse(x,y,rx,ry,0,0,TAU);if(fill){ctx.fillStyle=fill;ctx.fill()}if(lw){ctx.lineWidth=lw;ctx.strokeStyle=INK;ctx.stroke()} };
    const box = (x,y,w,h,r,fill,lw) => { ctx.beginPath();ctx.roundRect(x,y,w,h,r);if(fill){ctx.fillStyle=fill;ctx.fill()}if(lw){ctx.lineWidth=lw;ctx.strokeStyle=INK;ctx.stroke()} };
    ctx.fillStyle='#10131f';ctx.fillRect(-200,-200,W+400,H+400);
    if(name==='ruins'){
      ctx.fillStyle='#151822';ctx.fillRect(-200,G-90,W+400,H);
      for(let i=-1;i<8;i++){const x=i*W/7;box(x,G-520-(i%3)*90,180,520,4,'#242a38',6);box(x+24,G-470-(i%3)*90,42,470,2,'#141720',3);if(i%2===0)path(`M${x},${G-520-(i%3)*90}L${x+90},${G-590-(i%3)*90}L${x+180},${G-520-(i%3)*90}`,'#242a38',6)}
    }else if(name==='dungeon'){
      ctx.fillStyle='#17151a';ctx.fillRect(-200,G-90,W+400,H);
      for(let i=0;i<5;i++){const x=W*(.08+i*.21);path(`M${x-80},${G-80}L${x-80},${G-520}Q${x},${G-610} ${x+80},${G-520}L${x+80},${G-80}`,'',14,'#34313a')}
      for(let i=0;i<5;i++){const x=W*(.12+i*.2),y=G-420+Math.sin(i)*30;ctx.save();ctx.shadowColor='#ff9a44';ctx.shadowBlur=35;oval(x,y,18,26,'#ffb347',4);ctx.restore()}
    }else if(name==='starryAbyss'){
      ctx.fillStyle='#090916';ctx.fillRect(-200,-200,W+400,H+400);
      for(let i=0;i<180;i++){const x=(i*157)%W,y=(i*i*31+70)%H,r=1+(i*7%4);oval(x,y,r,r,'rgba(220,215,255,.7)',0)}
      ctx.strokeStyle='rgba(143,208,255,.24)';ctx.lineWidth=3;ctx.beginPath();
      for(let i=0;i<7;i++){const x=W*(.12+i*.14),y=H*(.16+(i%3)*.11);if(i===0)ctx.moveTo(x,y);else ctx.lineTo(x,y);oval(x,y,5,5,'#bce4ff',0)}ctx.stroke();
    }else if(name==='newsroom'){
      ctx.fillStyle='#18202a';ctx.fillRect(-200,-200,W+400,H+400);box(W*.5,G-600,W*.36,G-700,12,'#20344c',6);
      for(let i=0;i<18;i++){const x=W*.34+i*W*.018,y=G-540+(i%3)*55;oval(x,y,4,4,i%4?'#8fd0ff':'#d34c51',0)}
      box(W*.18,G-170,W*.64,170,12,'#343945',8);box(W*.23,G-260,W*.54,110,8,'#596273',5);
    }else if(name==='lab'){
      ctx.fillStyle='#101a24';ctx.fillRect(-200,-200,W+400,H+400);
      for(let i=0;i<5;i++){const x=120+i*W/5;box(x,G-620,180,310,8,'#2e3d4a',6);for(let y=G-560;y<G-380;y+=55)oval(x+90,y,52,18,'rgba(143,208,255,.22)',3)}
      box(W*.12,G-160,W*.76,42,6,'#596273',5);
    }else if(name==='cyberGrid'){
      ctx.fillStyle='#080b18';ctx.fillRect(-200,-200,W+400,H+400);
      ctx.strokeStyle='rgba(80,160,255,.38)';ctx.lineWidth=4;
      for(let i=-12;i<=12;i++){const bx=W*.5+i*W*.08;ctx.beginPath();ctx.moveTo(W*.5,G-70);ctx.lineTo(bx,-100);ctx.stroke()}
      for(let i=0;i<18;i++){const y=G-i*i*12;ctx.beginPath();ctx.moveTo(-100,y);ctx.lineTo(W+100,y);ctx.stroke()}
    }else if(name==='throneRoom'){
      ctx.fillStyle='#20151c';ctx.fillRect(-200,-200,W+400,H+400);
      for(const x of[W*.12,W*.88]){box(x,G-760,90,680,8,'#624c50',8);for(let y=G-680;y<G-180;y+=120)oval(x+45,y,62,18,'#a1815e',5)}
      ctx.fillStyle='#7c2634';ctx.fillRect(W*.36,G-90,W*.28,H);path(`M${W*.36},${G-90}L${W*.64},${G-90}`,'',8,'#d7b16b');
    }else if(name==='battlefield'){
      ctx.fillStyle='#7a6f66';ctx.fillRect(-200,-200,W+400,H+400);ctx.fillStyle='#3d3a39';ctx.fillRect(-200,G-90,W+400,H);
      ctx.globalAlpha=.32;for(let i=0;i<12;i++)oval(i*W/11,G-360-(i%3)*60,180,70,'#c1b6a4',0);ctx.globalAlpha=1;
      for(let i=0;i<7;i++){const x=i*W/6;path(`M${x-90},${G-80}Q${x},${G-160} ${x+90},${G-80}Z`,'#34353a',4)}
    }else if(name==='library'){
      ctx.fillStyle='#241a18';ctx.fillRect(-200,-200,W+400,H+400);
      for(let i=0;i<7;i++){const x=i*W/6-20;box(x,G-760,W/9,680,5,'#4c3328',7);for(let y=G-680;y<G-150;y+=112)for(let j=0;j<5;j++)box(x+j*42,y,34,92,3,['#7d4d52','#48677a','#b48a47'][j%3],3)}
    }else if(name==='subway'){
      ctx.fillStyle='#182027';ctx.fillRect(-200,-200,W+400,H+400);
      for(let i=0;i<6;i++){const x=180+i*W/5;box(x,G-660,W*.12,280,10,'#78aeca',7);box(x+18,G-642,W*.12-36,244,5,'#dce8ec',3)}
      for(let i=0;i<5;i++){const x=120+i*W/4;path(`M${x},-100L${x},${G-430}`,'',6,'#555b70');oval(x,G-430,35,35,'',4)}
    }else if(name==='cafe'){
      ctx.fillStyle='#2c201a';ctx.fillRect(-200,-200,W+400,H+400);box(W*.12,G-220,W*.76,130,8,'#5a3d2e',7);
      for(let i=0;i<5;i++){const x=W*(.18+i*.16);path(`M${x},-40L${x},${G-580}`,'',5,'#70482d');ctx.save();ctx.shadowColor='#ffb347';ctx.shadowBlur=30;oval(x,G-560,28,18,'#ffd36b',4);ctx.restore()}
    }else if(name==='classroom'){
      ctx.fillStyle='#23302d';ctx.fillRect(-200,-200,W+400,H+400);box(W*.22,G-760,W*.56,390,8,'#31483e',8);
      ctx.fillStyle='#dde6dd';for(let i=0;i<5;i++)ctx.fillRect(W*.27+i*W*.09,G-680,18,6);
      for(let i=0;i<4;i++){const x=180+i*W/3;box(x,G-300,260,110,8,'#6b4f38',6);path(`M${x+30},${G-190}L${x+20},${G-90}M${x+230},${G-190}L${x+240},${G-90}`,'',8,'#70482d')}
    }else if(name==='beach'){
      ctx.fillStyle='#67aab7';ctx.fillRect(-200,-200,W,G-90);ctx.fillStyle='#d5b777';ctx.fillRect(-200,G-90,W+400,H);
      ctx.fillStyle='#e7eee6';for(let i=0;i<8;i++){ctx.beginPath();ctx.moveTo(i*W/7,G-110);ctx.quadraticCurveTo(i*W/7+100,G-150,i*W/7+180,G-110);ctx.strokeStyle='#e7eee6';ctx.lineWidth=10;ctx.stroke()}
      ctx.fillStyle='#1b5962';ctx.fillRect(-200,G-100,W+400,12);
    }else if(name==='bedroom'){
      ctx.fillStyle='#24253b';ctx.fillRect(-200,-200,W+400,H+400);box(W*.12,G-660,W*.3,420,12,'#293951',8);box(W*.16,G-620,W*.22,340,8,'#87a8c3',5);
      box(W*.58,G-220,W*.3,138,20,'#596a81',8);box(W*.59,G-330,W*.28,120,14,'#f4f1e8',6);
      for(let i=0;i<3;i++){const x=W*(.18+i*.06);path(`M${x},-80L${x},${G-520}`,'',4,'#70482d');oval(x,G-500,32,26,'#ffd36b',4)}
    }else if(name==='livingRoom'){
      ctx.fillStyle='#30251f';ctx.fillRect(-200,-200,W+400,H+400);box(W*.16,G-260,W*.52,190,26,'#596a81',8);box(W*.14,G-360,W*.56,130,24,'#596a81',8);
      box(W*.74,G-560,W*.2,290,8,'#70482d',7);for(let i=0;i<4;i++)box(W*(.76+i*.045),G-530,36,180,4,['#7d4d52','#48677a','#b48a47'][i%3],3);
      box(W*.3,G-690,W*.36,310,8,'#4c3328',7);box(W*.32,G-670,W*.32,270,4,'#354357',3);
    }else if(name==='kitchen'){
      ctx.fillStyle='#34343a';ctx.fillRect(-200,-200,W+400,H+400);box(W*.08,G-320,W*.84,220,4,'#d7d1c2',7);box(W*.1,G-640,W*.8,250,6,'#596273',7);
      for(let i=0;i<5;i++){const x=W*(.13+i*.16);box(x,G-300,150,180,6,'#8e928e',5);oval(x+75,G-280,44,12,'#343945',4)}
      box(W*.36,G-490,W*.3,160,6,'#343945',7);box(W*.39,G-470,W*.24,120,4,'#25272c',4);
    }else if(name==='hospital'){
      ctx.fillStyle='#dce5e7';ctx.fillRect(-200,-200,W+400,H+400);box(W*.1,G-690,W*.8,390,10,'#edf2f2',8);
      for(let i=0;i<5;i++){const x=W*(.18+i*.16);box(x,G-650,130,250,10,'#c7d7dc',6);box(x+14,G-632,102,214,4,'#f8fbfb',3)}
      box(W*.16,G-260,W*.68,100,12,'#c4d2d7',7);ctx.strokeStyle='#36a99b';ctx.lineWidth=5;ctx.beginPath();ctx.moveTo(W*.57,G-440);
      const pulse=Math.floor(t*2)%16;
      for(let i=0;i<16;i++){const x=W*.57+i*W*.018,beat=(i-pulse+16)%16,y=G-440+(beat===2?-46:beat===3?14:0);ctx.lineTo(x,y)}ctx.lineTo(W*.9,G-440);ctx.stroke();
    }else if(name==='rooftop'){
      ctx.fillStyle='#151a2b';ctx.fillRect(-200,-200,W+400,G-90);for(let i=0;i<100;i++){const x=(i*157)%W,y=(i*97)%Math.max(1,G-220);oval(x,y,2,2,'rgba(255,255,255,.7)',0)}
      ctx.fillStyle='#292c38';ctx.fillRect(-200,G-270,W+400,H+400);box(-200,G-330,W+400,70,0,'#383d4b',6);
      for(let i=0;i<9;i++){const x=i*W/8;box(x,G-620-rnd(i)*270,150,300,0,'#202633',5);for(let j=0;j<4;j++)box(x+20+j*30,G-580,14,24,2,'#d7b16b',0)}
    }
  }
  const BACKGROUNDS = Object.freeze(Object.fromEntries(BACKGROUND_NAMES.map(name => [name, (ctx,W,H,G,t) => drawBackground(name,ctx,W,H,G,t)])));

  function drawEffect(name, ctx, t, W, H) {
    ctx.save();
    if(name==='embers'){
      for(let i=0;i<110;i++){const x=(i*157+t*22*(.5+i%5*.08))%W,y=(H-i*83-t*55*(.6+i%7*.07)+1000)%H;ctx.beginPath();ctx.fillStyle=i%4?'#ff9a44':'#fff1a1';ctx.ellipse(x,y,3+i%3,6+i%4,0,0,TAU);ctx.fill()}
    }else if(name==='snow'){
      for(let i=0;i<130;i++){const x=(i*191+Math.sin(t+i)*18)%W,y=(i*67+t*38)%H;ctx.beginPath();ctx.fillStyle='rgba(245,248,255,.78)';ctx.arc(x,y,2+i%5,0,TAU);ctx.fill()}
    }else if(name==='speedLines'){
      ctx.strokeStyle='rgba(230,240,255,.72)';ctx.lineWidth=5;ctx.lineCap='round';
      for(let i=0;i<24;i++){const side=i%2?-1:1,a=i*.27,x=side>0?W:0,y=i*H/24;ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(side>0?W*.58:W*.42,y+(i%3-1)*70);ctx.stroke()}
    }else if(name==='vignette'){
      const g=ctx.createRadialGradient(W/2,H/2,Math.min(W,H)*.25,W/2,H/2,Math.max(W,H)*.68);g.addColorStop(0,'rgba(0,0,0,0)');g.addColorStop(1,'rgba(0,0,0,.72)');ctx.fillStyle=g;ctx.fillRect(0,0,W,H);
    }else if(name==='flash'){
      const p=Math.abs(Math.sin(t*18));ctx.fillStyle=`rgba(255,248,220,${.15+p*.65})`;ctx.fillRect(0,0,W,H);
    }else if(name==='glitch'){
      ctx.globalCompositeOperation='screen';ctx.fillStyle='rgba(70,190,255,.18)';
      for(let i=0;i<20;i++){const y=(i*97+t*260)%H;ctx.fillRect((i%3)*W*.08,y,W*(.18+i%5*.05),4+i%3*3)}
      ctx.fillStyle='rgba(220,50,100,.12)';for(let i=0;i<8;i++)ctx.fillRect((i*211)%W,(i*137+t*180)%H,180,7);
    }else if(name==='shockwave'){
      const radius=((t%1.2)/1.2)*Math.max(W,H)*.7;ctx.strokeStyle='rgba(255,245,210,.8)';ctx.lineWidth=12;ctx.beginPath();ctx.arc(W*.5,H*.78,radius,0,TAU);ctx.stroke();
    }
    ctx.restore();
  }
  const EFFECT_NAMES = ['embers','snow','speedLines','vignette','flash','glitch','shockwave'];
  const EFFECTS = Object.freeze(Object.fromEntries(EFFECT_NAMES.map(name => [name, (ctx,t,W,H) => drawEffect(name,ctx,t,W,H)])));

  function interact(scene, actorA, actorB, type, options = {}) {
    if (!scene || !INTERACTIONS[type]) throw new TypeError(`Unknown scene interaction: ${type}`);
    const item = { actorA, actorB, type, options };
    (scene.interactions || (scene.interactions = [])).push(item);
    return item;
  }
  function withInteractions(scene) {
    scene.interactions = scene.interactions || [];
    scene.interact = (actorA, actorB, type, options) => interact(scene, actorA, actorB, type, options);
    return scene;
  }
  function withCamera(scene) {
    scene.camera = options => {
      scene.cameraSettings = { ...(scene.cameraSettings || {}), ...options };
      return scene;
    };
    return scene;
  }

  function drawFace(h, mood, look, blink, cy, t, mouthOpen, eyes, mouth, inkColor) {
    const ink = inkColor || INK;
    const e = expressionState(mood, t, blink), [lx, ly] = look || [0, 0];
    if (eyes === 'closed' || eyes === 'dead') e.eye = 1.5;
    if (eyes === 'happy') e.eye = 5;
    if (eyes === 'shocked') e.eye = 15;
    if (eyes === 'sad') e.brow = 7;
    if (eyes === 'angry') e.brow = -9;
    for (const side of [-1, 1]) {
      const x = side * 21 + lx, y = cy - 4 + ly + (e.gaze || 0);
      if (eyes === 'sparkle') {
        h.oval(x,y,8,8,'#fff2a1',3);
        h.path(`M${x-13},${y}L${x+13},${y}M${x},${y-13}L${x},${y+13}`,'',3,'#fff2a1');
      } else if (eyes === 'closed') h.path(`M${x-8},${y}Q${x},${y+7} ${x+8},${y}`,'',4);
      else if (eyes !== 'dead') h.oval(x, y, 6.5 * e.pupil, Math.max(1.5, e.eye), ink);
      const bx = side * 22 + lx, by = cy - 30 + ly;
      h.path(`M${bx-side*12},${by+e.brow}L${bx+side*12},${by-e.brow*.25}`,'',6);
    }
    const x = lx * .8, y = cy + 26 + ly * .6, open = mouthOpen === undefined ? 0 : mouthOpen;
    if (mouth === 'gasp' || mouth === 'yawn') h.oval(x,y+2,mouth==='yawn'?12:8,mouth==='yawn'?10:9,ink);
    else if (mouth === 'grit') h.path(`M${x-14},${y}L${x+14},${y}M${x-10},${y-4}L${x-10},${y+4}M${x},${y-4}L${x},${y+4}M${x+10},${y-4}L${x+10},${y+4}`,'',3);
    else if (mouth === 'smile') h.path(`M${x-14},${y-3}Q${x},${y+13} ${x+14},${y-3}`,'',5.5);
    else if (mouth === 'frown') h.path(`M${x-12},${y+5}Q${x},${y-5} ${x+12},${y+5}`,'',5.5);
    else if (mouth === 'talk' || e.mouth > 1 || open > .1) h.oval(x, y + 2, 7 + open * 5, 3 + Math.max(e.mouth, 0) * 2 + open * 6, ink);
    else if (e.mouth > 0) h.path(`M${x-14},${y-3}Q${x},${y+13+e.mouth*2} ${x+14},${y-3}`,'',5.5);
    else if (e.mouth < 0) h.path(`M${x-12},${y+5}Q${x},${y-5+e.mouth*2} ${x+12},${y+5}`,'',5.5);
    else h.path(`M${x-9},${y}L${x+9},${y}`,'',5.5);
    if(e.blush)for(const side of [-1,1])h.path(`M${side*31-7},${cy+17}l7,2m-5,4l7,2`,'',2,'rgba(210,91,105,.7)');
    if(e.tears)for(const side of [-1,1])h.path(`M${side*24},${cy+3}q-8,16 0,23q8,-7 0,-23Z`,'#8fd0ff',3);
    if(e.sweat)h.path(`M64,${cy-31}q-12,18 0,24q12,-6 0,-24Z`,'#8fd0ff',4);
    if(e.vein)h.path(`M-48,${cy-34}l8,8l8,-8l8,8`,'',4,'#c83342');
    return e;
  }

  root.STICKMAN_LIB = Object.freeze({
    INK, SKIN, CHARACTERS, EXPRESSIONS, ACTIONS: Object.freeze(ACTIONS), POSES: Object.freeze(POSES),
    PROPS, LIGHTING, BACKGROUNDS, background: BACKGROUNDS,
    EFFECTS, effects: EFFECTS, EFFECT_NAMES, BACKGROUND_NAMES,
    INTERACTIONS, CHARACTER_SIZES, EYES, MOUTHS, HAIRSTYLES, OUTFITS, BUILDS, EYEWEAR,
    FACIAL_HAIR, FACE_MARKS, HEADGEAR, BACK_GEAR, CHARACTER_PRESETS, actionState, expressionState, drawFace, keyframe,
    interact, withInteractions, withCamera
  });
})(typeof window !== 'undefined' ? window : globalThis);
