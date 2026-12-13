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
  const ACTIONS = ['idle', 'walk', 'run', 'talk', 'eat', 'drink', 'type', 'write'];
  const POSES = ['thinking', 'scared', 'point', 'armsCrossed', 'handsUp', 'headache', 'sit', 'bow'];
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
    let start = t;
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
    return result;
  }

  function drawProp(name, h, o) {
    const { path, oval, box, words } = h, color = o.color;
    const outlined = (fill, lw) => fill || '#ead9ad';
    switch (name) {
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
        box(-220,-90,440,44,12,color||'#596a81',6);box(-200,-178,125,94,22,'#f4f1e8',5);
        path('M-210,-45L-200,0M190,-45L200,0','',13,'#5b483b');break;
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
  const PROP_NAMES = ['mobile','pen','pencil','inkwell','book','notebook','scroll','card','coffee','food','cane','revolver','sword','coin','wallet','mic','orb','magnifyingGlass','chair','table','desk','bookshelf','bed','throne','door','window','lamp','streetlamp','clock','sun','moon','bloodMoon','cloud','tree','mountain','candle','lightning','monitor','custom'];
  const props = Object.fromEntries(PROP_NAMES.map(name => [name, (helpers, options) => drawProp(name, helpers, options || {})]));
  props.phone = props.mobile;
  const PROPS = Object.freeze(props);

  function drawFace(h, mood, look, blink, cy, t, mouthOpen) {
    const e = expressionState(mood, t, blink), [lx, ly] = look || [0, 0];
    for (const side of [-1, 1]) {
      const x = side * 21 + lx, y = cy - 4 + ly + (e.gaze || 0);
      h.oval(x, y, 6.5 * e.pupil, Math.max(1.5, e.eye), INK);
      const bx = side * 22 + lx, by = cy - 30 + ly;
      h.path(`M${bx-side*12},${by+e.brow}L${bx+side*12},${by-e.brow*.25}`,'',6);
    }
    const x = lx * .8, y = cy + 26 + ly * .6, open = mouthOpen === undefined ? 0 : mouthOpen;
    if (e.mouth > 1 || open > .1) h.oval(x, y + 2, 7 + open * 5, 3 + Math.max(e.mouth, 0) * 2 + open * 6, INK);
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
    PROPS, LIGHTING, actionState, expressionState, drawFace, keyframe
  });
})(typeof window !== 'undefined' ? window : globalThis);
