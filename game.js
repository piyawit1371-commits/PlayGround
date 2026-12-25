import * as THREE from 'three';

(() => {
  const canvas = document.getElementById('screen');
  const el = id => document.getElementById(id);
  const panels = ['title-screen', 'pause-screen', 'demo-clear', 'ad-screen', 'full-unlocked', 'game-over'];
  const map = [
    '##############','##############','#............#','#..#.........#','#..#.........#','#............#','#......#.....#','#......#.....#','#............#','#.........#..#','#.........#..#','#............#','#............#','##############'
  ];
  const names = ['ROSE WALTZ','SUGARPLUM WITCH','MOSS PETAL','MOON GUARDIAN','STARLET','VELVET COUNTESS','THE MOON QUEEN'];
  const missions = [
    {name:'THE ROSE GARDEN',sub:'DEMO · MOONLIT COURT',objective:'CLEAR THE GARDEN'},
    {name:'NIGHT MARKET',sub:'SHIFT 02 · NEON ROW',objective:'SECURE THE MARKET'},
    {name:'THE PORCELAIN WALK',sub:'ACT III · GLASS GARDENS',objective:'BREAK THE CURSE'},
    {name:'THE FUNHOUSE',sub:'SHIFT 04 · PIXEL PIER',objective:'CLEAR THE ARCADE'},
    {name:'OLD TOWN DEPOT',sub:'SHIFT 05 · TRANSIT LOOP',objective:'RECLAIM THE DEPOT'},
    {name:'THE SILVER PALACE',sub:'ACT VI · CLOUD NINE',objective:'REACH THE ROOFTOP'},
    {name:'GRAND CENTRAL',sub:'FINAL SHIFT · CITY CORE',objective:'STOP THE HEAD CHEF'}
  ];
  const adSpots = [
    {brand:'PIXEL CUP CO.',headline:'A HOT CUP<br>FOR A COLD CITY.',tag:'Fuel your next shift, one pixel at a time.',icon:'☕',bg:'#fdc866'},
    {brand:'BOLT & BOBBIN',headline:'PATCH IT.<br>POWER ON.',tag:'Little repairs. Big main-character energy.',icon:'⚙',bg:'#a5dec1'},
    {brand:'MOONBEAM MOTEL',headline:'REST EASY.<br>REBOOT HAPPY.',tag:'The softest sheets in the whole solar system.',icon:'▰',bg:'#b6b1e6'}
  ];
  const palettes = [
    {skin:'#fff0e8',hair:'#33243f',dress:'#b64c78',light:'#f8c5d5',eye:'#5742a2',accent:'#f3c86b'},
    {skin:'#ffe8d7',hair:'#7d3b52',dress:'#8064bf',light:'#d6c6ff',eye:'#4a659b',accent:'#f5d276'},
    {skin:'#f9eddb',hair:'#365c4d',dress:'#6f9c77',light:'#c3e2ac',eye:'#587a88',accent:'#f1cf79'},
    {skin:'#f5e8e8',hair:'#303953',dress:'#526a9d',light:'#b8d5ef',eye:'#6e9cff',accent:'#f5d17b'},
    {skin:'#fff0e4',hair:'#914c77',dress:'#d16ea6',light:'#ffd0e8',eye:'#5787ba',accent:'#ffe17a'},
    {skin:'#f2dfd4',hair:'#472b42',dress:'#733c62',light:'#d8a8ca',eye:'#8d629e',accent:'#e9bf73'},
    {skin:'#fff0dc',hair:'#6b314c',dress:'#843957',light:'#f0b5c5',eye:'#9066d5',accent:'#ffe08c'}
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
  // Seven original porcelain fantasy dolls, each with a bespoke silhouette, layered couture and articulated joints.
  function makeDoll(type,scale=1){
    const p=palettes[type]||palettes[0],group=new THREE.Group();
    const skin=mat(p.skin,.27,.03),hair=mat(p.hair,.3,.04),dress=mat(p.dress,.39,.08),light=mat(p.light,.34,.06),gold=mat(p.accent,.27,.65),iris=mat(p.eye,.22,.08,p.eye,.22),white=mat('#fffaf4',.16,.02),ink=mat('#342637',.35,.02),blush=mat('#f18c9a',.42,.02,'#df647d',.13);
    const cloth=mat('#fff6f1',.48,.02),gem=mat(p.accent,.19,.3,p.accent,.8);
    const torso=new THREE.Group();torso.position.y=1.18;group.add(torso);
    // Bell-shaped layered gown, gold piping, fitted bodice and a tiny luminous heart-gem.
    const skirt=new THREE.Group();group.add(skirt);
    box(skirt,new THREE.CylinderGeometry(.17,.48,.78,14),dress,[0,.76,0],[1,1,1]);
    box(skirt,new THREE.CylinderGeometry(.23,.41,.13,14),light,[0,.43,0],[1,1,1]);
    box(skirt,new THREE.CylinderGeometry(.2,.34,.12,14),dress,[0,.51,0],[1,1,1]);
    const hem=box(skirt,new THREE.TorusGeometry(.45,.018,5,20),gold,[0,.385,0],[1,1,1]);hem.rotation.x=Math.PI/2;
    box(torso,sphere,dress,[0,0,0],[.61,.72,.43]);
    box(torso,new THREE.CylinderGeometry(.105,.12,.22,10),skin,[0,.39,0],[1,1,1]);
    box(torso,sphere,light,[0,-.04,-.218],[.24,.31,.045]);
    box(torso,new THREE.OctahedronGeometry(.095,0),gem,[0,-.06,-.275],[1,1,1]);
    // Delicate articulated arms with puff sleeves, jointed forearms, lace cuffs and porcelain hands.
    const arms=[];
    for(const side of [-1,1]){
      const arm=new THREE.Group();arm.position.set(side*.31,.22,0);torso.add(arm);arms.push(arm);
      box(arm,sphere,light,[side*.035,-.015,0],[.26,.25,.25]);
      box(arm,cylinder,skin,[side*.045,-.25,0],[.105,.34,.105]);
      box(arm,sphere,skin,[side*.05,-.43,-.015],[.12,.12,.12]);
      const cuff=box(arm,new THREE.TorusGeometry(.073,.018,5,12),gold,[side*.05,-.36,0],[1,1,1]);cuff.rotation.x=Math.PI/2;
      for(let f=0;f<3;f++)box(arm,cylinder,skin,[side*.05+(f-1)*.025,-.485,-.02],[.018,.07,.018],[0,0,(f-1)*.18]);
    }
    const legs=[];
    for(const side of [-1,1]){
      const leg=new THREE.Group();leg.position.set(side*.17,.49,0);group.add(leg);legs.push(leg);
      box(leg,cylinder,skin,[0,-.18,0],[.105,.36,.105]);
      box(leg,sphere,dress,[0,-.08,0],[.16,.17,.15]);
      box(leg,sphere,gold,[side*.015,-.39,-.07],[.2,.11,.29]);
      box(leg,sphere,light,[side*.015,-.385,-.18],[.12,.035,.035]);
    }
    // Soft porcelain face, huge luminous glass eyes, painted lashes, rosy cheeks and a curved smile.
    const head=new THREE.Group();head.position.set(0,1.85,0);group.add(head);
    box(head,sphere,skin,[0,0,0],[.75,.87,.64]);
    for(const side of [-1,1]){
      box(head,sphere,blush,[side*.225,-.16,-.257],[.16,.095,.025]);
      box(head,sphere,white,[side*.155,.015,-.292],[.19,.24,.085]);
      box(head,sphere,iris,[side*.155,.005,-.363],[.112,.16,.04]);
      box(head,sphere,ink,[side*.155,.005,-.392],[.058,.105,.025]);
      box(head,sphere,white,[side*.124,.065,-.411],[.037,.045,.018]);
      box(head,cylinder,ink,[side*.155,.139,-.306],[.012,.12,.012],[0,0,side*.2]);
      for(let lash=0;lash<3;lash++)box(head,cylinder,ink,[side*(.10+lash*.045),.13,-.32],[.009,.055,.009],[0,0,side*(.5+lash*.12)]);
      box(head,cylinder,hair,[side*.16,.205,-.27],[.025,.11,.025],[0,0,-side*.12]);
    }
    const smileCurve=new THREE.CatmullRomCurve3([new THREE.Vector3(-.085,-.235,-.294),new THREE.Vector3(0,-.276,-.327),new THREE.Vector3(.085,-.235,-.294)]);
    box(head,new THREE.TubeGeometry(smileCurve,8,.012,5,false),ink,[0,0,0],[1,1,1]);
    // Sculpted cap, cascading side curls and glossy locks frame the face.
    box(head,sphere,hair,[0,.315,.025],[.77,.53,.69]);
    box(head,sphere,hair,[0,.12,.24],[.7,.72,.38]);
    for(const side of [-1,1]){
      box(head,sphere,hair,[side*.335,.03,-.05],[.21,.48,.31]);
      box(head,sphere,light,[side*.39,-.15,-.055],[.095,.27,.13]);
      box(head,sphere,hair,[side*.38,-.37,.045],[.14,.18,.16]);
    }
    // Bows, floral tiaras, witch hat, fae wings and queen's moon crown give every doll a unique read.
    if(type===1){box(head,new THREE.ConeGeometry(.42,.72,9),hair,[0,.72,.02],[1,1,1]);box(head,new THREE.TorusGeometry(.36,.035,6,16),gold,[0,.44,0],[1,1,1]);}
    else if(type===3||type===6){
      for(let i=0;i<5;i++){const x=(i-2)*.14;box(head,new THREE.ConeGeometry(.085,.29+(i===2?.14:0),7),gold,[x,.57-Math.abs(i)*.035,-.015],[1,1,1],[0,0,-x*.75]);}
      box(head,new THREE.TorusGeometry(.31,.025,5,20,Math.PI),gem,[0,.52,-.02],[1,1,1],[0,0,Math.PI]);
    }else{
      box(head,sphere,light,[0,.39,-.01],[.35,.16,.12]);
      for(let petal=0;petal<5;petal++){const a=petal*Math.PI*2/5;box(head,sphere,petal%2?gold:light,[Math.cos(a)*.1,.42+Math.sin(a)*.075,-.12],[.15,.12,.08],[0,0,-a]);}
      box(head,sphere,gem,[0,.42,-.19],[.075,.075,.05]);
    }
    const wings=[];
    if(type===2||type===6){for(const side of [-1,1]){const wing=new THREE.Group();wing.position.set(side*.22,1.27,.16);group.add(wing);wings.push(wing);box(wing,sphere,light,[side*.24,.08,0],[.38,.22,.07],[0,0,side*.5]);box(wing,sphere,gem,[side*.38,.1,.015],[.22,.12,.055],[0,0,side*.72]);}}
    group.userData={torso,arms,legs,head,wings};group.scale.setScalar(scale);return group;
  }
  const titleBot=makeDoll(6,1.34);titleBot.position.set(9.2,0,6.1);titleBot.rotation.y=.16;scene.add(titleBot);
  const titleSecond=makeDoll(2,.76);titleSecond.position.set(10.9,0,7.45);titleSecond.rotation.y=-.34;scene.add(titleSecond);
  const titleStage=new THREE.Group();titleStage.position.set(9.85,.035,6.75);scene.add(titleStage);
  const stageDisc=box(titleStage,new THREE.CylinderGeometry(1.34,1.5,.18,12),material('moonstage','#382e52',.32,.42,'#7148a4',.42),[0,0,0],[1,1,1]);
  box(titleStage,new THREE.TorusGeometry(1.22,.035,6,32),material('stagegold','#f2c579',.26,.7,'#e5a84c',.35),[0,.1,0],[1,1,1],[Math.PI/2,0,0]);
  for(let i=0;i<8;i++){const a=i*Math.PI/4;box(titleStage,new THREE.OctahedronGeometry(.075,0),material(`stargem-${i}`,'#ffe3a0',.2,.2,'#ffd56e',1),[Math.cos(a)*1.12,.14,Math.sin(a)*1.12],[1,1,1]);}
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
  function makeEnemy(type,x,z,scale=1){const group=makeDoll(type,scale);group.position.set(x,0,z);scene.add(group);return {x,z,type,hp:type===6?9:type===1?2:1,max:type===6?9:type===1?2:1,speed:type===2?.52:type===6?.32:.29+Math.random()*.08,attack:1+Math.random(),dead:false,phase:Math.random()*6,group};}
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
