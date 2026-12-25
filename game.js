(() => {
  const canvas = document.getElementById('screen');
  const ctx = canvas.getContext('2d', { alpha: false });
  const W = 480, H = 270;
  canvas.width = W; canvas.height = H; ctx.imageSmoothingEnabled = false;
  const el = id => document.getElementById(id);
  const panels = ['title-screen','pause-screen','demo-clear','ad-screen','full-unlocked','game-over'];
  const map = [
    '##############','##############','#............#','#..#.........#','#..#.........#','#............#','#......#.....#','#......#.....#','#............#','#.........#..#','#.........#..#','#............#','#............#','##############'
  ];
  const names = ['ROBO-DO','CHEF BOT','SWEEP UNIT','SECURITY-9','ARCADE ACE','NIGHT MANAGER','HEAD CHEF'];
  const kinds = ['regular','chef','sweeper','guard','arcade','manager','boss'];
  const palettes = [
    {body:'#9ea8a4',dark:'#52616b',light:'#d7d1b9',eye:'#ff665c',accent:'#55dbc2'},
    {body:'#e5d4b0',dark:'#654a43',light:'#fff0cc',eye:'#ff654f',accent:'#f2a642'},
    {body:'#91b4a0',dark:'#425e58',light:'#c1d9bf',eye:'#baff70',accent:'#f4cc58'},
    {body:'#8992a7',dark:'#414b63',light:'#bec5d0',eye:'#ff424f',accent:'#e9ae56'},
    {body:'#c087bd',dark:'#503c67',light:'#f1bfdc',eye:'#63f4ff',accent:'#f4d367'},
    {body:'#b2a08c',dark:'#594a4e',light:'#ead4aa',eye:'#f05957',accent:'#79d5b6'},
    {body:'#bc5552',dark:'#633c4a',light:'#e29b77',eye:'#fff16a',accent:'#ffc54f'}
  ];
  const missions = [
    {name:'THE DINER DISTRICT',sub:'DEMO · DINER DISTRICT',objective:'CLEAR THE DINER'},
    {name:'NIGHT MARKET',sub:'SHIFT 02 · NEON ROW',objective:'SECURE THE MARKET'},
    {name:'ROBOTICS ROW',sub:'SHIFT 03 · ASSEMBLY WARD',objective:'SHUT DOWN THE LINE'},
    {name:'THE FUNHOUSE',sub:'SHIFT 04 · PIXEL PIER',objective:'CLEAR THE ARCADE'},
    {name:'OLD TOWN DEPOT',sub:'SHIFT 05 · TRANSIT LOOP',objective:'RECLAIM THE DEPOT'},
    {name:'HOTEL AUTOMATA',sub:'SHIFT 06 · CLOUD NINE',objective:'REACH THE ROOFTOP'},
    {name:'GRAND CENTRAL',sub:'FINAL SHIFT · CITY CORE',objective:'STOP THE HEAD CHEF'}
  ];
  const adSpots = [
    {brand:'PIXEL CUP CO.',headline:'A HOT CUP<br>FOR A COLD CITY.',tag:'Fuel your next shift, one pixel at a time.',icon:'☕',bg:'#fdc866'},
    {brand:'BOLT & BOBBIN',headline:'PATCH IT.<br>POWER ON.',tag:'Little repairs. Big main-character energy.',icon:'⚙',bg:'#a5dec1'},
    {brand:'MOONBEAM MOTEL',headline:'REST EASY.<br>REBOOT HAPPY.',tag:'The softest sheets in the whole solar system.',icon:'▰',bg:'#b6b1e6'}
  ];
  let mode='title', player={x:2.4,y:2.5,a:0,hp:100}, enemies=[], mission=0, score=0, kills=0, demoDone=false, fullUnlocked=false, fireCooldown=0, hurtCooldown=0, clock=0, muzzle=0, last=performance.now(), sound=true, audio=null;
  const keys={};
  const colors = {sky:'#383247',floor:'#39313a'};
  let depth = new Float32Array(W);
  function showPanel(id){panels.forEach(p=>el(p).classList.toggle('hidden',p!==id));}
  function setMode(next){mode=next; if(next==='title'){showPanel('title-screen');el('hud').classList.add('hidden');el('mobile-controls').style.display='none';el('top-status').textContent='CABINET ONLINE';}
    else if(next==='playing'){showPanel('');el('hud').classList.remove('hidden');el('mobile-controls').style.display='';el('top-status').textContent='SHIFT IN PROGRESS';}
    else {el('hud').classList.toggle('hidden',next!=='paused'); if(next==='paused')showPanel('pause-screen'); if(next==='demoClear')showPanel('demo-clear'); if(next==='ad')showPanel('ad-screen'); if(next==='unlocked')showPanel('full-unlocked'); if(next==='over')showPanel('game-over');}}
  function wall(x,y){return map[Math.floor(y)]?.[Math.floor(x)]==='#';}
  function freeSpot(seed){const spots=[[9.5,2.7],[10.7,5.1],[4.4,8.7],[8.7,10.5],[2.5,10.8],[11.3,8.1],[6.4,3.8],[3.3,5.8],[10.7,10.8]];return spots[seed%spots.length];}
  function spawnGroup(index){
    enemies=[]; const isDemo=index===0; const count=isDemo?3:5+Math.min(index-1,2);
    for(let i=0;i<count;i++){const type=isDemo?[0,1,2][i]:((i+index*2)%6); const [x,y]=freeSpot(i*2+index);enemies.push({x,y,type,hp:type===6?7:(type===1?2:1),max:type===6?7:(type===1?2:1),speed:type===2?.55:type===6?.35:.31+Math.random()*.1,attack:1+Math.random(),dead:false,phase:Math.random()*6});}
    if(index===6)enemies.push({x:10.4,y:3.1,type:6,hp:9,max:9,speed:.36,attack:1,dead:false,phase:0});
    player={x:2.4,y:2.5,a:.18,hp:100};score=0;kills=0;updateHud();
  }
  function updateHud(){const m=missions[mission]||missions[6];el('mission-name').textContent=m.name;el('mission-sub').textContent=m.sub;el('objective-text').textContent=m.objective;el('health-value').textContent=Math.max(0,Math.ceil(player.hp));el('health-bar').style.width=Math.max(0,player.hp)+'%';el('health-bar').style.background=player.hp<30?'#ff665c':'#8be2bd';el('ammo-value').textContent='∞';el('threat-pips').innerHTML=Array.from({length:Math.min(8,enemies.length)},(_,i)=>`<i class="${i<enemies.filter(e=>!e.dead).length?'active':''}"></i>`).join('');}
  function startCampaign(index=0){mission=index;spawnGroup(mission);clock=0;setMode('playing');toast(mission===0?'DEMO SHIFT · CLOCK IN!':`SHIFT ${String(mission+1).padStart(2,'0')} · ${missions[mission].name}`);}
  function toast(txt){const t=el('toast');t.textContent=txt;t.classList.add('show');clearTimeout(toast.timer);toast.timer=setTimeout(()=>t.classList.remove('show'),1900);}
  function playTone(freq=440,dur=.08,type='square',vol=.03){if(!sound)return;try{audio ||= new (window.AudioContext||window.webkitAudioContext)();const o=audio.createOscillator(),g=audio.createGain();o.type=type;o.frequency.value=freq;g.gain.value=vol;g.gain.exponentialRampToValueAtTime(.001,audio.currentTime+dur);o.connect(g);g.connect(audio.destination);o.start();o.stop(audio.currentTime+dur);}catch{}}
  function spriteBot(type, size=1){const p=palettes[type]||palettes[0];const c=document.createElement('canvas');c.width=36;c.height=52;const g=c.getContext('2d');g.imageSmoothingEnabled=false;
    // feet + segmented legs
    g.fillStyle=p.dark;g.fillRect(7,43,9,7);g.fillRect(21,43,9,7);g.fillStyle=p.body;g.fillRect(9,36,6,9);g.fillRect(22,36,6,9);g.fillStyle=p.light;g.fillRect(10,38,3,5);g.fillRect(23,38,3,5);
    // arms, body and core
    g.fillStyle=p.dark;g.fillRect(3,22,6,16);g.fillRect(27,22,6,16);g.fillStyle=p.body;g.fillRect(2,31,8,7);g.fillRect(26,31,8,7);g.fillRect(8,20,20,20);g.fillStyle=p.light;g.fillRect(10,22,16,13);g.fillStyle=p.accent;g.fillRect(14,27,8,7);g.fillStyle='#2d303c';g.fillRect(15,28,6,5);g.fillStyle=p.eye;g.fillRect(17,29,2,2);
    // head and character-specific silhouette
    g.fillStyle=p.dark;g.fillRect(7,5,22,17);g.fillStyle=p.body;g.fillRect(9,7,18,14);g.fillStyle=p.light;g.fillRect(11,8,14,4);
    if(type===1){g.fillStyle='#fff0ce';g.fillRect(8,0,20,8);g.fillStyle=p.dark;g.fillRect(5,5,25,4);g.fillStyle=p.accent;g.fillRect(23,12,4,4);}
    if(type===2){g.fillStyle=p.accent;g.fillRect(13,2,10,3);g.fillRect(2,39,7,3);g.fillRect(27,39,7,3);}
    if(type===3){g.fillStyle=p.dark;g.fillRect(6,4,24,7);g.fillStyle=p.eye;g.fillRect(12,13,12,3);g.fillRect(9,32,18,3);}
    if(type===4){g.fillStyle=p.accent;g.fillRect(4,4,28,3);g.fillRect(15,0,5,7);g.fillStyle=p.eye;g.fillRect(11,14,4,3);g.fillRect(21,14,4,3);}
    if(type===5){g.fillStyle=p.dark;g.fillRect(6,4,24,5);g.fillStyle=p.light;g.fillRect(23,10,5,6);g.fillRect(9,10,4,6);}
    if(type===6){g.fillStyle=p.accent;g.fillRect(5,0,26,8);g.fillStyle=p.dark;g.fillRect(3,5,30,4);g.fillStyle=p.eye;g.fillRect(11,13,5,4);g.fillRect(20,13,5,4);g.fillStyle=p.light;g.fillRect(12,31,12,4);g.fillRect(5,22,6,10);g.fillRect(25,22,6,10);}
    g.fillStyle=p.eye;g.fillRect(12,14,4,4);g.fillRect(21,14,4,4);g.fillStyle='#252735';g.fillRect(13,15,2,2);g.fillRect(22,15,2,2);
    g.fillStyle=p.dark;g.fillRect(16,18,5,2);if(type===1){g.fillStyle='#714335';g.fillRect(14,18,9,2);}return c;
  }
  const botSprites=palettes.map((_,i)=>spriteBot(i));
  function renderTitle(t){ctx.fillStyle='#202331';ctx.fillRect(0,0,W,H);ctx.fillStyle='#3d3446';ctx.fillRect(0,0,W,150);ctx.fillStyle='#f1a068';ctx.beginPath();ctx.arc(338,72,48,0,Math.PI*2);ctx.fill();ctx.fillStyle='#393344';for(let i=0;i<5;i++)ctx.fillRect(0,60+i*15,W,3);
    // silhouette skyline
    for(let i=0;i<15;i++){let x=i*36-5,h=30+(i*29%64);ctx.fillStyle=i%2?'#312d3e':'#292b3b';ctx.fillRect(x,130-h,32,h);ctx.fillStyle='#f4bb66';for(let y=136-h;y<125;y+=12)for(let xx=x+5;xx<x+30;xx+=9)if((xx+y+i)%3)ctx.fillRect(xx,y,3,5);}
    ctx.fillStyle='#a94f52';ctx.fillRect(0,151,W,6);ctx.fillStyle='#302a35';ctx.fillRect(0,157,W,H-157);for(let y=170;y<H;y+=18){ctx.fillStyle='#ea916454';ctx.fillRect(0,y,W,1);}for(let x=0;x<W;x+=35){ctx.fillStyle='#ea91644a';ctx.fillRect(x,157,1,H-157);}drawBot(295,130,.93,1,t);drawBot(386,168,.38,2,t);drawBot(79,192,.35,0,t);
    ctx.fillStyle='#ffc85a';ctx.fillRect(352,75,47,19);ctx.fillStyle='#302b36';ctx.font='bold 11px monospace';ctx.fillText('OPEN',359,88);ctx.fillStyle='#db8370';ctx.fillRect(322,220,70,2);}
  function drawBot(x,y,s,type,t,hit=false){const im=botSprites[type]||botSprites[0],h=52*s,w=36*s;ctx.drawImage(im,Math.round(x-w/2),Math.round(y-h+Math.sin(t*4+type)*s*1.1),w,h);if(hit){ctx.fillStyle='#fff';ctx.fillRect(x-w/2,y-h,w,h);}}
  function castRay(angle){let sin=Math.sin(angle),cos=Math.cos(angle),dist=0;while(dist<18){dist+=.035;let x=player.x+cos*dist,y=player.y+sin*dist;if(wall(x,y)){const edgeX=Math.abs((x%1)-.5),edgeY=Math.abs((y%1)-.5);return {dist,side:edgeX>edgeY?0:1,x,y};}}return {dist:18,side:0,x:0,y:0};}
  function renderWorld(){ctx.fillStyle=colors.sky;ctx.fillRect(0,0,W,H/2);ctx.fillStyle='#37313b';ctx.fillRect(0,H/2,W,H/2);let grad=ctx.createLinearGradient(0,H/2,0,H);grad.addColorStop(0,'#4e4143');grad.addColorStop(1,'#282936');ctx.fillStyle=grad;ctx.fillRect(0,H/2,W,H/2);
    // ceiling bands and floor perspective lines
    ctx.fillStyle='#f6b16b21';for(let y=7;y<H/2;y+=19)ctx.fillRect(0,y,W,1);ctx.fillStyle='#f4aa6b2b';for(let y=H/2+9;y<H;y+=13)ctx.fillRect(0,y,W,1);
    for(let x=0;x<W;x+=2){const ray=(player.a-0.58)+(x/W)*1.16,r=castRay(ray),correct=r.dist*Math.cos(ray-player.a);depth[x]=depth[x+1]=correct;let wallH=Math.min(H,Math.floor(H/(correct*.83))),top=Math.floor(H/2-wallH/2);let shade=Math.max(.25,1-correct/12)*(r.side?.78:1);let tile=(Math.floor(r.x*4)+Math.floor(r.y*4))%2;let base=tile?'#b57b62':'#9b6e61';ctx.fillStyle=shadeColor(base,shade);ctx.fillRect(x,top,2,wallH);if((Math.floor(r.x*3)%3===0)||(Math.floor(r.y*3)%3===0)){ctx.fillStyle=`rgba(32,34,48,${.35*shade})`;for(let yy=top+6;yy<top+wallH;yy+=14)ctx.fillRect(x,yy,2,1);}ctx.fillStyle='#ffc56a';ctx.fillRect(x,top,2,1);}
    // distant wall lights
    for(let i=0;i<9;i++){let dx=(i*83+21)%W;let ray=player.a-.58+dx/W*1.16;let dist=castRay(ray).dist;if(dist>3.5){let y=H/2-70/dist;ctx.fillStyle='#ffc76a';ctx.fillRect(dx,y,3,4);}}
    const visible=enemies.filter(e=>!e.dead).map(e=>{let dx=e.x-player.x,dy=e.y-player.y,d=Math.hypot(dx,dy),ang=Math.atan2(dy,dx)-player.a;while(ang>Math.PI)ang-=Math.PI*2;while(ang<-Math.PI)ang+=Math.PI*2;return {...e,d,ang};}).filter(e=>Math.abs(e.ang)<.8).sort((a,b)=>b.d-a.d);
    visible.forEach(e=>{let sx=W/2+Math.tan(e.ang)*W*.83,scale=Math.min(1.9,42/e.d),sh=52*scale,sw=36*scale,sy=H/2+sh*.2;const col=Math.round(Math.max(0,Math.min(W-1,sx)));if(e.d>depth[col]-.2)return;drawBot(sx,sy,scale,e.type,clock);if(e.hp<e.max){ctx.fillStyle='#241f29';ctx.fillRect(sx-sw/2,sy-sh-6,sw,3);ctx.fillStyle='#f96b5a';ctx.fillRect(sx-sw/2,sy-sh-6,sw*e.hp/e.max,3);}});
    // crosshair + pulse
    ctx.fillStyle='#fff1ce';ctx.fillRect(W/2-5,H/2,3,1);ctx.fillRect(W/2+3,H/2,3,1);ctx.fillRect(W/2,H/2-5,1,3);ctx.fillRect(W/2,H/2+3,1,3);if(muzzle>0){ctx.fillStyle='#ffd992';ctx.fillRect(W/2-9,H/2-9,18,18);ctx.fillStyle='#fff';ctx.fillRect(W/2-3,H/2-3,6,6);}
  }
  function shadeColor(hex,amount){const n=parseInt(hex.slice(1),16);const r=Math.min(255,((n>>16)&255)*amount)|0,g=Math.min(255,((n>>8)&255)*amount)|0,b=Math.min(255,(n&255)*amount)|0;return `rgb(${r},${g},${b})`;}
  function update(dt){clock+=dt;fireCooldown=Math.max(0,fireCooldown-dt);hurtCooldown=Math.max(0,hurtCooldown-dt);muzzle=Math.max(0,muzzle-dt*3);let speed=(keys.shift?3.5:2.35)*dt;let fwd=(keys.w||keys.ArrowUp?1:0)-(keys.s||keys.ArrowDown?1:0),side=(keys.d||keys.ArrowRight?1:0)-(keys.a||keys.ArrowLeft?1:0);
    if(keys.ArrowLeft||keys.leftKey)player.a-=dt*1.75;if(keys.ArrowRight||keys.rightKey)player.a+=dt*1.75;
    let dx=(Math.cos(player.a)*fwd+Math.cos(player.a+Math.PI/2)*side)*speed,dy=(Math.sin(player.a)*fwd+Math.sin(player.a+Math.PI/2)*side)*speed;
    if(!wall(player.x+dx+.19*Math.sign(dx),player.y))player.x+=dx;if(!wall(player.x,player.y+dy+.19*Math.sign(dy)))player.y+=dy;
    enemies.forEach(e=>{if(e.dead)return;e.attack-=dt;let dx=player.x-e.x,dy=player.y-e.y,d=Math.hypot(dx,dy);if(d>1.3){const nx=e.x+dx/d*e.speed*dt,ny=e.y+dy/d*e.speed*dt;if(!wall(nx, e.y))e.x=nx;if(!wall(e.x,ny))e.y=ny;}else if(e.attack<=0){e.attack=1.1+Math.random()*.65;hurt(7+Math.random()*5);}});
    if(keys.fire&&fireCooldown<=0)fire();
    if(hurtCooldown===0&&player.hp<=0){setMode('over');playTone(90,.4,'sawtooth',.045);}
    updateHud();if(enemies.every(e=>e.dead)){if(mission===0){demoDone=true;el('demo-score').textContent=String(score).padStart(4,'0');setMode('demoClear');playTone(740,.2,'triangle');}else if(mission<6){mission++;startCampaign(mission);}else{el('objective-text').textContent='CITY SAVED · YOU DID IT!';toast('CITY SAVED! THANKS FOR PLAYING');setTimeout(()=>{if(mode==='playing')setMode('title');},5500);}}
  }
  function hurt(amount){if(hurtCooldown>0)return;player.hp=Math.max(0,player.hp-amount);hurtCooldown=.55;el('hit-flash').classList.add('on');setTimeout(()=>el('hit-flash').classList.remove('on'),110);playTone(115,.08,'sawtooth',.035);}
  function fire(){fireCooldown=.24;muzzle=.12;playTone(510,.07,'square',.025);let target=null,best=.17;for(const e of enemies){if(e.dead)continue;let a=Math.atan2(e.y-player.y,e.x-player.x)-player.a;while(a>Math.PI)a-=2*Math.PI;while(a<-Math.PI)a+=2*Math.PI;const d=Math.hypot(e.x-player.x,e.y-player.y);if(Math.abs(a)<best&&d<castRay(player.a+a).dist+.7){best=Math.abs(a);target=e;}}
    if(target){target.hp--;score+=100;playTone(160,.11,'triangle',.03);if(target.hp<=0){target.dead=true;kills++;score+=150;toast(`${names[target.type]} SCRAPPED +250`);}else toast(`${names[target.type]} HIT!`);updateHud();}else toast('PULSE FIRED · AIM TRUE');}
  function frame(now){const dt=Math.min(.05,(now-last)/1000);last=now;if(mode==='playing')update(dt);if(mode==='title')renderTitle(now/1000);else renderWorld();requestAnimationFrame(frame);}
  requestAnimationFrame(frame);
  document.addEventListener('keydown',e=>{if(['ArrowUp','ArrowDown','ArrowLeft','ArrowRight',' '].includes(e.key))e.preventDefault();keys[e.key===' '?'fire':e.key]=true;if(e.key==='Escape'){if(mode==='playing')setMode('paused');else if(mode==='paused')setMode('playing');}});
  document.addEventListener('keyup',e=>keys[e.key===' '?'fire':e.key]=false);
  canvas.addEventListener('mousemove',e=>{if(mode!=='playing'||document.pointerLockElement!==canvas)return;player.a+=e.movementX*.003;});
  canvas.addEventListener('click',()=>{if(mode==='playing'){canvas.requestPointerLock?.();fire();}});
  document.addEventListener('pointerlockchange',()=>{});
  el('start-demo').onclick=()=>startCampaign(0);
  el('pause-btn').onclick=()=>{if(mode==='playing')setMode('paused');};el('resume-btn').onclick=()=>setMode('playing');el('quit-btn').onclick=()=>setMode('title');
  el('to-unlock').onclick=()=>beginAds(0);el('replay-demo').onclick=()=>startCampaign(0);
  el('retry-btn').onclick=()=>startCampaign(mission);el('over-title').onclick=()=>setMode('title');
  el('sound-toggle').onclick=()=>{sound=!sound;el('sound-toggle').textContent=sound?'♪':'♫';el('sound-toggle').style.color=sound?'':'#888';};
  const adCount=4;
  function beginAds(index){showAd(index);}
  function showAd(index){setMode('ad');let remaining=adCount;let started=performance.now();const ad=adSpots[index];el('ad-count').textContent=`0${index+1}`;el('ad-brand').textContent=ad.brand;el('ad-headline').innerHTML=ad.headline;el('ad-tagline').textContent=ad.tag;el('ad-icon').textContent=ad.icon;el('ad-art').style.background=ad.bg;el('ad-time').textContent='0:04';el('ad-progress').style.width='0%';let btn=el('ad-continue');btn.disabled=true;btn.textContent='PLEASE WAIT';btn.onclick=null;
    const tick=()=>{if(mode!=='ad')return;let p=Math.min(1,(performance.now()-started)/(adCount*1000));remaining=Math.max(0,Math.ceil(adCount-p*adCount));el('ad-time').textContent=`0:0${remaining}`;el('ad-progress').style.width=`${p*100}%`;if(p>=1){btn.disabled=false;btn.innerHTML=index<2?'CONTINUE <b>→</b>':'UNLOCK FULL GAME <b>→</b>';btn.onclick=()=>{if(index<2)showAd(index+1);else{fullUnlocked=true;setMode('unlocked');}};}else requestAnimationFrame(tick);};requestAnimationFrame(tick);
  }
  el('start-full').onclick=()=>startCampaign(1);
  document.querySelectorAll('.dpad button').forEach(b=>{const direction=b.dataset.move;const press=e=>{e.preventDefault();if(direction==='forward')keys.w=true;if(direction==='back')keys.s=true;if(direction==='left')keys.a=true;if(direction==='right')keys.d=true;};const release=()=>{if(direction==='forward')keys.w=false;if(direction==='back')keys.s=false;if(direction==='left')keys.a=false;if(direction==='right')keys.d=false;};b.addEventListener('pointerdown',press);b.addEventListener('pointerup',release);b.addEventListener('pointerleave',release);});
  const fireButton=el('mobile-fire');fireButton.addEventListener('pointerdown',e=>{e.preventDefault();keys.fire=true;fire();});fireButton.addEventListener('pointerup',()=>keys.fire=false);fireButton.addEventListener('pointerleave',()=>keys.fire=false);
  window.addEventListener('blur',()=>{if(mode==='playing')setMode('paused');});
})();
