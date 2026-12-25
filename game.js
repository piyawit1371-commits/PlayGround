import * as THREE from 'three';

(() => {
  const canvas = document.getElementById('screen');
  const el = id => document.getElementById(id);
  const panels = ['title-screen', 'pause-screen', 'demo-clear', 'ad-screen', 'full-unlocked', 'game-over'];
  const map = [
    '##############','##############','#............#','#..#.........#','#..#.........#','#............#','#......#.....#','#......#.....#','#............#','#.........#..#','#.........#..#','#............#','#............#','##############'
  ];
  const names = ['ROBO-DO','CHEF BOT','SWEEP UNIT','SECURITY-9','ARCADE ACE','NIGHT MANAGER','HEAD CHEF'];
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
  const palettes = [
    {body:'#9ea8a4',dark:'#52616b',light:'#d7d1b9',eye:'#ff514b',accent:'#55dbc2'},
    {body:'#e5d4b0',dark:'#654a43',light:'#fff0cc',eye:'#ff433c',accent:'#f2a642'},
    {body:'#91b4a0',dark:'#425e58',light:'#c1d9bf',eye:'#baff70',accent:'#f4cc58'},
    {body:'#8992a7',dark:'#414b63',light:'#bec5d0',eye:'#ff424f',accent:'#e9ae56'},
    {body:'#c087bd',dark:'#503c67',light:'#f1bfdc',eye:'#63f4ff',accent:'#f4d367'},
    {body:'#b2a08c',dark:'#594a4e',light:'#ead4aa',eye:'#f05957',accent:'#79d5b6'},
    {body:'#bc5552',dark:'#633c4a',light:'#e29b77',eye:'#fff16a',accent:'#ffc54f'}
  ];
  const renderer = new THREE.WebGLRenderer({canvas, antialias:false, alpha:false, powerPreference:'high-performance'});
  renderer.setPixelRatio(1);
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.18;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  const scene = new THREE.Scene();
  scene.background = new THREE.Color('#211f2a');
  scene.fog = new THREE.Fog('#211f2a', 9, 23);
  const camera = new THREE.PerspectiveCamera(70, 16/9, .08, 45);
  camera.rotation.order = 'YXZ';
  scene.add(camera);
  scene.add(new THREE.HemisphereLight('#d5c6b1', '#292735', 1.65));
  const keyLight = new THREE.DirectionalLight('#ffd29a', 2.5);
  keyLight.position.set(-4, 10, 7); keyLight.castShadow = true;
  keyLight.shadow.mapSize.set(1024,1024); keyLight.shadow.camera.left=-10; keyLight.shadow.camera.right=10; keyLight.shadow.camera.top=10; keyLight.shadow.camera.bottom=-10;
  scene.add(keyLight);
  const neon = new THREE.PointLight('#ff725c', 11, 13, 2); neon.position.set(7,2.5,3); scene.add(neon);
  const cyanLight = new THREE.PointLight('#57d9cc', 8, 11, 2); cyanLight.position.set(3,2.7,10); scene.add(cyanLight);
  const mats = {};
  const mat = (color, roughness=.78, metalness=.08, emissive=null, intensity=0) => new THREE.MeshStandardMaterial({color, roughness, metalness, ...(emissive?{emissive,emissiveIntensity:intensity}:{})});
  const material = (key,color,rough=.78,metal=.08,glow=null,intensity=0) => mats[key] ||= mat(color,rough,metal,glow,intensity);
  const cube = new THREE.BoxGeometry(1,1,1);
  const sphere = new THREE.SphereGeometry(.5,8,6);
  const cylinder = new THREE.CylinderGeometry(.5,.5,1,8);
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(14,14), material('floor','#524448',.96));
  ground.rotation.x=-Math.PI/2; ground.position.set(7,0,7); ground.receiveShadow=true; scene.add(ground);
  // Tile seams and worn diner-floor inlays give the low-poly room a readable scale.
  for(let i=0;i<=14;i++){
    const seam=new THREE.Mesh(new THREE.BoxGeometry(14,.012,.018),material('seam','#322e39',1)); seam.position.set(7,.012,i);scene.add(seam);
    const cross=new THREE.Mesh(new THREE.BoxGeometry(.018,.012,14),mats.seam);cross.position.set(i,.013,7);scene.add(cross);
  }
  const wallMat=material('wall','#806052',.92), trimMat=material('trim','#c88761'), darkMat=material('dark','#292d39'), goldMat=material('gold','#ffc35e',.46,.38,'#d97835',.3);
  const wallBlocks=[];
  for(let z=0;z<14;z++)for(let x=0;x<14;x++)if(map[z][x]==='#'){
    const wall=new THREE.Mesh(cube,wallMat);wall.scale.set(1,3,1);wall.position.set(x+.5,1.5,z+.5);wall.castShadow=true;wall.receiveShadow=true;scene.add(wall);wallBlocks.push(wall);
    const stripe=new THREE.Mesh(cube,trimMat);stripe.scale.set(1.01,.09,1.01);stripe.position.set(x+.5,2.38,z+.5);scene.add(stripe);
  }
  // Neon diner signs, wall lamps and chunky ceiling fixtures.
  function box(parent,geo,ma,pos,scale,rot){const o=new THREE.Mesh(geo,ma);o.position.set(...pos);o.scale.set(...scale);if(rot)o.rotation.set(...rot);o.castShadow=true;o.receiveShadow=true;parent.add(o);return o;}
  for(const [x,z,rot] of [[5.1,2.08,0],[9.3,2.08,0],[2.08,7.2,Math.PI/2],[11.92,7.8,Math.PI/2]]){
    const lamp=new THREE.Group();lamp.position.set(x,2.8,z);lamp.rotation.y=rot;scene.add(lamp);
    box(lamp,cube,darkMat,[0,0,0],[.78,.16,.18]);box(lamp,cube,goldMat,[0,-.12,-.03],[.44,.035,.12]);
    const glow=new THREE.PointLight('#ffbd6c',2.2,4,2);glow.position.set(0,-.2,-.4);lamp.add(glow);
  }
  const titleSign=new THREE.Group();titleSign.position.set(7,2.35,2.48);scene.add(titleSign);
  box(titleSign,cube,darkMat,[0,0,0],[2.8,.68,.12]);box(titleSign,cube,material('sign','#d15b4e',.5,.18,'#ff674e',.8),[0,0,-.08],[2.58,.48,.08]);
  box(titleSign,cube,material('signLight','#f9c45e',.45,.1,'#ffbd55',.9),[0,-.55,0],[2.4,.08,.15]);
  // Build a fully dimensional robot with armor seams, a recessed face, glowing optics and class-specific silhouettes.
  function makeRobot(type,scale=1){
    const p=palettes[type]||palettes[0],group=new THREE.Group();
    const body=mat(p.body,.56,.42), dark=mat(p.dark,.78,.5), light=mat(p.light,.48,.3), accent=mat(p.accent,.42,.35,p.accent,.25), eye=mat(p.eye,.23,.25,p.eye,3.5), black=mat('#171923',.3,.35), scar=mat('#342b35',.88,.12);
    const torso=new THREE.Group();torso.position.y=1.12;group.add(torso);
    box(torso,cube,dark,[0,0,0],[.68,.67,.38]);box(torso,cube,body,[0,.03,-.035],[.59,.57,.39]);
    box(torso,cube,light,[0,.17,-.24],[.37,.18,.025]);box(torso,cube,accent,[0,-.05,-.251],[.25,.25,.035]);
    box(torso,cube,black,[0,-.05,-.276],[.16,.15,.02]);box(torso,sphere,eye,[.045,-.035,-.3],[.09,.07,.045]);
    // shoulder hinges and articulated arms
    const arms=[];
    for(const side of [-1,1]){const arm=new THREE.Group();arm.position.set(side*.43,.22,0);torso.add(arm);arms.push(arm);
      box(arm,cube,accent,[side*.04,0,-.01],[.22,.22,.3]);box(arm,cylinder,dark,[side*.04,-.29,0],[.18,.43,.18]);box(arm,cube,body,[side*.04,-.55,-.02],[.23,.2,.26]);box(arm,cube,light,[side*.04,-.56,-.16],[.16,.1,.07]);}
    const legs=[];
    for(const side of [-1,1]){const leg=new THREE.Group();leg.position.set(side*.2,.8,0);group.add(leg);legs.push(leg);
      box(leg,cylinder,dark,[0,-.22,0],[.2,.48,.2]);box(leg,cube,body,[0,-.49,-.03],[.27,.2,.37]);box(leg,cube,light,[0,-.48,-.225],[.15,.07,.025]);}
    const head=new THREE.Group();head.position.set(0,1.78,0);group.add(head);
    box(head,cube,dark,[0,0,0],[.75,.61,.54]);box(head,cube,body,[0,.015,-.055],[.68,.53,.52]);
    // Faceplate angles inward and has a heavy brow; eye lenses sit deep in their sockets.
    box(head,cube,black,[0,-.025,-.322],[.57,.25,.055]);
    box(head,cube,light,[0,.21,-.307],[.61,.085,.075]);
    for(const side of [-1,1]){
      box(head,cube,dark,[side*.158,.015,-.367],[.195,.13,.06],[0,0,side*.16]);
      box(head,sphere,eye,[side*.16,.005,-.405],[.105,.09,.05]);
      box(head,sphere,material(`pupil-${type}-${side}`,'#fff1c8',.18,.05,'#fff1c8',1.5),[side*.16,.005,-.438],[.027,.045,.016]);
      box(head,cube,dark,[side*.31,-.015,-.27],[.11,.36,.1]);
    }
    // A jagged scar/gouge on the cheek makes the profile feel weathered and threatening.
    box(head,cube,scar,[.22,-.15,-.365],[.035,.21,.025],[0,0,-.37]);
    box(head,cube,light,[0,-.19,-.32],[.25,.055,.055]);
    box(head,cube,dark,[0,.02,.28],[.35,.18,.13]);
    if(type===1){box(head,cylinder,light,[0,.38,0],[.46,.32,.42]);box(head,cube,light,[0,.54,0],[.63,.13,.55]);box(head,cube,dark,[0,.48,-.03],[.7,.08,.6]);box(head,cube,accent,[.28,.33,-.15],[.12,.13,.1]);}
    if(type===2){box(head,cube,accent,[0,.39,0],[.12,.38,.13]);box(head,sphere,eye,[0,.6,0],[.18,.18,.18]);box(torso,cube,accent,[0,-.29,-.22],[.54,.07,.06]);}
    if(type===3){box(head,cube,dark,[0,.3,0],[.86,.16,.67]);box(head,cube,accent,[0,.2,-.36],[.55,.065,.04]);}
    if(type===4){box(head,cube,accent,[0,.35,0],[.16,.28,.16]);box(head,cube,accent,[0,.5,0],[.42,.09,.36]);}
    if(type===5){box(head,cube,light,[0,.33,0],[.55,.12,.48]);box(head,cube,accent,[.35,-.05,-.1],[.08,.3,.16]);}
    if(type===6){box(head,cube,accent,[0,.33,0],[.95,.21,.74]);box(head,cube,dark,[0,.2,-.38],[.72,.12,.08]);box(torso,cube,light,[0,-.25,-.23],[.48,.12,.05]);}
    group.userData={torso,arms,legs,head};group.scale.setScalar(scale);return group;
  }
  const titleBot=makeRobot(0,1.35);titleBot.position.set(9.2,0,6.1);titleBot.rotation.y=.2;scene.add(titleBot);
  const titleSecond=makeRobot(1,.72);titleSecond.position.set(10.8,0,7.5);titleSecond.rotation.y=-.35;scene.add(titleSecond);
  const weapon=new THREE.Group();camera.add(weapon);weapon.position.set(.39,-.34,-.68);weapon.rotation.set(-.08,-.08,-.04);
  const gunMetal=material('gunMetal','#39414b',.38,.8),gunDark=material('gunDark','#20232d',.5,.65),gunAccent=material('gunAccent','#e87b4e',.42,.42,'#7d311f',.4),gunGlow=material('gunGlow','#74e4d4',.22,.2,'#4bf1d7',2.3);
  box(weapon,cube,gunDark,[0,0,0],[.24,.23,.57]);box(weapon,cube,gunMetal,[0,.04,-.19],[.29,.16,.31]);
  box(weapon,cylinder,gunDark,[0,.01,-.42],[.095,.36,.095],[Math.PI/2,0,0]);box(weapon,cylinder,gunMetal,[0,.01,-.57],[.12,.1,.12],[Math.PI/2,0,0]);
  box(weapon,cube,gunAccent,[0,.13,-.13],[.1,.035,.22]);box(weapon,cube,gunGlow,[0,.1,-.24],[.075,.028,.09]);
  box(weapon,cube,gunDark,[0,-.2,.09],[.15,.28,.17],[.18,0,0]);box(weapon,cube,gunMetal,[0,-.1,.14],[.22,.05,.21]);
  box(weapon,cube,gunMetal,[0,.15,-.1],[.08,.07,.08]);
  const muzzleLight=new THREE.PointLight('#fff0b0',0,2.3,2);muzzleLight.position.set(0,.02,-.75);weapon.add(muzzleLight);
  const muzzleFlash=new THREE.Mesh(new THREE.OctahedronGeometry(.14,0),mat('#fff0b0',.25,.1,'#ffae45',3));muzzleFlash.position.set(0,.02,-.75);muzzleFlash.visible=false;weapon.add(muzzleFlash);

  let mode='title',player={x:2.4,z:2.5,a:0,hp:100},enemies=[],mission=0,score=0,kills=0,demoDone=false,fullUnlocked=false,fireCooldown=0,hurtCooldown=0,clock=0,muzzle=0,last=performance.now(),sound=true,audio=null;
  const keys={};
  function showPanel(id){panels.forEach(p=>el(p).classList.toggle('hidden',p!==id));}
  function setMode(next){mode=next;if(next==='title'){showPanel('title-screen');el('hud').classList.add('hidden');el('mobile-controls').style.display='none';el('top-status').textContent='CABINET ONLINE';document.exitPointerLock?.();}
    else if(next==='playing'){showPanel('');el('hud').classList.remove('hidden');el('mobile-controls').style.display='';el('top-status').textContent='SHIFT IN PROGRESS';weapon.visible=true;}
    else{el('hud').classList.toggle('hidden',next!=='paused');if(next==='paused'){showPanel('pause-screen');document.exitPointerLock?.();}if(next==='demoClear')showPanel('demo-clear');if(next==='ad')showPanel('ad-screen');if(next==='unlocked')showPanel('full-unlocked');if(next==='over')showPanel('game-over');}}
  function wall(x,z){return map[Math.floor(z)]?.[Math.floor(x)]==='#';}
  function freeSpot(seed){const spots=[[9.5,2.7],[10.7,5.1],[4.4,8.7],[8.7,10.5],[2.5,10.8],[11.3,8.1],[6.4,3.8],[3.3,5.8],[10.7,10.8]];return spots[seed%spots.length];}
  function updateHud(){const m=missions[mission]||missions[6];el('mission-name').textContent=m.name;el('mission-sub').textContent=m.sub;el('objective-text').textContent=m.objective;el('health-value').textContent=Math.max(0,Math.ceil(player.hp));el('health-bar').style.width=Math.max(0,player.hp)+'%';el('health-bar').style.background=player.hp<30?'#ff665c':'#8be2bd';el('ammo-value').textContent='∞';el('threat-pips').innerHTML=Array.from({length:Math.min(8,enemies.length)},(_,i)=>`<i class="${i<enemies.filter(e=>!e.dead).length?'active':''}"></i>`).join('');}
  function spawnGroup(index){enemies.forEach(e=>scene.remove(e.group));enemies=[];const count=index===0?3:5+Math.min(index-1,2);
    for(let i=0;i<count;i++){const type=index===0?[0,1,2][i]:(i+index*2)%6,[x,z]=freeSpot(i*2+index);enemies.push(makeEnemy(type,x,z));}
    if(index===6)enemies.push(makeEnemy(6,10.4,3.1,1.24));player={x:2.4,z:2.5,a:0,hp:100};if(enemies[0])player.a=Math.atan2(enemies[0].x-player.x,-(enemies[0].z-player.z))-Math.PI/2;score=0;kills=0;camera.position.set(player.x,1.62,player.z);updateHud();}
  function makeEnemy(type,x,z,scale=1){const group=makeRobot(type,scale);group.position.set(x,0,z);scene.add(group);return {x,z,type,hp:type===6?9:type===1?2:1,max:type===6?9:type===1?2:1,speed:type===2?.52:type===6?.32:.29+Math.random()*.08,attack:1+Math.random(),dead:false,phase:Math.random()*6,group};}
  function startCampaign(index=0){mission=index;spawnGroup(mission);clock=0;setMode('playing');toast(mission===0?'DEMO SHIFT · CLOCK IN!':`SHIFT ${String(mission+1).padStart(2,'0')} · ${missions[mission].name}`);}
  function toast(txt){const t=el('toast');t.textContent=txt;t.classList.add('show');clearTimeout(toast.timer);toast.timer=setTimeout(()=>t.classList.remove('show'),1900);}
  function playTone(freq=440,dur=.08,type='square',vol=.03){if(!sound)return;try{audio||=new(window.AudioContext||window.webkitAudioContext)();const o=audio.createOscillator(),g=audio.createGain();o.type=type;o.frequency.value=freq;g.gain.value=vol;g.gain.exponentialRampToValueAtTime(.001,audio.currentTime+dur);o.connect(g);g.connect(audio.destination);o.start();o.stop(audio.currentTime+dur);}catch{}}
  const raycaster=new THREE.Raycaster();
  function clearShot(e){const dx=e.x-player.x,dz=e.z-player.z,d=Math.hypot(dx,dz),steps=Math.ceil(d*10);for(let i=1;i<steps;i++){const t=i/steps;if(wall(player.x+dx*t,player.z+dz*t))return false;}return true;}
  function fire(){if(mode!=='playing'||fireCooldown>0)return;fireCooldown=.24;muzzle=.12;muzzleFlash.visible=true;muzzleLight.intensity=9;playTone(510,.07,'square',.025);let target=null,best=.14;
    for(const e of enemies){if(e.dead)continue;let a=Math.atan2(e.x-player.x,-(e.z-player.z))+camera.rotation.y;while(a>Math.PI)a-=Math.PI*2;while(a<-Math.PI)a+=Math.PI*2;const d=Math.hypot(e.x-player.x,e.z-player.z);if(Math.abs(a)<best&&clearShot(e)){best=Math.abs(a);target=e;}}
    if(target){target.hp--;score+=100;target.group.traverse(o=>{if(o.isMesh)o.material.emissiveIntensity=2.5;});setTimeout(()=>target.group?.traverse(o=>{if(o.isMesh&&o.material.emissiveIntensity>1)o.material.emissiveIntensity=.25;}),90);playTone(160,.11,'triangle',.03);if(target.hp<=0){target.dead=true;target.group.visible=false;kills++;score+=150;toast(`${names[target.type]} SCRAPPED +250`);}else toast(`${names[target.type]} HIT!`);updateHud();}else toast('PULSE FIRED · AIM TRUE');}
  function hurt(amount){if(hurtCooldown>0)return;player.hp=Math.max(0,player.hp-amount);hurtCooldown=.55;el('hit-flash').classList.add('on');setTimeout(()=>el('hit-flash').classList.remove('on'),110);playTone(115,.08,'sawtooth',.035);}
  function update(dt){clock+=dt;fireCooldown=Math.max(0,fireCooldown-dt);hurtCooldown=Math.max(0,hurtCooldown-dt);muzzle=Math.max(0,muzzle-dt*3);muzzleFlash.visible=muzzle>0;muzzleLight.intensity=muzzle>0?8:0;
    const speed=(keys.shift?3.5:2.35)*dt,fwd=(keys.w||keys.ArrowUp?1:0)-(keys.s||keys.ArrowDown?1:0),side=(keys.d?1:0)-(keys.a?1:0);
    if(keys.arrowleft||keys.leftKey)player.a-=dt*1.75;if(keys.arrowright||keys.rightKey)player.a+=dt*1.75;
    const dx=(Math.cos(player.a)*fwd+Math.cos(player.a+Math.PI/2)*side)*speed,dz=(Math.sin(player.a)*fwd+Math.sin(player.a+Math.PI/2)*side)*speed;
    if(!wall(player.x+dx+.18*Math.sign(dx),player.z))player.x+=dx;if(!wall(player.x,player.z+dz+.18*Math.sign(dz)))player.z+=dz;
    camera.position.set(player.x,1.62+Math.sin(clock*8)*(fwd||side?.025:0),player.z);camera.rotation.set(-touchPitch,-player.a-Math.PI/2,0,'YXZ');
    enemies.forEach(e=>{if(e.dead)return;e.attack-=dt;const dx=player.x-e.x,dz=player.z-e.z,d=Math.hypot(dx,dz);if(d>1.25){const nx=e.x+dx/d*e.speed*dt,nz=e.z+dz/d*e.speed*dt;if(!wall(nx,e.z))e.x=nx;if(!wall(e.x,nz))e.z=nz;}else if(e.attack<=0){e.attack=1.05+Math.random()*.6;hurt(7+Math.random()*5);}
      e.group.position.set(e.x,Math.sin(clock*4+e.phase)*.035,e.z);e.group.rotation.y=Math.atan2(player.x-e.x,-(player.z-e.z));const d2=Math.hypot(player.x-e.x,player.z-e.z);const anim=e.group.userData;anim.torso.rotation.z=Math.sin(clock*3+e.phase)*.035;anim.arms[0].rotation.x=Math.sin(clock*4+e.phase)*.12;anim.arms[1].rotation.x=-Math.sin(clock*4+e.phase)*.12;anim.legs[0].rotation.x=Math.sin(clock*7+e.phase)*(d2>1.3?.3:.04);anim.legs[1].rotation.x=-Math.sin(clock*7+e.phase)*(d2>1.3?.3:.04);
    });
    weapon.position.y=-.34+Math.sin(clock*8)*(fwd||side?.012:0);weapon.rotation.z=-.04+(side*.025);
    if(keys.fire)fire();if(player.hp<=0){setMode('over');playTone(90,.4,'sawtooth',.045);}
    updateHud();if(enemies.every(e=>e.dead)){if(mission===0){demoDone=true;el('demo-score').textContent=String(score).padStart(4,'0');setMode('demoClear');playTone(740,.2,'triangle');}else if(mission<6){mission++;startCampaign(mission);}else{el('objective-text').textContent='CITY SAVED · YOU DID IT!';toast('CITY SAVED! THANKS FOR PLAYING');setTimeout(()=>{if(mode==='playing')setMode('title');},5500);}}
  }
  let touchX=null,touchY=null,touchPitch=0;
  function resize(){const w=canvas.clientWidth||innerWidth,h=canvas.clientHeight||innerHeight;renderer.setSize(Math.max(320,Math.floor(w*.72)),Math.max(180,Math.floor(h*.72)),false);camera.aspect=w/h;camera.updateProjectionMatrix();}
  function frame(now){const dt=Math.min(.05,(now-last)/1000);last=now;if(mode==='playing')update(dt);else if(mode==='title'){camera.position.set(10,2.35,12);camera.lookAt(9.8,1.08,6.5);titleBot.userData.torso.rotation.z=Math.sin(now*.0017)*.025;titleSecond.userData.torso.rotation.z=-Math.sin(now*.0017)*.035;weapon.visible=false;}else if(mode==='playing')weapon.visible=true;renderer.render(scene,camera);requestAnimationFrame(frame);}
  resize();window.addEventListener('resize',resize);requestAnimationFrame(frame);
  document.addEventListener('keydown',e=>{if(['ArrowUp','ArrowDown','ArrowLeft','ArrowRight',' '].includes(e.key))e.preventDefault();keys[e.key===' '?'fire':e.key.toLowerCase()]=true;if(e.key==='Escape'){if(mode==='playing')setMode('paused');else if(mode==='paused')setMode('playing');}});
  document.addEventListener('keyup',e=>keys[e.key===' '?'fire':e.key.toLowerCase()]=false);
  document.addEventListener('mousemove',e=>{if(mode==='playing'&&document.pointerLockElement===canvas){player.a+=e.movementX*.0028;touchPitch=THREE.MathUtils.clamp(touchPitch+e.movementY*.0018,-.42,.42);}});
  canvas.addEventListener('click',()=>{if(mode==='playing'){canvas.requestPointerLock?.();fire();}});
  canvas.addEventListener('pointerdown',e=>{if(e.pointerType==='touch'&&mode==='playing'){touchX=e.clientX;touchY=e.clientY;canvas.setPointerCapture(e.pointerId);}});
  canvas.addEventListener('pointermove',e=>{if(e.pointerType==='touch'&&touchX!==null&&mode==='playing'){player.a+=(e.clientX-touchX)*.009;touchPitch=THREE.MathUtils.clamp(touchPitch+(e.clientY-touchY)*.004,-.42,.42);touchX=e.clientX;touchY=e.clientY;}});
  canvas.addEventListener('pointerup',()=>{touchX=touchY=null;});
  el('start-demo').onclick=()=>startCampaign(0);el('pause-btn').onclick=()=>{if(mode==='playing')setMode('paused');};el('resume-btn').onclick=()=>setMode('playing');el('quit-btn').onclick=()=>setMode('title');
  el('to-unlock').onclick=()=>beginAds(0);el('replay-demo').onclick=()=>startCampaign(0);el('retry-btn').onclick=()=>startCampaign(mission);el('over-title').onclick=()=>setMode('title');
  el('sound-toggle').onclick=()=>{sound=!sound;el('sound-toggle').textContent=sound?'♪':'♫';el('sound-toggle').style.color=sound?'':'#888';};
  const adCount=3;
  function beginAds(index){showAd(index);}
  function showAd(index){setMode('ad');let remaining=adCount;const started=performance.now(),ad=adSpots[index];el('ad-count').textContent=`0${index+1}`;el('ad-brand').textContent=ad.brand;el('ad-headline').innerHTML=ad.headline;el('ad-tagline').textContent=ad.tag;el('ad-icon').textContent=ad.icon;el('ad-art').style.background=ad.bg;el('ad-time').textContent='0:03';el('ad-progress').style.width='0%';const btn=el('ad-continue');btn.disabled=true;btn.textContent='PLEASE WAIT';btn.onclick=null;
    const tick=()=>{if(mode!=='ad')return;const p=Math.min(1,(performance.now()-started)/(adCount*1000));remaining=Math.max(0,Math.ceil(adCount-p*adCount));el('ad-time').textContent=`0:0${remaining}`;el('ad-progress').style.width=`${p*100}%`;if(p>=1){btn.disabled=false;btn.innerHTML=index<2?'CONTINUE <b>→</b>':'UNLOCK FULL GAME <b>→</b>';btn.onclick=()=>{if(index<2)showAd(index+1);else{fullUnlocked=true;setMode('unlocked');}};}else requestAnimationFrame(tick);};requestAnimationFrame(tick);
  }
  el('start-full').onclick=()=>startCampaign(1);
  document.querySelectorAll('.dpad button').forEach(b=>{const direction=b.dataset.move;const press=e=>{e.preventDefault();if(direction==='forward')keys.w=true;if(direction==='back')keys.s=true;if(direction==='left')keys.a=true;if(direction==='right')keys.d=true;};const release=()=>{if(direction==='forward')keys.w=false;if(direction==='back')keys.s=false;if(direction==='left')keys.a=false;if(direction==='right')keys.d=false;};b.addEventListener('pointerdown',press);b.addEventListener('pointerup',release);b.addEventListener('pointerleave',release);});
  const fireButton=el('mobile-fire');fireButton.addEventListener('pointerdown',e=>{e.preventDefault();keys.fire=true;fire();});fireButton.addEventListener('pointerup',()=>keys.fire=false);fireButton.addEventListener('pointerleave',()=>keys.fire=false);
  window.addEventListener('blur',()=>{if(mode==='playing')setMode('paused');});
})();
