'use strict';
const INK='#16161d', SKIN='#fbfbf8', TAU=Math.PI*2;
const STICKMAN_LIB=window.STICKMAN_LIB||null;
const clamp=v=>Math.max(0,Math.min(1,v)), lerp=(a,b,t)=>a+(b-a)*t;
const eio=t=>t<.5?4*t*t*t:1-Math.pow(-2*t+2,3)/2;
const eback=t=>t>=1?1:1+2.7*(t-1)**3+1.7*(t-1)**2;
const rnd=n=>{const x=Math.sin(n*127.1+311.7)*43758.5453;return x-Math.floor(x)};
// any value may be keyframed: [[seconds,value],...]; numbers ease, text switches
function val(v,t,d){
  if(v===undefined)return d;
  if(!Array.isArray(v)||!Array.isArray(v[0]))return v;
  if(t<=v[0][0])return v[0][1];
  for(let i=1;i<v.length;i++){const[a,x]=v[i-1],[b,y]=v[i];
    if(t<b)return typeof x==='number'?lerp(x,y,eio(clamp((t-a)/(b-a)))):x;}
  return v[v.length-1][1];
}
function parseSRT(s){
  const sec=x=>x.trim().replace(',','.').split(':').reduce((a,n)=>a*60+ +n,0);
  return s.replace(/\r|\uFEFF/g,'').split(/\n\s*\n/).flatMap(b=>{
    const L=b.split('\n'),i=L.findIndex(l=>l.includes('-->'));if(i<0)return[];
    const[start,end]=L[i].split('-->').map(x=>sec(x.trim().split(' ')[0]));
    return[{start,end,text:L.slice(i+1).join(' ').replace(/<[^>]+>/g,'').trim()}];
  });
}
// long lines become 2-4 word captions; time is shared by character count
function chunk(cues){
  return cues.flatMap(c=>{const w=c.text.split(/\s+/),n=Math.ceil(w.length/4),out=[];let t=c.start;
    for(let i=0;i<n;i++){const text=w.slice(Math.round(i*w.length/n),Math.round((i+1)*w.length/n)).join(' ');
      const end=t+(c.end-c.start)*text.length/Math.max(1,c.text.length-n+1);
      out.push({start:t,end:Math.min(end,c.end),text});t=end;}
    return out;});
}
// ---------- drawing helpers ----------
let g,activeInk=INK;
function paint(fill,lw,stroke=activeInk){if(fill){g.fillStyle=fill;g.fill()}if(lw){g.lineWidth=lw;g.strokeStyle=stroke;g.stroke()}}
function path(d,fill,lw,stroke){const p=new Path2D(d);g.lineJoin=g.lineCap='round';if(fill){g.fillStyle=fill;g.fill(p)}if(lw){g.lineWidth=lw;g.strokeStyle=stroke||activeInk;g.stroke(p)}}
function oval(x,y,rx,ry,fill,lw){g.beginPath();g.ellipse(x,y,rx,ry,0,0,TAU);paint(fill,lw)}
function box(x,y,w,h,r,fill,lw){g.beginPath();g.roundRect(x,y,w,h,r);paint(fill,lw)}
function words(s,x,y,size,col){g.fillStyle=col;g.font=`800 ${size}px Inter,"Segoe UI",sans-serif`;g.textAlign='center';g.textBaseline='middle';g.fillText(s,x,y)}
function light(x,y,tx,ty,spread,col){ // one motivated light: cone + pool
  g.save();g.globalCompositeOperation='screen';
  const gr=g.createLinearGradient(x,y,tx,ty);gr.addColorStop(0,col+'88');gr.addColorStop(1,col+'14');
  path(`M${x-25},${y}L${x+25},${y}L${tx+spread},${ty}L${tx-spread},${ty}Z`,gr);
  oval(tx,ty,spread,spread*.17,col+'30');g.restore();
}
// ---------- props (origin = centre, or base for large ones) ----------
const PROPS={
  phone:o=>{box(-24,-42,48,84,10,INK);box(-18,-34,36,66,5,o.color||'#8fd0ff');if(o.text)words(o.text,0,-8,14,INK)},
  orb:o=>{g.save();g.shadowColor=o.color||'#ffd36b';g.shadowBlur=50;oval(0,0,28,28,o.color||'#ffd36b',5);g.restore()},
  mic:()=>{box(-7,-20,14,60,6,'#555b70',5);oval(0,-32,19,21,'#cfd3da',5)},
  coin:()=>{oval(0,0,25,25,'#f5c331',6);words('$',0,2,30,INK)},
  wallet:()=>{box(-40,-28,80,56,9,'#8a5a36',6);box(8,-10,34,22,5,'#6e452a',4)},
  table:o=>{box(-230,-190,460,30,8,o.color||'#5a3d2e',7);path('M-190,-160L-200,0M190,-160L200,0','',16)},
  lamp:()=>{path('M0,-900L0,-90','',7);path('M-70,0Q-60,-90 0,-90Q60,-90 70,0Z','#39415f',7);oval(0,4,34,12,'#fff0c8')},
  door:o=>{const k=clamp(o.open||0);box(-160,-700,320,700,8,'#222a4c',7);box(-140,-680,280,680,0,'#05070f');
    g.save();g.translate(-140,0);g.scale(1-.82*k,1);box(0,-680,280,680,0,o.color||'#2c3c6e',7);oval(240,-330,13,13,'#ffd36b',4);g.restore();
    if(o.text){box(-80,-810,160,80,12,'#f6f1ea',6);words(o.text,0,-768,48,INK)}},
  cane:()=>{g.save();g.rotate(-.16);path('M0,70L0,-70Q0,-105 28,-105Q55,-105 55,-80','',11,'#70482d');oval(55,-80,6,6,'#d7b16b',3);g.restore()},
  scroll:o=>{box(-76,-34,152,68,8,o.color||'#ead9ad',5);oval(-76,0,12,35,'#c7ae7c',4);oval(76,0,12,35,'#c7ae7c',4);
    if(o.text)words(o.text,0,1,Math.min(18,180/Math.max(1,o.text.length)),INK)},
  book:o=>{path('M0,-48Q-40,-62 -82,-45L-82,48Q-38,30 0,48Q38,30 82,48L82,-45Q40,-62 0,-48Z','#f4e7c9',6);
    path('M0,-44L0,44M-68,-26Q-38,-34 -12,-25M12,-25Q38,-34 68,-26M-68,-4Q-38,-12 -12,-3M12,-3Q38,-12 68,-4','',3,'#9b8c72');
    const text=String(o.text||''),shown=text.slice(0,Math.ceil(text.length*clamp(o.progress??1))).slice(0,24);
    if(shown){const lines=[shown.slice(0,12),shown.slice(12,24)];lines.forEach((line,i)=>{if(line)words(line,0,8+i*18,Math.min(15,165/line.length),INK)})}},
  card:o=>{box(-64,-42,128,84,8,o.color||'#f5f0df',5);if(o.text)words(o.text,0,0,Math.min(20,112/Math.max(1,o.text.length)),INK)},
  monitor:o=>{box(-90,-65,180,120,10,'#343945',7);box(-78,-53,156,94,4,o.color||'#8fd0ff',3);path('M0,55L0,76M-38,78L38,78','',8,'#343945');
    if(o.text)words(o.text,0,-7,Math.min(22,140/Math.max(1,o.text.length)),INK)},
  custom:o=>{if(typeof o.draw==='function')o.draw(g,o)}
};
if(STICKMAN_LIB){
  const libHelpers={ctx:null,path:(...a)=>path(...a),oval:(...a)=>oval(...a),box:(...a)=>box(...a),words:(...a)=>words(...a),
    glow:(x,y,r,color,alpha)=>{g.save();g.globalAlpha=alpha??.25;g.shadowColor=color;g.shadowBlur=r*2;oval(x,y,r,r,color,0);g.restore()}};
  for(const [name,draw] of Object.entries(STICKMAN_LIB.PROPS))
    PROPS[name]=o=>{libHelpers.ctx=g;draw(libHelpers,o)};
  PROPS.phone=PROPS.mobile;
}
// ---------- the stick figure (origin between the feet, ~420 tall) ----------
function limb(sx,sy,a,bend){const r=a*Math.PI/180,q=(a+bend)*Math.PI/180,ex=sx+Math.sin(r)*62,ey=sy+Math.cos(r)*62,hx=ex+Math.sin(q)*58,hy=ey+Math.cos(q)*58;
  return{d:`M${sx},${sy}L${ex},${ey}L${hx},${hy}`,sx,sy,ex,ey,hx,hy}}
function drawBackHair(style,color,hy){
  if(style==='long')path(`M-60,${hy-20}Q-95,${hy+80} -55,${hy+95}L55,${hy+95}Q95,${hy+80} 60,${hy-20}Z`,color,7);
  if(style==='longStraight')path(`M-58,${hy-20}Q-90,${hy+50} -72,${hy+175}Q-42,${hy+210} -34,${hy+92}L0,${hy+120}L34,${hy+92}Q42,${hy+210} 72,${hy+175}Q90,${hy+50} 58,${hy-20}Z`,color,6);
  if(style==='bob')path(`M-58,${hy-24}Q-70,${hy-76} 0,${hy-66}Q70,${hy-76} 58,${hy-24}L76,${hy+80}Q54,${hy+112} 32,${hy+78}L0,${hy+100}L-32,${hy+78}Q-54,${hy+112} -76,${hy+80}Z`,color,6);
  if(style==='ponytail'){
    path(`M38,${hy-35}Q84,${hy-34} 72,${hy+2}Q104,${hy+80} 66,${hy+148}Q46,${hy+108} 53,${hy+48}L30,${hy-12}Z`,color,6);oval(59,hy-8,11,11,'#d7b16b',3);
  }
  if(style==='twinTails'){
    for(const s of[-1,1])path(`M${s*42},${hy-36}Q${s*82},${hy-46} ${s*76},${hy+4}Q${s*100},${hy+74} ${s*64},${hy+142}Q${s*42},${hy+106} ${s*54},${hy+34}Z`,color,6);
  }
  if(style==='bun')oval(0,hy-66,26,26,color,7);
  if(style==='braid'){
    path(`M45,${hy-28}Q74,${hy+35} 56,${hy+150}`,'',20,color);
    for(let i=0;i<6;i++)oval(56+(i%2?7:-7),hy+2+i*24,11,17,color,4);
  }
  if(style==='curly'){
    for(const [x,y,r] of [[-48,-28,20],[-32,-56,22],[0,-68,23],[32,-56,22],[48,-28,20],[-58,12,16],[58,12,16]])oval(x,hy+y,r,r,color,5);
  }
}
function drawFrontHair(style,color,hy){
  if(style==='tuft')path(`M-10,${hy-60}q2,-26 22,-24q-16,6 -8,22`,'',6,color);
  if(style==='short'||style==='buzz'||style==='bun'||style==='long')path(`M-60,${hy-12}Q-56,${hy-66} 0,${hy-64}Q56,${hy-66} 60,${hy-12}Q30,${hy-40} 0,${hy-40}Q-30,${hy-40} -60,${hy-12}Z`,color,7);
  if(style==='spiky')path(`M-58,${hy-16}L-58,${hy-46}L-42,${hy-38}L-38,${hy-76}L-16,${hy-48}L-4,${hy-91}L15,${hy-49}L43,${hy-78}L42,${hy-40}L60,${hy-52}L58,${hy-13}Q0,${hy-39} -58,${hy-16}Z`,color,6);
  if(style==='messy')path(`M-60,${hy-12}Q-68,${hy-48} -46,${hy-48}L-56,${hy-77}L-20,${hy-54}L-24,${hy-86}L4,${hy-55}L24,${hy-82}L30,${hy-52}L60,${hy-68}L52,${hy-37}L62,${hy-14}Q0,${hy-38} -60,${hy-12}Z`,color,6);
  if(style==='parted')path(`M-60,${hy-12}Q-64,${hy-63} -10,${hy-66}Q40,${hy-67} 60,${hy-28}L54,${hy-12}Q20,${hy-42} -10,${hy-43}Q-32,${hy-42} -60,${hy-12}Z`,color,6);
  if(style==='curly')for(const [x,y,r] of [[-48,-30,18],[-28,-54,19],[0,-63,21],[29,-54,19],[48,-30,18],[-8,-38,17],[24,-34,15]])oval(x,hy+y,r,r,color,4);
  if(style==='mohawk')path(`M-16,${hy-30}Q-18,${hy-90} 0,${hy-112}Q18,${hy-90} 16,${hy-30}Z`,color,6);
}
function drawBackGear(style,o,hy,sh,hip,phase){
  const c=o.accentColor||o.outfitColor||o.coat||'#315b72',sway=Math.sin(phase)*12;
  if(style==='backpack'){
    path(`M-45,${sh+12}Q-88,${sh+8} -82,${sh+74}L-70,${hip-8}Q-42,${hip+4} -34,${hip-20}Z`,c,6);
    path(`M-68,${sh+55}Q-55,${sh+38} -38,${sh+58}L-38,${sh+98}L-72,${sh+100}Z`,o.accentColor||'#47677a',4);
  }else if(style==='swordSheath'){
    path(`M-50,${sh+26}L-93,${hip+45}`,'',17,c);path(`M-57,${sh+34}L-99,${hip+49}`,'',5,'#cfd5dc');path(`M-63,${sh+18}L-42,${sh+40}`,'',8,'#d7b16b');
  }else if(style==='wings'){
    path(`M-40,${sh+14}Q-128,${sh-42} -128,${sh+28}Q-122,${hip-22} -44,${hip-5}Z`,o.outfitColor||'#e8edf4',5);
    path(`M40,${sh+14}Q128,${sh-42} 128,${sh+28}Q122,${hip-22} 44,${hip-5}Z`,o.outfitColor||'#e8edf4',5);
    for(const s of[-1,1])for(let i=0;i<3;i++)path(`M${s*48},${sh+22+i*12}Q${s*(90+i*12)},${sh+42+i*16} ${s*(112+i*7)},${sh+58+i*18}`,'',3,'#cfd5dc');
  }
  if(o.outfit==='cape'||o.outfit==='trenchCoat'||o.outfit==='robe'||o.outfit==='kingRobe'){
    const color=o.outfitColor||o.coat||'#514080',hem=o.outfit==='trenchCoat'?hip+48:hip+12;
    path(`M-40,${sh+8}Q-68,${sh+38} -76,${hem}Q${sway},${hem+25} 0,${hem-2}Q${-sway},${hem+25} 76,${hem}Q68,${sh+38} 40,${sh+8}Z`,color,6);
    if(o.outfit==='kingRobe')path(`M-32,${sh+18}L0,${hem-12}L32,${sh+18}`,'',5,o.accentColor||'#f5c331');
  }
}
function drawOutfitDetails(o,sh,hip,width,hem,phase){
  const outfit=o.outfit||'none',c=o.outfitColor||o.coat||'#e5674a',accent=o.accentColor||'#f4f1e8';
  if(outfit==='none')return;
  if(outfit==='casual'||outfit==='hoodie'){
    path(`M-${width*.45},${sh+4}L-${width*.28},${sh+46}M${width*.45},${sh+4}L${width*.28},${sh+46}`,'',5,accent);
    if(outfit==='hoodie'){path(`M-24,${sh-4}Q0,${sh+12} 24,${sh-4}L18,${sh+31}L0,${sh+45}L-18,${sh+31}Z`,'',4,accent);path(`M0,${sh+42}L0,${hip-15}`,'',3,accent)}
  }else if(outfit==='suit'||outfit==='schoolUniform'||outfit==='military'){
    path(`M-22,${sh+4}L-4,${sh+34}L-12,${hip-12}M22,${sh+4}L4,${sh+34}L12,${hip-12}`,'',5,accent);
    if(outfit==='suit'||outfit==='schoolUniform')path(`M-8,${sh+5}L8,${sh+5}L5,${sh+25}L12,${hip-20}L0,${hip-8}L-12,${hip-20}L-5,${sh+25}Z`,o.accentColor||o.tieColor||'#d34c51',3);
    if(outfit==='military'){oval(-width*.42,sh+14,11,11,accent,3);oval(width*.42,sh+14,11,11,accent,3);path(`M-18,${sh+14}L18,${sh+14}`,'',4,accent)}
    if(outfit==='schoolUniform')path(`M-42,${hip-20}L0,${hip-2}L42,${hip-20}`,'',4,accent);
  }else if(outfit==='labCoat'){
    path(`M-22,${sh+5}L-5,${sh+35}L-18,${hip+5}M22,${sh+5}L5,${sh+35}L18,${hip+5}`,'',5,accent);
    path(`M-34,${hip-42}L-10,${hip-42}L-8,${hip-24}L-36,${hip-24}Z`,'',3,'#b9c3c6');
  }else if(outfit==='pajamas'){
    for(let y=sh+30;y<hip-12;y+=24)path(`M-30,${y}L30,${y}`,'',4,accent);
    path(`M-50,${hip+10}L-12,${hip+10}M12,${hip+10}L50,${hip+10}`,'',4,accent);
  }else if(outfit==='trenchCoat'){
    path(`M-28,${sh+10}L-18,${hip+30}M28,${sh+10}L18,${hip+30}M-30,${sh+24}L-12,${sh+40}M30,${sh+24}L12,${sh+40}`,'',5,accent);
    path(`M-44,${hip+15}Q0,${hip+45+Math.sin(phase)*8} 44,${hip+15}`,'',5,c);
  }else if(outfit==='armor'){
    path(`M-36,${sh+12}Q0,${sh-10} 36,${sh+12}L30,${hip-8}Q0,${hip+8} -30,${hip-8}Z`,'',6,accent);
    oval(-width*.53,sh+20,20,17,c,5);oval(width*.53,sh+20,20,17,c,5);path(`M-12,${sh+15}L0,${hip-16}L12,${sh+15}`,'',4,accent);
  }else if(outfit==='robe'||outfit==='kingRobe'){
    path(`M-20,${sh+8}L0,${hip+12}L20,${sh+8}`,'',5,accent);
    for(let y=hip-8;y>sh+38;y-=26)path(`M-34,${y}Q0,${y+8} 34,${y}`,'',2,'rgba(255,255,255,.28)');
  }else if(outfit==='cape'){
    path(`M-22,${sh+12}L0,${sh+24}L22,${sh+12}`,'',5,accent);
  }
}
function face(mood,[lx,ly],blink,cy){
  const B={neutral:[0,0],worried:[-9,5],sly:[7,-4],happy:[-3,-3],surprised:[-10,-10],sad:[-8,6],angry:[9,-7]}[mood]||[0,0];
  for(const s of[-1,1]){oval(s*21+lx,cy-4+ly,6.5,Math.max(1.5,(mood==='surprised'?13:10)*blink),activeInk);
    const bx=s*22+lx,by=cy-30+ly;path(`M${bx-s*12},${by+B[0]}L${bx+s*12},${by+B[1]}`,'',6)}
  const x=lx*.8,y=cy+26+ly*.6;
  if(mood==='surprised')return oval(x,y+2,8,10,activeInk);
  path({worried:`M${x-12},${y+3}q6,-6 12,0q6,6 12,0`,sly:`M${x-12},${y+2}Q${x+2},${y+8} ${x+14},${y-4}`,
    happy:`M${x-14},${y-3}Q${x},${y+14} ${x+14},${y-3}`,sad:`M${x-12},${y+6}Q${x},${y-6} ${x+12},${y+6}`,
    angry:`M${x-12},${y+5}Q${x},${y-3} ${x+12},${y+5}`}[mood]||`M${x-9},${y}L${x+9},${y}`,'',5.5);
}
function figure(o){
  const previousInk=activeInk;activeInk=o.inkColor||INK;
  const skin=o.skinColor||SKIN,outfit=o.outfit||'none',outfitColor=o.outfitColor||o.coat||'#e5674a';
  const build=o.build||'slim',shoulder={slim:46,athletic:53,stocky:61,muscular:64}[build]||46;
  const bodyWidth={slim:56,athletic:63,stocky:72,muscular:68}[build]||56,limbWidth=build==='muscular'?12:build==='athletic'||build==='stocky'?10:9;
  const w=o.walk||0,bob=o.walk?Math.abs(Math.sin(w))*6:(o.bob||0),crouch=o.crouching?76:0,hip=-150+crouch-bob,sh=-282+crouch-bob,hy=-352+crouch-bob;
  const step=o.walk?Math.sin(w)*34:0,swing=o.walk?Math.sin(w)*22:0,coat=o.labCoat?'#f4f4f2':(o.coat||'#e5674a');
  const phase=(o.t||0)*6+w;
  g.save();g.translate(o.x,o.y);g.scale(o.s*(o.facing||1),o.s);g.rotate((o.bodyAngle||0)*Math.PI/180);
  oval(0,2,70,11,'rgba(0,0,0,.25)');
  if(o.aura){g.save();g.globalAlpha=.35;g.shadowColor=o.aura;g.shadowBlur=35;g.beginPath();g.ellipse(0,-205,106,225,0,0,TAU);g.strokeStyle=o.aura;g.lineWidth=8;g.stroke();g.restore()}
  if(o.hood)path(`M-68,${hy+18}Q-78,${hy-84} 0,${hy-94}Q78,${hy-84} 68,${hy+18}L55,${hy+44}L-55,${hy+44}Z`,o.hoodColor||coat,7);
  drawBackGear(o.backGear||'none',o,hy,sh,hip,phase);
  const drawLeg=d=>{
    path(d,'',limbWidth+(outfit==='none'?0:6));
    if(outfit!=='none')path(d,'',limbWidth,outfitColor);
  };
  if(o.sitting||o.kneeling||o.lying){
    drawLeg(`M-14,${hip}L-50,${hip+35}L-44,${hip+72}M14,${hip}L50,${hip+35}L44,${hip+72}`);
    path(`M-60,${hip+72}l30,0M30,${hip+72}l30,0`,'',limbWidth);
  }else [[-20-step,-10-(o.walk?Math.max(0,-Math.sin(w))*14:0),-14],[20+step,-10-(o.walk?Math.max(0,Math.sin(w))*14:0),14]].forEach(([fx,fy,h])=>{
    drawLeg(`M${h},${hip}L${fx},${fy-6}`);path(`M${fx-16},${fy+4}q-2,-16 14,-16l10,0q20,2 22,16z`,skin,5.5)});
  g.save();
  if(o.bodyTilt){g.translate(0,hip);g.rotate(o.bodyTilt*Math.PI/180);g.translate(0,-hip)}
  const L=limb(-40,sh+10,(o.armL??-10)+swing,o.elbowL||0),R=limb(40,sh+10,(o.armR??10)-swing,o.elbowR||0);
  path(L.d,'',limbWidth+(outfit==='none'?0:7));
  if(outfit!=='none')path(L.d,'',limbWidth+1,outfitColor);
  oval(L.hx,L.hy,15,15,skin,5.5);
  const b=build==='slim'&&o.labCoat?62:bodyWidth,torsoColor=outfit==='none'?coat:outfitColor;
  if(build==='slim')path(`M-46,${sh}Q0,${sh-16} 46,${sh}L${b},${hip+6}Q0,${hip+18} ${-b},${hip+6}Z`,torsoColor,7);
  else path(`M-${shoulder},${sh+8}Q-${shoulder},${sh-18} 0,${sh-18}Q${shoulder},${sh-18} ${shoulder},${sh+8}L${b},${hip-2}Q${b},${hip+22} 0,${hip+22}Q-${b},${hip+22} -${b},${hip-2}Z`,torsoColor,7);
  if(o.blanketColor&&o.lying)path(`M-52,${sh+8}Q0,${sh-6} 52,${sh+8}L${b},${hip+4}Q0,${hip+20} ${-b},${hip+4}Z`,o.blanketColor,5);
  path(`M0,${sh+4}L0,${hip+10}M-30,${hip-34}l20,0M10,${hip-34}l20,0`,'',4,'rgba(0,0,0,.4)');
  drawOutfitDetails(o,sh,hip,shoulder,hip,phase);
  if(o.scarf)path(`M-38,${sh-6}Q0,${sh+18} 38,${sh-6}L34,${sh+10}Q0,${sh+32} -34,${sh+10}Z`,o.scarf,5);
  if(o.tie){const tieColor=typeof o.tie==='string'?o.tie:(o.tieColor||'#e5674a');
    path(`M-10,${sh+1}L10,${sh+1}L7,${sh+18}L14,${sh+50}L0,${sh+62}L-14,${sh+50}L-7,${sh+18}Z`,tieColor,3)}
  g.translate(0,hy+50);g.rotate((o.headTilt||0)*Math.PI/180);g.translate(0,-hy-50);
    const hair=o.hair===undefined?'tuft':o.hair,hc=o.hairColor||'#4a3428';
    drawBackHair(hair,hc,hy);
    oval(0,hy,62,62,skin,7);
    drawFrontHair(hair,hc,hy);
  const legacyMood=['neutral','happy','worried','sly','surprised','sad','angry'].includes(o.expressionSource||o.mood);
    if(STICKMAN_LIB&&(!legacyMood||Array.isArray(o.expressionSource)||o.mouthOpen!==undefined||o.eyes||o.mouth||o.inkColor))STICKMAN_LIB.drawFace({
    path:(...a)=>path(...a),oval:(...a)=>oval(...a)
    },o.expressionSource||o.mood||'neutral',o.look||[0,0],o.blink??1,hy+6,o.t||0,o.mouthOpen,o.eyes,o.mouth,activeInk);
  else face(o.mood||'neutral',o.look||[0,0],o.blink??1,hy+6);
    const eyewear=o.eyewear===undefined?(o.glasses?'glasses':'none'):o.eyewear;
    if(eyewear==='glasses'||eyewear==='sunglasses'){
      for(const s of[-1,1]){g.beginPath();g.arc(s*21,hy+2,16,0,TAU);paint(eyewear==='sunglasses'?'rgba(26,34,48,.92)':'rgba(143,208,255,.12)',4)}
      path(`M-5,${hy+2}l10,0`,'',4);
    }else if(eyewear==='monocle'){
      g.beginPath();g.arc(21,hy+2,18,0,TAU);paint('rgba(143,208,255,.16)',4);path(`M38,${hy+18}Q48,${hy+42} 37,${hy+58}`,'',3,'#d7b16b');
    }else if(eyewear==='eyepatch'){
      oval(-21,hy+2,18,15,'#252735',4);path(`M-36,${hy-5}Q0,${hy-38} 36,${hy-5}`,'',4,'#252735');
    }else if(eyewear==='visor'){
      path(`M-55,${hy-9}Q0,${hy-28} 55,${hy-9}L48,${hy+16}Q0,${hy+30} -48,${hy+16}Z`,'rgba(75,171,214,.45)',4,'#293a4b');
    }
    const facialHair=o.facialHair||'none',facialColor=o.facialHairColor||hc;
    if(facialHair==='mustache')path(`M-4,${hy+29}Q-20,${hy+18} -31,${hy+30}Q-22,${hy+45} -4,${hy+35}Q0,${hy+31} 4,${hy+35}Q22,${hy+45} 31,${hy+30}Q20,${hy+18} 4,${hy+29}Z`,facialColor,3);
    if(facialHair==='goatee')path(`M-11,${hy+39}Q0,${hy+34} 11,${hy+39}L8,${hy+58}Q0,${hy+68} -8,${hy+58}Z`,facialColor,4);
    if(facialHair==='beard')path(`M-48,${hy+10}Q-46,${hy+58} 0,${hy+72}Q46,${hy+58} 48,${hy+10}L34,${hy+42}Q0,${hy+57} -34,${hy+42}Z`,facialColor,5);
    const mark=o.faceMark||'none';
    if(mark==='scar')path(`M-42,${hy-8}L-26,${hy+13}L-35,${hy+25}`,'',4,'#b74646');
    if(mark==='blush')for(const s of[-1,1])path(`M${s*35-8},${hy+22}l7,2m-5,4l7,2`,'',3,'rgba(215,102,120,.8)');
    if(mark==='bandaid'){path(`M30,${hy+18}L51,${hy+34}`,'',17,'#e7c89b');path(`M30,${hy+18}L51,${hy+34}`,'',2,'#b49369')}
  const hat=o.hatColor||'#39415f';
  if(o.hat==='cap'){path(`M-60,${hy-30}Q-50,${hy-88} 0,${hy-86}Q50,${hy-88} 60,${hy-30}Z`,hat,7);box(20,hy-40,74,16,8,hat,6)}
  if(o.hat==='beanie'){path(`M-62,${hy-28}Q-55,${hy-105} 0,${hy-102}Q55,${hy-105} 62,${hy-28}Z`,hat,7);box(-66,hy-42,132,22,9,hat,6)}
  if(o.hat==='tophat'){box(-42,hy-112,84,68,8,hat,7);box(-62,hy-52,124,14,7,hat,6);box(-39,hy-64,78,10,3,o.hatBand||'#e5674a',0)}
    if(o.hat==='crown'||o.crown){path(`M-43,${hy-48}L-54,${hy-98}L-19,${hy-75}L0,${hy-112}L19,${hy-75}L54,${hy-98}L43,${hy-48}Z`,o.crownColor||'#f5c331',6)}
    if(o.hat==='helmet'){path(`M-62,${hy+1}Q-68,${hy-92} 0,${hy-100}Q68,${hy-92} 62,${hy+1}L38,${hy+10}L36,${hy-40}L-36,${hy-40}L-38,${hy+10}Z`,hat,7);path(`M-45,${hy-41}L45,${hy-41}`,'',5,'#cfd5dc')}
    if(o.hat==='hood'){path(`M-68,${hy+28}Q-84,${hy-92} 0,${hy-100}Q84,${hy-92} 68,${hy+28}Q44,${hy+2} 0,${hy-10}Q-44,${hy+2} -68,${hy+28}Z`,o.hoodColor||hat,7)}
    if(o.hat==='headband')path(`M-56,${hy-20}Q0,${hy-34} 56,${hy-20}`,'',12,hat);
    if(o.hat==='horns'){path(`M-42,${hy-40}Q-70,${hy-92} -76,${hy-110}Q-38,${hy-90} -30,${hy-42}M42,${hy-40}Q70,${hy-92} 76,${hy-110}Q38,${hy-90} 30,${hy-42}`,'',9,hat)}
    if(o.hat==='halo'){g.save();g.strokeStyle=hat;g.lineWidth=7;g.beginPath();g.ellipse(0,hy-124,52,15,0,0,TAU);g.stroke();g.restore()}
  if(typeof o.customAccessory==='function'){g.save();try{o.customAccessory(g,hy)}finally{g.restore()}}
  if(o.sweat)path(`M66,${hy-34}q-12,18 0,24q12,-6 0,-24z`,'#8fd0ff',4);
  if(o.pose==='headache'){path(`M-46,${hy-81}l-9,-15m101,15l9,-15M-25,${hy-86}l-5,-17M25,${hy-86}l5,-17`,'',4,'#e5674a')}
  g.translate(0,hy+50);g.rotate(-(o.headTilt||0)*Math.PI/180);g.translate(0,-hy-50);
  path(R.d,'',limbWidth+(outfit==='none'?0:7));
  if(outfit!=='none')path(R.d,'',limbWidth+1,outfitColor);
  if(o.slashArc){
    g.save();g.globalAlpha=.8;path(`M-150,-220Q-30,-330 145,-170Q45,-120 -150,-220Z`,'',10,'#78cfff');g.restore();
  }
  if(o.castSpell){
    g.save();g.globalCompositeOperation='screen';g.shadowColor='#78cfff';g.shadowBlur=38;oval(R.hx,R.hy,24,24,'#78cfff',5);g.restore();
  }
  if(o.powerUp){
    g.save();g.globalAlpha=.35;g.strokeStyle='#78cfff';g.lineWidth=8;g.beginPath();g.ellipse(0,-220,120+Math.sin(o.t*8)*12,230,0,0,TAU);g.stroke();
    g.globalAlpha=.7;g.beginPath();g.ellipse(0,8,150+Math.sin(o.t*12)*20,30,0,0,TAU);g.stroke();g.restore();
  }
  if(o.phoneCheck){
    g.save();g.globalCompositeOperation='screen';g.globalAlpha=.32;oval(R.hx,R.hy-10,74,74,'#78cfff',0);g.restore();
  }
  if(o.clash){
    g.save();g.translate(18,-210);g.strokeStyle='#fff2a1';g.lineWidth=7;g.beginPath();
    for(let i=0;i<12;i++){const a=i*TAU/12,r=(i%2?18:38);g.moveTo(Math.cos(a)*10,Math.sin(a)*10);g.lineTo(Math.cos(a)*r,Math.sin(a)*r)}g.stroke();oval(0,0,8,8,'#fff2a1',3);g.restore();
  }
  if(o.highFive){oval(-80,-260,14,14,skin,5);oval(80,-260,14,14,skin,5)}
  if(o.whisper){oval(R.hx,R.hy,12,12,skin,5);oval(-62,-252,18,12,'rgba(143,208,255,.35)',0)}
  if(o.sleeping){words('Zzz',75,hy-105,30,'#f4f1e8');oval(0,hy,7,7,'#f4f1e8',0)}
  if(o.emote){
    const ex=70,ey=hy-112;
    g.save();g.translate(ex,ey);
    if(o.emote==='heart'){path('M0,18Q-40,-4 -25,-26Q-10,-40 0,-20Q12,-42 28,-25Q43,-4 0,18Z','#e56774',4)}
    else if(o.emote==='idea'){oval(0,0,20,20,'#ffd36b',4);path('M-8,20L-5,30L5,30L8,20','',4,'#ffd36b')}
    else if(o.emote==='question'||o.emote==='exclamation')words(o.emote==='question'?'?':'!',0,0,52,o.emote==='question'?'#8fd0ff':'#ffd36b');
    else if(o.emote==='anger'){path('M-20,-20L-4,-4L-20,12M20,-20L4,-4L20,12','',6,'#e5674a')}
    else if(o.emote==='music'){words('♪',0,0,40,'#8fd0ff')}
    else if(o.emote==='thought'){oval(0,0,30,22,'#f4f1e8',4);oval(-28,32,7,7,'#f4f1e8',2);oval(-42,45,4,4,'#f4f1e8',2)}
    else if(o.emote==='zzz')words('Zzz',0,0,30,'#f4f1e8');
    if(o.emoteText)words(String(o.emoteText).slice(0,12),0,44,16,'#f4f1e8');
    g.restore();
  }
  if(PROPS[o.hold]){g.save();g.translate(R.hx,R.hy);PROPS[o.hold]({color:o.holdColor,t:o.t});g.restore()}
  if(typeof o.holdCustom==='function'){g.save();g.translate(R.hx,R.hy);o.holdCustom(g);g.restore()}
  oval(R.hx,R.hy,15,15,skin,5.5);g.restore();g.restore();activeInk=previousInk;
}
// ---------- sets + weather ----------
function background(name,W,H,G,t=0){
  if(STICKMAN_LIB&&STICKMAN_LIB.BACKGROUNDS&&STICKMAN_LIB.BACKGROUNDS[name]){
    g.save();
    try{STICKMAN_LIB.BACKGROUNDS[name](g,W,H,G,t)}
    finally{g.restore()}
    g.fillStyle='#11131c';g.fillRect(-200,G-90,W+400,H);path(`M-200,${G-90}L${W+200},${G-90}`,'',7);
    return;
  }
  const P={stage:['#131a31','#0d1225'],street:['#111c27','#0a1117'],room:['#241f2e','#15121c'],park:['#142a2c','#0c1b1a'],
    office:['#202936','#121923'],temple:['#30251e','#1a1514'],ship:['#142b3c','#09151f'],void:['#111020','#070711']}[name]||['#131a31','#0d1225'];
  g.fillStyle=P[0];g.fillRect(-200,-200,W+400,H+400);
  if(name==='street')for(let i=0,x=-100;x<W+100;i++,x+=260){const h=500+rnd(i)*400;box(x,G-90-h,240,h,0,'#172633',5);
    for(let k=0;k<6;k++)box(x+35+(k%2)*110,G-h+(k>>1)*130,55,70,4,rnd(i*9+k)>.7?'#8d7b4a':'#0d1820')}
  else if(name==='park'){for(let i=0;i<9;i++){const x=i*W/8;path(`M${x},${G-60}l0,-220`,'',22);oval(x,G-360,150,180,'#1b3a38',6)}}
  else if(name==='office'){
    for(let i=0;i<5;i++){const x=120+i*W/4;box(x,G-660,190,360,8,'#354357',7);box(x+18,G-642,154,324,3,'#101b28',0)}
    box(W*.2,G-145,340,36,6,'#4e5561',5);box(W*.7,G-145,340,36,6,'#4e5561',5);
  }else if(name==='temple'){
    path(`M${W*.18},${G-650}L${W*.5},${G-870}L${W*.82},${G-650}Z`,'#584331',8);
    for(let i=0;i<5;i++){const x=W*.22+i*W*.14;box(x,G-640,72,540,5,'#786044',7)}
  }else if(name==='ship'){
    for(let i=0;i<5;i++){const x=120+i*W/4;oval(x,G-620,82,82,'#091a27',8);oval(x,G-620,62,62,'#49748a',5)}
    box(W*.08,G-240,W*.84,48,8,'#304b5c',6);for(let i=0;i<6;i++)oval(W*.2+i*W*.12,G-210,6,6,'#ffd36b',3);
  }else if(name==='void'){
    for(let i=0;i<100;i++)oval(rnd(i+77)*W,rnd(i+177)*H,1+rnd(i+277)*3,1+rnd(i+377)*3,'rgba(220,215,255,.55)');
  }
  else{for(let x=0;x<=W;x+=160)path(`M${x},-100L${x},${G-90}`,'',6,'rgba(255,255,255,.05)');
    if(name==='room'){box(W*.62,G-800,340,380,10,'#101a33',8);oval(W*.62+240,G-700,45,45,'#e8e4c9')}
    if(name==='stage')for(let x=60;x<W;x+=130)oval(x,150,14,14,'#ffd36b',4)}
  g.fillStyle=P[1];g.fillRect(-200,G-90,W+400,H);path(`M-200,${G-90}L${W+200},${G-90}`,'',7);
}
function weather(kind,t,W,H){
  if(kind==='clear')return;
  for(let i=0;i<(kind==='confetti'?90:kind==='sakura'?70:140);i++){
    const speed=kind==='rain'?1600:kind==='confetti'?260:kind==='snow'?70:kind==='wind'?310:kind==='sakura'?150:25,y=(rnd(i+50)*H+t*speed*(.7+rnd(i)*.6))%H,baseX=rnd(i+7)*W;
    const x=kind==='wind'||kind==='sakura'||kind==='snow'?(baseX+Math.sin(t*(kind==='wind'?2:1)+i)*30+W)%W:baseX;
    if(kind==='rain')path(`M${x},${y}l-9,45`,'',3,'rgba(170,205,240,.35)');
    else if(kind==='confetti')box(x+Math.sin(t*3+i)*30,y,14,22,2,['#ffd36b','#e5674a','#8fd0ff'][i%3]);
    else if(kind==='snow')oval(x,y,2+i%4,2+i%4,'rgba(245,248,255,.82)');
    else if(kind==='wind')path(`M${x},${y}q45,-12 95,0`,'',3,'rgba(220,230,245,.35)');
    else if(kind==='sakura'){g.save();g.translate(x,y);g.rotate(t+i);path('M0,0Q-12,-6 -4,-16Q5,-13 0,0Z','#f2a4b8',1);g.restore()}
    else oval(x+Math.sin(t+i)*20,y,3,3,'rgba(255,240,200,.28)');
  }
}
// ---------- one frame ----------
function renderFrame(ctx,SB,subs,t,total,aspect){
  g=ctx;const tall=aspect==='9:16',W=tall?1080:2560,H=tall?1920:1440,G=tall?1495:1270,k=tall?1:.75,unit=tall?.85:1;
  g.setTransform(k,0,0,k,0,0);
  const sc=SB.scenes.find(s=>t>=s.start&&t<s.end)||[...SB.scenes].reverse().find(s=>t>=s.start)||SB.scenes[0];
  const p=clamp((t-sc.start)/(sc.end-sc.start)),c=sc.cameraSettings||sc.camera||{},legacyZ=lerp(c.z0??1,c.z1??1.07,eio(p));
  const zoomTarget=val(c.zoom,t,legacyZ),zoom=c.zoom===undefined?legacyZ:lerp(val(c.zoomFrom,t,1),zoomTarget,eio(p));
  const rawActors=(sc.actors||[]).map((a,i)=>({raw:a,index:i}));
  const modernSizing=!!(sc.perspective||sc.depthHaze!==undefined||sc.cameraSettings||c.zoom!==undefined||c.focusActor!==undefined||c.panX!==undefined||c.panY!==undefined||c.splitScreen||sc.interactions&&sc.interactions.length||
    rawActors.some(({raw})=>['size','depth','z','depthFrom','depthTo','bodyAngle','lookAt','eyes','mouth','emote'].some(key=>raw[key]!==undefined))||
    [...(sc.props||[]),...(sc.environment||sc.landmarks||[])].some(o=>o.size!==undefined||o.depth!==undefined||o.z!==undefined||o.heightScale!==undefined||o.floors!==undefined));
  const target=rawActors.find(({raw},i)=>raw.id===c.focusActor||raw.name===c.focusActor||i===c.focusActor);
  const targetDepth=target?clamp(val(target.raw.depth,t,val(target.raw.z,t,0))):0;
  const targetSize=target?STICKMAN_LIB&&STICKMAN_LIB.CHARACTER_SIZES[val(target.raw.size,t,'adult')]||1:1;
  const targetScaleDefault=target&&(sc.perspective||sc.cameraSettings||c.focusActor!==undefined||target.raw.size!==undefined||target.raw.depth!==undefined)?1:1.8;
  const focusX=target?val(target.raw.x,t,.5)*W:(c.fx??.5)*W,focusY=target?G+val(target.raw.y,t,0)*H-targetDepth*H*.25-350*val(target.raw.scale,t,targetScaleDefault)*targetSize*unit*(1-targetDepth*.65):(c.fy??.55)*H;
  const fx=focusX+val(c.panX,t,0)*W,fy=focusY+val(c.panY,t,0)*H,z=zoom;
  let dx=Math.sin(t*1.7)*5+Math.sin(t*3.1)*3,dy=Math.cos(t*1.3)*5+Math.sin(t*2.3)*3;
  for(const at of sc.shake||[]){const a=t-at;if(a>=0&&a<.34){const m=24*Math.exp(-a*11)*Math.cos(a*TAU*6);dx+=m;dy+=m*.6}}
  if(c.shake){const strength=typeof c.shake==='number'?c.shake:22;const pulse=Math.max(0,1-p*4);dx+=Math.sin(t*68)*strength*pulse;dy+=Math.cos(t*73)*strength*.6*pulse}
  g.save();g.translate(fx+dx,fy+dy);g.rotate(Math.sin(t*.9)*.0044);g.scale(z,z);g.translate(-fx,-fy);
  if(typeof sc.bg==='function'){g.save();try{sc.bg(g,W,H,G,t)}finally{g.restore()}}else background(sc.bg,W,H,G,t);
  const dayTint={day:'rgba(255,230,180,.035)',sunset:'rgba(243,113,72,.19)',night:'rgba(13,20,62,.32)'}[sc.timeOfDay];
  if(dayTint){g.fillStyle=dayTint;g.fillRect(-200,-200,W+400,H+400)}
  const fit=o=>tall&&o.tall?{...o,...o.tall}:o;
  const sizeFactor=o=>STICKMAN_LIB&&STICKMAN_LIB.CHARACTER_SIZES[ val(o.size,t,'adult') ]||1;
  const depthOf=o=>{
    const base=val(o.depth,t,val(o.z,t,0));
    if(o.depthFrom===undefined&&o.depthTo===undefined)return clamp(base);
    const from=val(o.depthFrom,t,base),to=val(o.depthTo,t,base),start=val(o.depthStart,t,sc.start),end=val(o.depthEnd,t,sc.end);
    return clamp(lerp(from,to,eio(clamp((t-start)/Math.max(.001,end-start)))));
  };
  const actorStates=rawActors.map(({raw,index})=>{
    const a=fit(raw),o={},preset=STICKMAN_LIB&&STICKMAN_LIB.CHARACTERS[a.character];
    if(preset)Object.assign(o,preset);
    const designPreset=STICKMAN_LIB&&STICKMAN_LIB.CHARACTER_PRESETS[a.preset];
    if(designPreset)Object.assign(o,designPreset);
    for(const key in a)o[key]=val(a[key],t);
    if(a.mood!==undefined)o.expressionSource=val(a.mood,t);
    if(a.action!==undefined)o.actionSource=a.action;
    if(a.pose!==undefined)o.poseSource=a.pose;
    const depth=depthOf(a),baseScale=val(a.scale,t,modernSizing?1:1.8)*sizeFactor(a);
    Object.assign(o,{x:val(a.x,t,.5)*W,y:G+val(a.y,t,0)*H-depth*H*.25,
      s:baseScale*unit*(1-depth*.65),depth,baseScale,source:a,index,
      id:a.id??a.name??index,actionStart:sc.start});
    if(STICKMAN_LIB&&(o.action||o.pose))Object.assign(o,STICKMAN_LIB.actionState(o,t));
    if(!a.mood&&o.mood)o.expressionSource=o.mood;
    const moved=val(a.x,t,.5)-val(a.x,t-.05,.5);
    if(Math.abs(moved)>.0005&&a.action===undefined){o.walk=t*9;o.facing=o.facing||Math.sign(moved)}
    o.bob=Math.sin(t*2.4+index)*2.5;
    o.t=t;
    const q=(t+index*1.37)%3.5;o.blink=q<.13?Math.abs(Math.cos(q/.13*Math.PI))*.9+.1:1;
    return o;
  });
  const pairEffects=[];
  const findActor=ref=>actorStates.find((a,i)=>a.id===ref||a.source.id===ref||a.source.name===ref||i===ref)||actorStates.find(a=>a.source===ref);
  for(const item of sc.interactions||[]){
    const def=STICKMAN_LIB&&STICKMAN_LIB.INTERACTIONS[item.type],a=findActor(item.actorA),b=findActor(item.actorB);
    if(!def||!a||!b)continue;
    const options=item.options||{},direction=def.backToBack?-1:1;
    const desired=Math.min(W*.8,(a.s+b.s)*75*(def.spacing||1)*(options.spacing??1));
    const mid=Math.max(desired/2,Math.min(W-desired/2,(a.x+b.x)/2));a.x=mid-desired/2;b.x=mid+desired/2;
    a.facing=direction;b.facing=-direction;
    const phase=t*7,pump=Math.sin(phase)*12;
    const set=(actor,kind,role)=>{
      if(kind==='handshake'||kind==='handItem'||kind==='toast'){actor.armR=88+pump;actor.elbowR=-22;actor.armL=8}
      if(kind==='highFive'){actor.armR=145;actor.elbowR=-8;actor.eyes='happy'}
      if(kind==='hug'){actor.armL=-75;actor.armR=75;actor.elbowL=55;actor.elbowR=-55;actor.bodyTilt=role?8:-8}
      if(kind==='shoulderPat'||kind==='comfort'){actor.armR=112+pump;actor.elbowR=-72;actor.mood=kind==='comfort'&&role?'crying':'happy'}
      if(kind==='whisper'){actor.armR=112;actor.elbowR=-72;actor.headTilt=-15;actor.mood='sly'}
      if(kind==='swordClash'){actor.armR=74;actor.elbowR=-12;actor.hold=options.weapon||'sword';actor.clash=1}
      if(kind==='punch'){actor.armR=90;actor.elbowR=-10;actor.bodyTilt=-8}
      if(kind==='block'){actor.armL=-58;actor.armR=58;actor.elbowL=70;actor.elbowR=-70}
      if(kind==='push'){actor.armR=82;actor.armL=55;actor.bodyTilt=-12}
      if(kind==='stumble'){actor.bodyAngle=Math.sin(phase)*12;actor.walk=0;actor.mood='scared'}
      if(kind==='argue'){actor.armR=82;actor.elbowR=-5;actor.armL=55;actor.mood='angry';actor.eyes='angry'}
      if(kind==='helpUp'){actor.armR=75;actor.elbowR=-45;actor.bob=Math.sin(phase)*4}
      if(kind==='helpedUp'){actor.bodyAngle=-18*(1+Math.sin(phase))*.5;actor.armL=-35;actor.armR=35;actor.mood='surprised'}
      if(kind==='carryPerson'){actor.armL=45;actor.armR=-45;actor.elbowL=65;actor.elbowR=-65;actor.carrying=1}
      if(kind==='carried'){actor.bodyAngle=-90;actor.lying=true;actor.y-=130*a.s;actor.armL=8;actor.armR=-8}
      if(kind==='backToBack'){actor.armL=-35;actor.armR=35;actor.bodyAngle=0}
    };
    set(a,def.a,0);set(b,def.b,1);
    if(a.mood)a.expressionSource=a.mood;
    if(b.mood)b.expressionSource=b.mood;
    const prop=item.type==='handItem'?options.prop||'mobile':item.type==='toast'?options.prop||'coffee':null;
    if(item.type==='toast'){a.hold=prop;b.hold=prop}
    const handoff=prop?eio(clamp((t-(options.start??sc.start))/Math.max(.1,options.duration??1))):0;
    if(item.type==='handItem'){a.hold=handoff<.35?prop:undefined;b.hold=handoff>.65?prop:undefined}
    pairEffects.push({x:(a.x+b.x)/2,y:(a.y+b.y)/2-220*Math.min(a.s,b.s),itemX:lerp(a.x,b.x,handoff),itemY:(a.y+b.y)/2-190*Math.min(a.s,b.s),kind:def.contact,t,options,prop:item.type==='handItem'&&handoff>=.35&&handoff<=.65?prop:null});
  }
  for(const actor of actorStates){
    const lookAt=actor.lookAt;
    if(lookAt==='camera'){actor.look=[0,-6];continue}
    if(lookAt==='up'){actor.look=[0,-14];continue}
    if(lookAt==='down'){actor.look=[0,12];continue}
    const target=lookAt!==undefined?findActor(lookAt):null;
    if(target&&target!==actor){
      const facing=actor.facing||1,dx=(target.x-actor.x)/Math.max(.25,actor.s)*facing,dy=(target.y-actor.y)/Math.max(.25,actor.s);
      actor.look=[clamp(dx/16)*12,clamp(dy/16)*10];
    }
  }
  const prop=raw=>{
    const o=fit(raw);if(t<(o.at??-1)||!PROPS[o.type])return;
    const depth=depthOf(o),baseScale=val(o.scale,t,modernSizing?1:1.4)*sizeFactor(o),pop=o.at===undefined?1:eback(clamp((t-o.at)/.33));
    const x=val(o.x,t,.5)*W,y=G+val(o.y,t,0)*H-depth*H*.25;
    const floors=Math.max(2,Math.min(12,Number(val(o.floors,t,5))||5));
    const vertical=Number(val(o.heightScale,t,1))||1;
    g.save();g.translate(x,y);g.scale(baseScale*unit*(1-depth*.65)*pop,baseScale*unit*(1-depth*.65)*pop*vertical);
    g.globalAlpha=o.depthHaze===false||sc.depthHaze===false?1:depth>=.45?.72:1;
    PROPS[o.type]({...o,open:val(o.open,t,0),flip:val(o.flip,t,0),text:val(o.text,t,''),color:val(o.color,t),progress:val(o.progress,t,1),floors,heightScale:vertical,t});g.restore();
  };
  const entries=[];
  (sc.props||[]).forEach(o=>entries.push({kind:'prop',value:o,depth:depthOf(o),layer:o.front?2:0,index:entries.length}));
  actorStates.forEach(o=>entries.push({kind:'actor',value:o,depth:o.depth,layer:1,index:entries.length}));
  (sc.environment||sc.landmarks||[]).forEach(o=>entries.push({kind:'prop',value:o,depth:depthOf(o),layer:o.front?2:0,index:entries.length}));
  entries.sort((a,b)=>b.depth-a.depth||a.layer-b.layer||a.index-b.index);
  for(const entry of entries){
    if(entry.kind==='prop'){prop(entry.value);continue}
    const o=entry.value;
    g.save();g.globalAlpha=o.depthHaze===false||sc.depthHaze===false?1:o.depth>=.45?.72:1;
    if(c.splitScreen){
      const side=o.source.splitSide==='right'?1:o.source.splitSide==='left'?0:o.index%2;
      g.beginPath();g.rect(side*W*.5,0,W*.5,H);g.clip();
      figure({...o,x:(side+.5)*W*.5,s:o.s*1.25});
    }else figure(o);
    g.restore();
  }
  for(const fx of pairEffects){
    g.save();g.translate(fx.x,fx.y);g.globalAlpha=.7+.3*Math.sin(fx.t*14);
    for(let i=0;i<8;i++){const a=i*TAU/8,r=fx.kind==='heart'?18:32;path(`M${Math.cos(a)*12},${Math.sin(a)*12}L${Math.cos(a)*r},${Math.sin(a)*r}`,'',5,fx.kind==='heart'?'#f08ca4':'#fff2a1')}
    if(fx.kind==='heart')words('♥',0,0,36,'#e56774');
    if(fx.prop&&PROPS[fx.prop]){g.save();g.translate(fx.itemX-fx.x,fx.itemY-fx.y);g.scale(.6,.6);PROPS[fx.prop]({t,color:fx.options.color});g.restore()}
    g.restore();
  }
  if(c.splitScreen){
    g.save();g.fillStyle='rgba(12,15,24,.75)';g.fillRect(W*.5-5,0,10,H);g.fillStyle='rgba(143,208,255,.12)';g.fillRect(0,0,W*.5,H);g.fillStyle='rgba(255,180,120,.10)';g.fillRect(W*.5,0,W*.5,H);g.restore();
  }
  const l=sc.light;
  if(typeof l==='string'&&STICKMAN_LIB&&STICKMAN_LIB.LIGHTING[l]){
  const preset=STICKMAN_LIB.LIGHTING[l],x=W*.5;
  light(x,0,x,G+40,preset.spread*W,preset.color);
  g.save();g.globalCompositeOperation='screen';g.globalAlpha=preset.intensity;
  const glow=g.createRadialGradient(x,G*.45,12,x,G*.45,W*.48);
  glow.addColorStop(0,preset.glow+'88');glow.addColorStop(1,preset.glow+'00');g.fillStyle=glow;g.fillRect(0,0,W,H);
  if(preset.atmosphere){g.globalCompositeOperation='multiply';g.globalAlpha=.16;g.fillStyle=preset.atmosphere;g.fillRect(0,0,W,H)}
  g.restore();
  }else if(l)light((l.x??.5)*W,(l.y??0)*H,(l.tx??l.x??.5)*W,G+40,(l.spread??.18)*W,l.color||'#fff0c8');
  weather(sc.weather||'dust',t,W,H);
  if(typeof sc.effect==='string'&&STICKMAN_LIB&&STICKMAN_LIB.EFFECTS&&STICKMAN_LIB.EFFECTS[sc.effect]){
    g.save();try{STICKMAN_LIB.EFFECTS[sc.effect](g,t,W,H)}finally{g.restore()}
  }else if(typeof sc.effect==='function'){g.save();try{sc.effect(g,t,W,H)}finally{g.restore()}}
  g.restore();
  const v=g.createRadialGradient(W/2,H/2,Math.min(W,H)*.35,W/2,H/2,Math.max(W,H)*.68);
  v.addColorStop(0,'rgba(0,0,0,0)');v.addColorStop(1,'rgba(0,0,0,.62)');g.fillStyle=v;g.fillRect(0,0,W,H);
  if(sc.title){
    const title=typeof sc.title==='string'?{text:sc.title}:sc.title;
    const text=val(title.text,t,'');
    if(text){const size=val(title.size,t,48),x=val(title.x,t,.5)*W,y=val(title.y,t,tall?100:90);
      g.save();g.font=`800 ${size}px Inter,"Segoe UI",sans-serif`;const width=Math.min(W-40,g.measureText(text).width+48);
      g.fillStyle='rgba(8,10,16,.72)';g.beginPath();g.roundRect(x-width/2,y-size*.72,width,size*1.45,size*.24);g.fill();
      words(text,x,y,size,val(title.color,t,'#fff'));g.restore()}
  }
  const cue=subs.find(s=>t>=s.start&&t<s.end);
  if(cue){const size=tall?68:70,max=W-(tall?140:720),lines=[''];
    g.font=`800 ${size}px Inter,"Segoe UI",sans-serif`;
    for(const word of cue.text.split(' ')){const i=lines.length-1,n=(lines[i]+' '+word).trim();
      if(g.measureText(n).width>max&&lines[i])lines.push(word);else lines[i]=n}
    g.save();g.shadowColor='rgba(0,0,0,.85)';g.shadowBlur=18;
    lines.forEach((s,i)=>words(s,W/2,(tall?1600:1345)+i*size*1.15,size,'#fff'));g.restore()}
  let dark=Math.max(1-t/.33,(t-(total-.55))/.55);
  if(sc.dip&&t-sc.start<.067)dark=1;
  if(dark>0){g.fillStyle=`rgba(0,0,0,${clamp(dark)})`;g.fillRect(0,0,W,H)}
}

// ---------- offline MP4 export (WebCodecs + mp4-muxer) ----------
const FPS=30, RATE=48000, PER_FRAME=RATE/FPS;
// MessageChannel, not setTimeout: hidden tabs slow timers to about one per second
const tick=()=>new Promise(r=>{const c=new MessageChannel();c.port1.onmessage=()=>{c.port1.close();r()};c.port2.postMessage(0)});

async function exportMP4({canvas,SB,subs,aspect,total,from,to,file,signal,onProgress}){
  if(!window.VideoEncoder||!window.AudioEncoder)throw new Error('This browser has no WebCodecs. Use a current desktop Chrome.');
  if(!window.Mp4Muxer)throw new Error('mp4-muxer did not load. Check your internet connection and reload.');
  const{width,height}=canvas;
  const vcfg={codec:'avc1.640028',width,height,framerate:FPS,bitrate:12e6};
  const acfg={codec:'mp4a.40.2',sampleRate:RATE,numberOfChannels:2,bitrate:192000};
  if(!(await VideoEncoder.isConfigSupported(vcfg)).supported)throw new Error('This computer cannot encode H.264 at this size.');
  if(!(await AudioEncoder.isConfigSupported(acfg)).supported)throw new Error('This computer cannot encode AAC audio.');

  let audio=null;
  if(file){
    onProgress(0,0,'Decoding MP3…');
    const ac=new AudioContext({sampleRate:RATE});
    try{audio=await ac.decodeAudioData(await file.arrayBuffer())}finally{await ac.close()}
  }
  // whole frames, so neighbouring parts meet exactly
  const first=Math.round(from*FPS),count=Math.round(to*FPS)-first;
  const muxer=new Mp4Muxer.Muxer({target:new Mp4Muxer.ArrayBufferTarget(),fastStart:'in-memory',
    video:{codec:'avc',width,height,frameRate:FPS},audio:{codec:'aac',sampleRate:RATE,numberOfChannels:2}});
  let failed=null;
  const fail=e=>{failed=e};
  const venc=new VideoEncoder({output:(c,m)=>muxer.addVideoChunk(c,m),error:fail});
  const aenc=new AudioEncoder({output:(c,m)=>muxer.addAudioChunk(c,m),error:fail});
  const check=()=>{if(signal.aborted)throw new DOMException('Cancelled','AbortError');if(failed)throw failed};
  try{
    venc.configure(vcfg);aenc.configure(acfg);
    // audio: the exact slice for this part; silence when there is no MP3 or it has ended
    const samples=count*PER_FRAME,offset=first*PER_FRAME;
    for(let pos=0;pos<samples;pos+=RATE){
      check();
      const n=Math.min(RATE,samples-pos),data=new Float32Array(n*2);
      if(audio)for(let ch=0;ch<2;ch++)
        data.set(audio.getChannelData(Math.min(ch,audio.numberOfChannels-1)).subarray(offset+pos,offset+pos+n),ch*n);
      const chunk=new AudioData({format:'f32-planar',sampleRate:RATE,numberOfChannels:2,numberOfFrames:n,timestamp:Math.round(pos/RATE*1e6),data});
      aenc.encode(chunk);chunk.close();
    }
    const ctx=canvas.getContext('2d');
    for(let i=0;i<count;i++){
      check();
      while(venc.encodeQueueSize>8){await tick();check()}
      renderFrame(ctx,SB,subs,(first+i)/FPS,total,aspect);
      const frame=new VideoFrame(canvas,{timestamp:Math.round(i*1e6/FPS),duration:Math.round(1e6/FPS)});
      venc.encode(frame,{keyFrame:i%60===0});frame.close();
      onProgress(i+1,count);
      await tick();
    }
    onProgress(count,count,'Finishing the file…');
    await venc.flush();await aenc.flush();check();
    muxer.finalize();
    return new Blob([muxer.target.buffer],{type:'video/mp4'});
  }finally{
    for(const e of[venc,aenc])if(e.state!=='closed')e.close();
  }
}
