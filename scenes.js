// Times are seconds. x = fraction of width (0..1). Any value may be keyframed: [[second,value],...]
const you  = { coat:'#e5674a', hair:'tuft' };
const host = { coat:'#5b3f8c', hair:'short', glasses:true };
const doors = (open, odds) => [1,2,3].map((n,i)=>({ type:'door', x:.36+i*.14, scale:1, tall:{x:.2+i*.3, scale:.75}, color:'#2c3c6e',
  open: n===3 ? open : 0, text: odds ? odds[i] : String(n) }));

window.STORYBOARD = {
  // used only when no .srt is loaded
  subtitles: [
    {start:.5,end:3,text:"You're on a game show."},{start:3,end:5,text:"Three doors."},
    {start:5.2,end:8.5,text:"You pick door number one."},{start:8.8,end:12,text:"The host opens door three."},
    {start:12.2,end:16,text:"So... would you switch?"}],
  scenes: [
    { start:0, end:5, bg:'stage', camera:{z0:1,z1:1.07},
      light:{x:.18,tx:.18}, props:doors(0),
      actors:[{...you, x:[[0,-.1],[2.2,.17]], mood:[[0,'happy'],[3,'surprised']]}] },
    { start:5, end:8.7, bg:'stage', camera:{z0:1.04,z1:1.12,fx:.3},
      light:{x:.3,tx:.36}, props:doors(0),
      actors:[{...you, x:.17, mood:'sly', armR:[[5.8,10],[6.3,95]], look:[5,0]}] },
    { start:8.7, end:12.1, bg:'stage', camera:{z0:1,z1:1.09,fx:.64}, dip:true, shake:[10.3],
      light:{x:.64,tx:.64}, props:doors([[9.8,0],[10.3,1]]),
      actors:[{...you, x:.17, mood:'worried', sweat:1},
              {...host, x:.85, facing:-1, hold:'mic', armR:60, elbowR:70, mood:'sly'}] },
    { start:12.1, end:17, bg:'stage', camera:{z0:1,z1:1.14,fx:.25,fy:.6},
      light:{x:.25,tx:.22}, weather:'dust',
      actors:[{...you, x:.25, scale:2.6, mood:[[12,'worried'],[14,'neutral']], look:[[12,[6,0]],[14,[0,0]]]}],
      props:[{type:'orb', x:.55, y:-.3, at:13}, {type:'orb', x:.68, y:-.3, at:13.4, color:'#8fd0ff'}] }
  ]
};
