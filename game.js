(() => {
'use strict';
const canvas=document.getElementById('game'), ctx=canvas.getContext('2d',{alpha:false});
ctx.imageSmoothingEnabled=false;
const W=480,H=270, keys=new Set();
const C={ink:'#182332',deep:'#243a40',leaf:'#3c795d',leaf2:'#66a878',mint:'#a6d69d',cream:'#f6e8bd',gold:'#f4bd63',coral:'#e97972',rose:'#cf6586',violet:'#8271a8',blue:'#6da6b6',night:'#101a27'};
let mode='title',tick=0,last=0,shake=0,particles=[],shots=[],sparks=[],audioOn=false,audioCtx=null;
const hero={x:100,y:135,vx:0,vy:0,faceX:1,faceY:0,hp:5,maxHp:5,inv:0,attack:0,dash:0,dashCD:0,dance:0,danceCD:0,charge:0,combo:0,anim:0};
let boss=null,stage=0,kills=0,flowerBits=0,toast='',toastTime=0,worldSeed=9182;
const bossDefs=[
 {name:'BRAMBLEBACK',title:'THE THORNBOUND',hp:12,color:'#d78654',dark:'#884e48',light:'#f0b579',kind:0,tip:'A shy guardian tangled in briars.'},
 {name:'LUNA MOTH',title:'THE MOONLIT DANCER',hp:15,color:'#a58bd1',dark:'#594a83',light:'#e5caef',kind:1,tip:'She turns every dodge into a waltz.'},
 {name:'SUNBLOOM TITAN',title:'THE LAST GARDENER',hp:19,color:'#e6ab55',dark:'#a8584e',light:'#fff0a4',kind:2,tip:'An old sun, waking beneath the roots.'}
];
function rect(x,y,w,h,c){ctx.fillStyle=c;ctx.fillRect(Math.round(x),Math.round(y),Math.round(w),Math.round(h));}
function dot(x,y,c){rect(x,y,1,1,c)}
function text(s,x,y,size=7,color=C.cream,align='left'){ctx.font=`${size}px "Press Start 2P", monospace`;ctx.textAlign=align;ctx.textBaseline='top';ctx.fillStyle=color;ctx.fillText(s,x,y)}
function rnd(n){let x=Math.sin(n*127.1+worldSeed*311.7)*43758.5453;return x-Math.floor(x)}
function sound(freq=440,dur=.07,type='square',vol=.035){if(!audioOn)return;try{audioCtx ||= new(window.AudioContext||window.webkitAudioContext)();let o=audioCtx.createOscillator(),g=audioCtx.createGain();o.type=type;o.frequency.value=freq;g.gain.setValueAtTime(vol,audioCtx.currentTime);g.gain.exponentialRampToValueAtTime(.001,audioCtx.currentTime+dur);o.connect(g);g.connect(audioCtx.destination);o.start();o.stop(audioCtx.currentTime+dur)}catch(e){}}
function burst(x,y,color,n=8,power=1){for(let i=0;i<n;i++){let a=Math.random()*Math.PI*2,s=(.4+Math.random()*1.8)*power;particles.push({x,y,vx:Math.cos(a)*s,vy:Math.sin(a)*s-0.4,life:18+Math.random()*20,max:38,color,size:Math.random()<.25?2:1})}}
function startGame(){mode='play';stage=0;kills=0;flowerBits=0;hero.x=108;hero.y=142;hero.hp=hero.maxHp;hero.inv=0;hero.charge=0;particles=[];shots=[];sparks=[];spawnBoss();sound(523,.16,'triangle')}
function spawnBoss(){let d=bossDefs[stage%bossDefs.length];boss={...d,x:351,y:130,hp:d.hp,maxHp:d.hp,phase:0,attack:0,stun:0,hit:0,move:0,dir:1,ring:0,mode:0,seed:stage*37};hero.x=112;hero.y=135;showToast(d.title,125)}
function showToast(s,n=100){toast=s;toastTime=n}
function update(){tick++;if(shake>0)shake*=.78;if(toastTime>0)toastTime--;if(mode!=='play')return;
 hero.anim+=1;hero.inv=Math.max(0,hero.inv-1);hero.dashCD=Math.max(0,hero.dashCD-1);hero.danceCD=Math.max(0,hero.danceCD-1);hero.dance=Math.max(0,hero.dance-1);hero.dash=Math.max(0,hero.dash-1);hero.attack=Math.max(0,hero.attack-1);hero.combo=Math.max(0,hero.combo-1);
 let dx=(keys.has('ArrowRight')||keys.has('d')?1:0)-(keys.has('ArrowLeft')||keys.has('a')?1:0),dy=(keys.has('ArrowDown')||keys.has('s')?1:0)-(keys.has('ArrowUp')||keys.has('w')?1:0);let l=Math.hypot(dx,dy)||1;dx/=l;dy/=l;
 if(hero.dash){hero.x+=hero.vx*2.7;hero.y+=hero.vy*2.7;if(tick%2===0)burst(hero.x,hero.y+3,'#b4e5ac',1,.4)}else{hero.vx+=(dx*1.15-hero.vx)*.28;hero.vy+=(dy*1.15-hero.vy)*.28;hero.x+=hero.vx;hero.y+=hero.vy}
 if(dx||dy){hero.faceX=dx;hero.faceY=dy}hero.x=Math.max(35,Math.min(445,hero.x));hero.y=Math.max(79,Math.min(218,hero.y));
 if(keys.has(' ')||keys.has('j')){hero.charge=Math.min(hero.charge+1,60)}
 if(keys.has(' ')||keys.has('j')){}else if(hero.charge>0){firePetals(hero.charge);hero.charge=0}
 if(boss){updateBoss();}
 for(let i=shots.length-1;i>=0;i--){let p=shots[i];p.x+=p.vx;p.y+=p.vy;p.life--;if(p.from==='hero'){if(boss&&Math.hypot(p.x-boss.x,p.y-boss.y-8)<24){damageBoss(p.damage||1);burst(p.x,p.y,boss.light,5);shots.splice(i,1);continue}}else if(Math.hypot(p.x-hero.x,p.y-hero.y)<13&&!hero.inv){hurtHero();shots.splice(i,1);continue}if(p.life<=0||p.x<0||p.x>480||p.y<45||p.y>240)shots.splice(i,1)}
 for(let i=particles.length-1;i>=0;i--){let p=particles[i];p.x+=p.vx;p.y+=p.vy;p.vy+=.035;p.vx*=.98;p.life--;if(p.life<=0)particles.splice(i,1)}
 if(hero.hp<=0){mode='over';sound(130,.4,'sawtooth')}
}
function firePetals(charge){let power=charge>=42?3:charge>=18?2:1;let angle=Math.atan2(hero.faceY,hero.faceX),count=power===3?5:power===2?3:1;for(let i=0;i<count;i++){let a=angle+(i-(count-1)/2)*.24;shots.push({x:hero.x+Math.cos(a)*10,y:hero.y-5+Math.sin(a)*10,vx:Math.cos(a)*3.8,vy:Math.sin(a)*3.8,life:48,from:'hero',damage:power===3?2:1,kind:power})}sound(power===3?760:560,.09,'triangle');burst(hero.x+hero.faceX*9,hero.y-3,'#f8d882',4,.5)}
function heroAttack(){if(mode==='title'){startGame();return}if(mode==='over'||mode==='won'){startGame();return}if(mode!=='play'||hero.attack>0)return;let followUp=hero.combo>0;hero.attack=16;hero.combo=22;let d=Math.hypot(hero.x-boss.x,hero.y-boss.y);if(boss&&d<42){damageBoss(followUp?2:1);burst(boss.x,boss.y-5,'#fff0ad',8,1.2)}sound(followUp?390:300,.06,'square')}
function dash(){if(mode!=='play'||hero.dashCD>0)return;let dx=hero.faceX,dy=hero.faceY;if(!dx&&!dy)dx=1;let l=Math.hypot(dx,dy);hero.vx=dx/l*3.4;hero.vy=dy/l*3.4;hero.dash=10;hero.dashCD=54;hero.inv=16;burst(hero.x,hero.y,'#a8e8d0',8,1);sound(210,.1,'triangle')}
function danceAttack(){if(mode!=='play'||hero.danceCD>0)return;hero.dance=34;hero.danceCD=220;hero.inv=22;hero.attack=20;for(let i=0;i<10;i++){let a=i*Math.PI/5;shots.push({x:hero.x,y:hero.y-5,vx:Math.cos(a)*2.5,vy:Math.sin(a)*2.5,life:38,from:'hero',damage:1,kind:2})}if(boss&&Math.hypot(hero.x-boss.x,hero.y-boss.y)<64){damageBoss(2);burst(boss.x,boss.y-8,'#fff0ad',16,1.4)}burst(hero.x,hero.y,'#f8a7ba',16,1.5);sound(650,.2,'triangle')}
function damageBoss(n){if(!boss||boss.stun>0)return;boss.hp-=n;boss.hit=8;boss.stun=5;shake=2;if(boss.hp<=0){boss.hp=0;burst(boss.x,boss.y,'#ffe79d',30,2);flowerBits+=3;kills++;showToast('PETALS RESTORED  +3',100);sound(790,.28,'triangle');setTimeout(()=>{if(mode==='play'){stage++;if(stage>=bossDefs.length){mode='won'}else spawnBoss()}},950)}}
function hurtHero(){hero.hp--;hero.inv=68;shake=5;burst(hero.x,hero.y,'#f07d79',12,1.2);sound(160,.19,'sawtooth');showToast('OOPS! FIND A LITTLE SPACE',65)}
function updateBoss(){let b=boss;if(b.hit>0)b.hit--;if(b.stun>0)b.stun--;b.move++;let dist=Math.hypot(hero.x-b.x,hero.y-b.y);b.dir=hero.x<b.x?-1:1;
 if(b.attack>0){b.attack--;if(b.attack===15&&b.mode===1){let a=Math.atan2(hero.y-b.y,hero.x-b.x);shots.push({x:b.x,y:b.y,vx:Math.cos(a)*1.5,vy:Math.sin(a)*1.5,life:95,from:'boss'})}if(b.attack===0)b.mode=0;return}
 let speed=b.kind===2?.55:.72;b.x+=Math.cos(b.move*.047+b.seed)*.28+(hero.x>b.x?speed:-speed)*.18;b.y+=Math.sin(b.move*.052+b.seed)*.37+(hero.y>b.y?.15:-.15);b.x=Math.max(292,Math.min(417,b.x));b.y=Math.max(85,Math.min(204,b.y));
 if(b.phase===0&&b.hp<b.maxHp*.58)b.phase=1;
 let rate=b.kind===0?78:b.kind===1?68:59;if(b.move%rate===0){b.mode=(b.kind===1&&Math.random()<.55)?2:1;b.attack=b.mode===2?33:27;if(b.mode===2){b.ring=1;for(let i=0;i<8;i++){let a=i*Math.PI/4;shots.push({x:b.x,y:b.y,vx:Math.cos(a)*1.15,vy:Math.sin(a)*1.15,life:115,from:'boss'})}}else if(dist<75){let a=Math.atan2(hero.y-b.y,hero.x-b.x);b.x-=Math.cos(a)*9;b.y-=Math.sin(a)*9;shots.push({x:b.x,y:b.y,vx:Math.cos(a)*1.35,vy:Math.sin(a)*1.35,life:90,from:'boss'})}sound(170,.08,'square',.018)}
 if(dist<20&&!hero.inv&&tick%22===0)hurtHero();
}
function background(){
 rect(0,0,W,H,'#172a32');rect(0,40,W,205,'#355d50');
 // velvet grass checker blocks
 for(let y=48;y<242;y+=16)for(let x=0;x<W;x+=16){let q=rnd((x/16|0)+(y/16|0)*37);rect(x,y,16,16,q>.53?'#3a6552':q>.17?'#365f50':'#3e6954');if(q>.81){dot(x+4,y+11,'#568060');dot(x+12,y+4,'#47755a')}}
 // ancient circular clearing
 ctx.fillStyle='#817452';ctx.beginPath();ctx.ellipse(267,143,163,91,0,0,Math.PI*2);ctx.fill();ctx.fillStyle='#a18d61';ctx.beginPath();ctx.ellipse(267,140,155,83,0,0,Math.PI*2);ctx.fill();ctx.fillStyle='#ae9a69';ctx.beginPath();ctx.ellipse(267,140,135,68,0,0,Math.PI*2);ctx.fill();
 for(let y=83;y<210;y+=12)for(let x=133;x<409;x+=13){if(rnd(x+y*5)>.74)rect(x,y,3,2,'#c4ad78');else if(rnd(x*2-y)>.84)dot(x,y,'#917d57')}
 // path to the shrine
 rect(0,121,91,31,'#70694f');rect(0,124,96,23,'#9b875d');for(let x=7;x<92;x+=15)rect(x,128+(x%3),7,2,'#b3a072');
 // border hedges, roots and flowers
 for(let x=0;x<W;x+=16){rect(x,43,16,9,'#274b40');rect(x+3,45,7,3,'#417052');rect(x,235,16,9,'#28483e');rect(x+5,238,7,3,'#416c4f')}
 for(let y=56;y<232;y+=16){rect(0,y,8,12,'#294a3f');rect(3,y+3,5,4,'#477452');rect(472,y,8,12,'#294a3f');rect(472,y+4,6,3,'#497354')}
 // sweet clover border ornaments
 for(let i=0;i<18;i++){let x=10+(i*83)%460,y=58+(i*47)%171;if(x>120&&x<420&&y>77&&y<211)continue;flower(x,y,4,['#e8b3a0','#f5d477','#d5a9cb'][i%3],tick*.015+i)}
 // little stone daisies in the ring
 for(let i=0;i<8;i++){let a=i*Math.PI/4,x=267+Math.cos(a)*139,y=140+Math.sin(a)*67;flower(x,y,3,'#e8d18c',i)}
 // arch shrine
 rect(441,96,20,47,'#304941');rect(446,88,10,55,'#48624c');rect(443,85,16,7,'#c7aa69');rect(449,78,4,8,'#e1cc87');rect(447,104,8,8,'#d7c47b');
}
function flower(x,y,r,col,phase=0){let a=phase+tick*.008;const shades=['#f4d276','#e9959d','#c99be0','#f2eee0'];for(let i=0;i<5;i++){let t=a+i*Math.PI*2/5,px=x+Math.cos(t)*r*.72,py=y+Math.sin(t)*r*.72;rect(px-1,py-1,3,3,col)}rect(x-1,y-1,3,3,'#f2cd71');}
function drawHero(){let x=Math.round(hero.x),y=Math.round(hero.y),bob=Math.round(Math.sin(hero.anim*.14)*1.5),run=Math.abs(hero.vx)+Math.abs(hero.vy)>.3,step=run?Math.sin(hero.anim*.34)*2:Math.sin(hero.anim*.12)*.7;
 if(hero.inv>0&&Math.floor(tick/4)%2===0)return;
 // shadow and little shoes
 ctx.fillStyle='#253a36aa';ctx.beginPath();ctx.ellipse(x,y+5,10,4,0,0,Math.PI*2);ctx.fill();
 rect(x-6,y+1+Math.max(0,step),5,4,'#563c4a');rect(x+2,y+1+Math.max(0,-step),5,4,'#563c4a');rect(x-7,y+3+Math.max(0,step),6,2,'#9c6570');rect(x+2,y+3+Math.max(0,-step),6,2,'#9c6570');
 // 90s-style dance pose: Lily sways and strikes a kick step
 if(hero.dance>0){let beat=Math.floor(hero.dance/8)%2,lean=beat?3:-3,kick=beat?2:-2;rect(x-7+lean,y+1+bob,5,4,'#563c4a');rect(x+2-lean,y+1+bob+kick,5,4,'#563c4a');rect(x-8+lean,y+3+bob,6,2,'#9c6570');rect(x+1-lean,y+3+bob+kick,6,2,'#9c6570')}
 // body coat, scarf, highlights
 rect(x-7,y-10+bob,14,13,'#cb746b');rect(x-6,y-9+bob,12,10,'#ec9a78');rect(x-5,y-9+bob,4,3,'#f3bf83');rect(x+1,y-5+bob,5,6,'#d87b70');rect(x-2,y-2+bob,4,5,'#f4d79a');rect(x-8,y-7+bob,3,7,'#7a5361');rect(x+5,y-7+bob,3,7,'#7a5361');
 // arms swing / attack flourish
 let arm=Math.sin(hero.anim*.28)*2+(hero.attack>0?4:0);rect(x-9,y-7+bob-arm,3,6,'#f3bd83');rect(x+6,y-7+bob+arm,3,6,'#f3bd83');rect(x-10,y-2+bob-arm,4,3,'#b96764');rect(x+6,y-2+bob+arm,4,3,'#b96764');
 // luminous flower hair: stem, leaves, five shaded petals
 rect(x-1,y-17+bob,2,7,'#427e58');rect(x-5,y-15+bob,4,2,'#5d9c65');rect(x+1,y-13+bob,4,2,'#75ae68');
 let rot=Math.sin(hero.anim*.075)*.22+(hero.attack>0?Math.sin(tick*.8)*.35:0), petals=['#dc6e8d','#f18ca1','#ffc2a4','#f39a9c','#c9557e'];
 for(let i=0;i<5;i++){let a=i*Math.PI*2/5+rot-Math.PI/2,px=x+Math.cos(a)*5,py=y-19+bob+Math.sin(a)*4;rect(px-2,py-2,5,5,petals[i]);rect(px-1,py-2,2,2,'#ffd3b0');dot(px+1,py+1,'#b34c70')}
 rect(x-2,y-21+bob,5,5,'#f6d271');rect(x-1,y-20+bob,2,2,'#fff0ad');
 // face and eyes
 rect(x-4,y-12+bob,8,5,'#f4c38e');dot(x-2,y-10+bob,'#253445');dot(x+2,y-10+bob,'#253445');dot(x-3,y-9+bob,'#df7776');dot(x+3,y-9+bob,'#df7776');
 if(hero.attack>0){let fx=x+hero.faceX*13,fy=y-7+hero.faceY*8;for(let i=0;i<5;i++){let a=tick*.22+i*1.25;dot(fx+Math.cos(a)*4,fy+Math.sin(a)*4,'#fff0aa')}if(hero.attack>7){ctx.strokeStyle='#fff0aa';ctx.lineWidth=2;ctx.beginPath();ctx.arc(x+hero.faceX*8,y-5+hero.faceY*5,-1,Math.PI*.2,Math.PI*1.55);ctx.stroke()}}
 if(hero.charge>0){let n=hero.charge>42?5:hero.charge>16?3:1;for(let i=0;i<n;i++){let a=tick*.11+i*Math.PI*2/n;flower(x+Math.cos(a)*13,y-12+Math.sin(a)*9,2,'#ffe491',a)}}
}
function drawBoss(){if(!boss)return;let b=boss,x=Math.round(b.x),y=Math.round(b.y+Math.sin(b.move*.1)*1.5),flash=b.hit>0;ctx.fillStyle='#283a35aa';ctx.beginPath();ctx.ellipse(x,y+7,20,7,0,0,Math.PI*2);ctx.fill();
 if(b.kind===0){ // briar-backed guardian
  for(let i=0;i<7;i++){let a=i*6.28/7+b.move*.014,px=x+Math.cos(a)*12,py=y-9+Math.sin(a)*9;rect(px-3,py-5,6,8,b.dark);rect(px-2,py-4,4,5,flash?'#fff0ad':b.color);rect(px-1,py-6,2,4,'#6c9b64')}
  rect(x-12,y-16,24,17,flash?'#fff0ad':b.color);rect(x-9,y-20,18,8,b.dark);rect(x-8,y-18,15,7,flash?'#fff0ad':b.light);rect(x-7,y-14,14,9,b.color);rect(x-10,y-12,5,8,b.dark);rect(x+5,y-12,5,8,b.dark);
  rect(x-6,y-12,3,2,'#293943');rect(x+3,y-12,3,2,'#293943');rect(x-4,y-8,8,2,'#f3d9a0');
  for(let i=0;i<4;i++){let tx=x-12+i*8;rect(tx,y-20-(i%2)*3,2,6,'#618b5b');rect(tx-2,y-19-(i%2)*3,2,2,'#a4bf70')}
 }else if(b.kind===1){ // moon moth dancer
  let flap=Math.sin(b.move*.18)*4;for(let side of [-1,1]){rect(x+side*8,y-12+flap,side*8,6,b.dark);rect(x+side*11,y-15+flap,side*5,5,flash?'#fff0ad':b.color);rect(x+side*11,y-14+flap,side*3,2,b.light);rect(x+side*9,y-5-flap,side*7,4,b.color);dot(x+side*12,y-12+flap,'#f8e6bf')}
  rect(x-7,y-16,14,19,flash?'#fff0ad':b.color);rect(x-5,y-19,10,7,b.light);rect(x-3,y-18,2,2,'#293943');rect(x+2,y-18,2,2,'#293943');rect(x-5,y-11,10,8,b.dark);rect(x-3,y-10,6,5,'#e1b4d7');rect(x-1,y-7,2,11,'#846ca3');
  for(let i=0;i<3;i++){let a=b.move*.07+i*2.1;dot(x+Math.cos(a)*17,y-13+Math.sin(a)*10,'#fff0ad')}
 }else{ // ancient sunbloom titan
  for(let i=0;i<8;i++){let a=i*Math.PI/4+b.move*.018,px=x+Math.cos(a)*17,py=y-12+Math.sin(a)*12;let tx=px-3,ty=py-4;rect(tx,ty,7,8,flash?'#fff0ad':b.color);rect(tx+1,ty+1,4,5,b.light);dot(px,py,'#f8ce78')}
  rect(x-14,y-18,28,21,flash?'#fff0ad':b.color);rect(x-10,y-22,20,10,b.dark);rect(x-9,y-20,18,9,b.light);rect(x-8,y-15,16,13,b.color);rect(x-8,y-12,4,3,'#49394a');rect(x+4,y-12,4,3,'#49394a');rect(x-5,y-7,10,3,'#fff0ad');rect(x-2,y-4,4,2,b.dark);
  rect(x-2,y-25,4,5,'#548354');rect(x-7,y-24,5,2,'#548354');rect(x+2,y-23,5,2,'#548354');
 }
 // dangling feet and stage aura
 rect(x-8,y+1,5,4,b.dark);rect(x+4,y+1,5,4,b.dark);if(b.phase){ctx.strokeStyle='#ffe68d88';ctx.lineWidth=1;ctx.beginPath();ctx.arc(x,y-7,23+Math.sin(tick*.12)*2,0,Math.PI*2);ctx.stroke()}
}
function drawShots(){for(const p of shots){if(p.from==='hero'){let r=p.kind===3?4:p.kind===2?3:2;flower(p.x,p.y,r,p.kind===3?'#fff09a':'#f3bc75',tick*.2)}else{rect(p.x-2,p.y-2,5,5,'#b895d9');rect(p.x-1,p.y-1,2,2,'#fff0bd')}}}
function drawParticles(){for(const p of particles){let a=Math.max(.2,p.life/p.max);ctx.globalAlpha=a;rect(p.x,p.y,p.size,p.size,p.color)}ctx.globalAlpha=1}
function panel(x,y,w,h){rect(x,y,w,h,'#172a32');rect(x+1,y+1,w-2,h-2,'#263b42');rect(x+2,y+2,w-4,h-4,'#172931');rect(x+2,y+2,w-4,1,'#78917a')}
function drawHUD(){panel(12,10,132,34);text('LILY',20,16,6,'#e6d9bb');for(let i=0;i<hero.maxHp;i++){let xx=20+i*16;flower(xx+3,32,4,i<hero.hp?'#ee8190':'#52615b',i*.5)}
 panel(335,10,133,34);text(`BLOOM ${flowerBits}`,345,17,6,'#f2d794');text(`WARD ${stage+1}/3`,345,30,5,'#b4c7a2');
 if(boss){panel(170,10,150,34);text(boss.name,245,15,5,'#f6e8bd','center');rect(180,27,130,7,'#3b4141');rect(181,28,128*(boss.hp/boss.maxHp),5,boss.kind===1?'#bd8bd0':boss.kind===2?'#efbd61':'#e78666');rect(181,28,128*(boss.hp/boss.maxHp),1,'#ffe8a5')}
 // bottom control hints
 text('WASD MOVE',12,254,5,'#eff0bd');text('SPACE / J  CHARGE PETALS',132,254,5,'#eff0bd');text('SHIFT K  DASH',355,254,5,'#eff0bd');text('C / L  DANCE',300,254,5,'#eff0bd');
 if(toastTime>0&&mode==='play'){let a=Math.min(1,toastTime/12);ctx.globalAlpha=a;panel(118,54,244,20);text(toast,240,61,6,'#fff0c8','center');ctx.globalAlpha=1}
 if(('ontouchstart'in window)||innerWidth<700){ctx.globalAlpha=.72;panel(14,183,76,69);text('▲',52,187,8,'#e5e8c1','center');text('◀',27,211,8,'#e5e8c1','center');text('▼',52,231,8,'#e5e8c1','center');text('▶',76,211,8,'#e5e8c1','center');panel(392,188,38,38);text('✿',411,200,9,'#ffdea0','center');panel(345,216,34,34);text('◇',362,224,9,'#f5afd1','center');panel(437,216,34,34);text('◇',454,224,9,'#bde6cf','center');ctx.globalAlpha=1}
}
function titleScreen(){background();flower(236,85,11,'#eb7993',tick*.025);flower(250,79,10,'#f3bf6b',-tick*.02);flower(224,79,9,'#aa8bd0',tick*.016);panel(90,26,300,186);text('A TINY FLOWER ADVENTURE',240,39,7,'#f7dca3','center');text('PETALBOUND',240,57,15,'#fff0c4','center');text('✿',240,80,10,'#f3819b','center');
 text('LILY & THE WILTED WILD',240,101,6,'#d7cba8','center');text('A GARDEN TALE IN THREE DUELS',240,116,5,'#9fba9c','center');
 // lily portrait silhouette
 hero.x=122;hero.y=142;drawHero();
 text('CHARGE ✿  /  C OR L DANCE ◇',240,148,5,'#f0d99c','center');text('MOVE  WASD / ARROWS',240,161,5,'#bdd0ab','center');text('Z  SLASH  ·  SHIFT  DASH  ·  C  DANCE',240,173,5,'#bdd0ab','center');
 let blink=Math.floor(tick/28)%2===0;text(blink?'PRESS ENTER OR TAP TO BEGIN':'A LITTLE COURAGE GOES A LONG WAY',240,194,6,blink?'#ffe89b':'#d7cba8','center');text('THREE GUARDIANS · ONE BRAVE BLOOM',240,222,5,'#d1c7a6','center');
}
function ending(){background();for(let i=0;i<30;i++){let x=rnd(i+tick*.04)*W,y=rnd(i*5+tick*.02)*H;flower(x,y,3,'#f2cd7a',i)}panel(89,42,302,176);text(mode==='won'?'THE GARDEN REMEMBERS':'THE PETALS WILL RISE',240,60,8,'#f7dfaa','center');text(mode==='won'?'A BLOOMING ENDING':'A BRAVE FIRST TRY',240,82,6,'#b9d6a5','center');flower(240,118,10,mode==='won'?'#f2bc6f':'#e67c8f',tick*.02);text(mode==='won'?'YOU FREED THE THREE GUARDIANS':'LILY IS READY FOR ANOTHER DANCE',240,145,5,'#e9dfc2','center');text(`PETALS GATHERED  ${flowerBits}`,240,160,6,'#ffe5a0','center');text('PRESS ENTER OR TAP TO PLAY AGAIN',240,192,6,'#e9c987','center')}
function render(){ctx.save();if(shake>0)ctx.translate((Math.random()-.5)*shake*2,(Math.random()-.5)*shake*2);if(mode==='title'){titleScreen()}else if(mode==='over'||mode==='won'){ending()}else{background();drawBoss();drawShots();drawHero();drawParticles();drawHUD()}ctx.restore()}
function frame(now){if(now-last>15){update();render();last=now}requestAnimationFrame(frame)}
window.addEventListener('keydown',e=>{let k=e.key.toLowerCase();if([' ','arrowup','arrowdown','arrowleft','arrowright'].includes(k))e.preventDefault();keys.add(k);if(k==='enter'&&(mode==='title'||mode==='over'||mode==='won'))startGame();if(k==='z'||k==='x')heroAttack();if(k==='shift'||k==='k')dash();if(k==='c'||k==='l')danceAttack()});
window.addEventListener('keyup',e=>keys.delete(e.key.toLowerCase()));
const soundButton=document.getElementById('sound');soundButton.addEventListener('click',()=>{audioOn=!audioOn;soundButton.style.opacity=audioOn?'1':'.55';sound(520,.08,'triangle')});
function pointerPos(e){let r=canvas.getBoundingClientRect();return{x:(e.clientX-r.left)*W/r.width,y:(e.clientY-r.top)*H/r.height}}
let pointers=new Map();canvas.addEventListener('pointerdown',e=>{e.preventDefault();canvas.setPointerCapture(e.pointerId);let p=pointerPos(e);pointers.set(e.pointerId,p);if(mode==='title'||mode==='over'||mode==='won'){startGame();return}if(p.x>430&&p.y>205){dash();return}if(p.x>378&&p.y>175){keys.add('j');return}
 if(p.x>337&&p.x<388&&p.y>188){danceAttack();return}if(p.x<100&&p.y>175){let cx=52,cy=216,dx=p.x-cx,dy=p.y-cy;if(Math.abs(dx)>Math.abs(dy))keys.add(dx<0?'a':'d');else keys.add(dy<0?'w':'s');return}if(p.x>300)heroAttack()});
canvas.addEventListener('pointerup',e=>{pointers.delete(e.pointerId);keys.delete('j');keys.delete('w');keys.delete('a');keys.delete('s');keys.delete('d')});canvas.addEventListener('pointercancel',e=>{pointers.delete(e.pointerId);keys.delete('j');keys.delete('w');keys.delete('a');keys.delete('s');keys.delete('d')});
requestAnimationFrame(frame);
})();
