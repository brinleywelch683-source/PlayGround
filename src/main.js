import * as THREE from 'three';
import './style.css';

const $ = (id) => document.getElementById(id);
const tracks = [
  {id:'cinder',name:'Cinder Pass',terrain:'GRAVEL',length:'4.8 KM',level:'★ ★ ☆',color:0x8f8066,ground:0x59634b,sky:0xb9a887,accent:'#c7ad82',pts:[[0,0,0],[0,0,-36],[18,0,-67],[48,0,-82],[70,0,-106],[62,0,-137],[34,0,-150],[8,0,-177],[18,0,-207],[48,0,-226],[44,0,-259],[12,0,-281],[-12,0,-309],[-2,0,-340],[23,0,-363],[8,0,-394],[-20,0,-413],[-34,0,-442],[-13,0,-470],[0,0,-500]]},
  {id:'snow',name:'Whiteout Ridge',terrain:'SNOW',length:'6.2 KM',level:'★ ★ ★',color:0x9ca6a8,ground:0xd0d9d6,sky:0x9ab3c0,accent:'#d5e6e8',pts:[[0,0,0],[0,0,-35],[-22,0,-58],[-49,0,-83],[-59,0,-115],[-42,0,-142],[-12,0,-157],[4,0,-186],[25,0,-212],[12,0,-242],[-16,0,-260],[-35,0,-291],[-17,0,-320],[14,0,-337],[42,0,-364],[31,0,-398],[5,0,-419],[-12,0,-449],[7,0,-476],[0,0,-510]]},
  {id:'forest',name:'Blackpine Run',terrain:'FOREST',length:'5.4 KM',level:'★ ★ ☆',color:0x77684e,ground:0x263f34,sky:0x849588,accent:'#b7a07a',pts:[[0,0,0],[0,0,-39],[22,0,-66],[42,0,-92],[20,0,-117],[-9,0,-133],[-23,0,-160],[-7,0,-187],[24,0,-204],[48,0,-232],[32,0,-260],[4,0,-276],[-14,0,-305],[7,0,-331],[36,0,-356],[31,0,-386],[1,0,-407],[-20,0,-433],[-7,0,-462],[0,0,-495]]}
];
const cars = [
  {id:'apex',name:'Apex R5',type:'RALLY SPEC',desc:'Balanced · All-rounder',color:0xd7ef3b,turn:1,grip:1,accel:1,top:48},
  {id:'vulcan',name:'Vulcan S',type:'LIGHTWEIGHT',desc:'Agile · Loose rear',color:0xff7047,turn:1.28,grip:.79,accel:1.1,top:45},
  {id:'monarch',name:'Monarch X',type:'HEAVY AWD',desc:'Stable · Big power',color:0x62b5d0,turn:.83,grip:1.18,accel:1.18,top:53}
];
let selectedCar=0,selectedTrack=0, activeTrack=tracks[0],activeCar=cars[0];
const carOptions=$('carOptions'),stageOptions=$('stageOptions');
const fmt=(v)=>{const m=Math.floor(v/60),s=v%60;return `${String(m).padStart(2,'0')}:${s.toFixed(2).padStart(5,'0')}`};
const recordKey=(t)=>`rallyline-best-${t}`;
const getBest=(t)=>{const n=Number(localStorage.getItem(recordKey(t)));return n>0?n:null};
function svgCar(color){return `<svg viewBox="0 0 120 50" aria-hidden="true"><path d="M14 32 20 24 34 21 43 10 75 10 88 22 102 25 109 32 106 39 14 39Z" fill="${color}"/><path d="M45 13h27l10 9H39Z" fill="#1c2927"/><path d="M20 28h79" stroke="#fff" stroke-opacity=".25"/><path d="M14 33h9m77 0h9" stroke="#fff6" stroke-width="3"/><circle cx="34" cy="38" r="8" fill="#101514"/><circle cx="34" cy="38" r="3" fill="#939a90"/><circle cx="89" cy="38" r="8" fill="#101514"/><circle cx="89" cy="38" r="3" fill="#939a90"/><path d="M44 9h33" stroke="${color}" stroke-width="3"/></svg>`}
function renderSelectors(){
  carOptions.innerHTML=cars.map((c,i)=>`<button class="car-card ${i===selectedCar?'selected':''}" data-car="${i}" aria-label="Select ${c.name}"><div class="car-shape">${svgCar('#'+c.color.toString(16).padStart(6,'0'))}</div><div class="car-title">${c.name}<span class="car-class">${c.type}</span></div><div class="car-desc">${c.desc}</div><div class="car-stats">${[c.top/5.3,c.accel*4.4,c.turn*3.8].map((v,j)=>Array.from({length:5},(_,k)=>`<i class="stat-bar ${k<Math.round(v)?'on':''}"></i>`).join('')).join('')}</div></button>`).join('');
  stageOptions.innerHTML=tracks.map((t,i)=>`<button class="stage-card ${i===selectedTrack?'selected':''}" data-stage="${t.id}" aria-label="Select ${t.name}"><div class="stage-art"><i class="mountain one"></i><i class="mountain two"></i></div><div class="stage-info"><div class="stage-name">${t.name}</div><div class="stage-details"><span>${t.terrain} · ${t.length}</span><span>${t.level}</span></div></div></button>`).join('');
  $('garageBest').textContent=getBest(tracks[selectedTrack].id)?fmt(getBest(tracks[selectedTrack].id)):'— — : — — . — —';
}
renderSelectors();

const scene=new THREE.Scene();
const camera=new THREE.PerspectiveCamera(56,innerWidth/innerHeight,.1,1300);
const renderer=new THREE.WebGLRenderer({canvas:$('game'),antialias:true,alpha:false,powerPreference:'high-performance'});
renderer.setPixelRatio(Math.min(devicePixelRatio,1.65));renderer.setSize(innerWidth,innerHeight);renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFSoftShadowMap;renderer.outputColorSpace=THREE.SRGBColorSpace;renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=1.12;
scene.background=new THREE.Color(activeTrack.sky);scene.fog=new THREE.Fog(activeTrack.sky,120,560);
scene.add(new THREE.HemisphereLight(0xe4ebdf,0x505549,2));
const sun=new THREE.DirectionalLight(0xffe7c1,3.5);sun.position.set(-90,150,80);sun.castShadow=true;sun.shadow.mapSize.set(1024,1024);sun.shadow.camera.left=-100;sun.shadow.camera.right=100;sun.shadow.camera.top=100;sun.shadow.camera.bottom=-100;scene.add(sun);
const fill=new THREE.DirectionalLight(0xc0d8ea,1.1);fill.position.set(60,60,-100);scene.add(fill);
const world=new THREE.Group();scene.add(world);
const carRoot=new THREE.Group();scene.add(carRoot);
const carParts=new THREE.Group();carRoot.add(carParts);
let curve,samples=[],roadWidth=9,clock=new THREE.Clock();
let mode='garage',elapsed=0, speed=0, progress=0, checkpoint=0, startAt=0, countdownTimer=0, paused=false;
let yaw=0, vx=0,vz=0, maxProgress=0, lastSplit=0, recordSplits=[];
const keys={};
const mat=(color,roughness=.85)=>new THREE.MeshStandardMaterial({color,roughness});
const groundMat=mat(activeTrack.ground), roadMat=mat(activeTrack.color), shoulderMat=mat(activeTrack.id==='snow'?0xc1c8c2:0x736d5e), edgeMat=mat(activeTrack.id==='snow'?0xeef1e9:0xc5b991);
function clearGroup(group){while(group.children.length){const child=group.children.pop();child.traverse?.(o=>{if(o.geometry)o.geometry.dispose();if(o.material&&!Array.isArray(o.material))o.material.dispose();});}}
function makeTrackGeometry(curve,width,offset=0,count=600){const verts=[],uv=[],idx=[];for(let i=0;i<=count;i++){const t=i/count,p=curve.getPointAt(t),tan=curve.getTangentAt(t);const side=new THREE.Vector3(-tan.z,0,tan.x).normalize();for(const s of [-1,1]){verts.push(p.x+side.x*(s*width/2+offset),.04,p.z+side.z*(s*width/2+offset));uv.push(0,t*width);}}for(let i=0;i<count;i++){const a=i*2,b=a+1,c=a+2,d=a+3;idx.push(a,b,c,b,d,c);}const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(verts,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));g.setIndex(idx);g.computeVertexNormals();return g;}
function seededRandom(seed){let s=seed>>>0;return()=>{s=(s*1664525+1013904223)>>>0;return s/4294967296;};}
function addScenery(track){const rand=seededRandom(track.id.length*1703+34);const isSnow=track.id==='snow',isForest=track.id==='forest';const trunkMat=mat(isSnow?0x65594e:isForest?0x342e25:0x4b3d2e),leafMat=mat(isSnow?0xd5e3e4:isForest?0x173c32:0x586243),leaf2=mat(isSnow?0xeaf0eb:isForest?0x27523e:0x7b754d),rockMat=mat(isSnow?0xc8d5d7:0x736e60);
  const coneGeo=new THREE.ConeGeometry(1,1,6),trunkGeo=new THREE.CylinderGeometry(.12,.2,1,5),rockGeo=new THREE.DodecahedronGeometry(1,0);
  for(let i=0;i<250;i++){const t=rand(),p=curve.getPointAt(t),tan=curve.getTangentAt(t),side=new THREE.Vector3(-tan.z,0,tan.x).normalize();const d=(roadWidth/2+6)+rand()*34,sign=rand()<.5?-1:1;const x=p.x+side.x*d*sign,z=p.z+side.z*d*sign;const scale=2+rand()*4;
    if(isForest||rand()>.38){const h=scale*(isForest?1.4:1.1);const trunk=new THREE.Mesh(trunkGeo,trunkMat);trunk.position.set(x,h*.28,z);trunk.scale.set(scale*.075,h*.55,scale*.075);trunk.castShadow=true;world.add(trunk);for(let k=0;k<2;k++){const crown=new THREE.Mesh(coneGeo,k?leafMat:leaf2);crown.position.set(x,h*(.52+k*.23),z);crown.scale.set(scale*(.52-k*.1),h*.52,scale*(.52-k*.1));crown.castShadow=true;world.add(crown);}}
    else {const rock=new THREE.Mesh(rockGeo,rockMat);rock.position.set(x,.7,z);rock.scale.set(scale*.65,scale*.42,scale*.6);rock.rotation.set(rand(),rand()*3,rand());world.add(rock);}
  }
  // Low angular ridges establish a readable horizon.
  for(let i=0;i<22;i++){const theta=i/22*Math.PI*2,r=260+rand()*130,h=25+rand()*55;const ridge=new THREE.Mesh(new THREE.ConeGeometry(22+rand()*22,h,5),mat(isSnow?0x82999b:isForest?0x334b40:0x777c65));ridge.position.set(Math.cos(theta)*r,h/2-5,Math.sin(theta)*r-220);ridge.rotation.y=rand()*3;world.add(ridge);}
}
function buildWorld(track){activeTrack=track;clearGroup(world);scene.background.setHex(track.sky);scene.fog.color.setHex(track.sky);scene.fog.near=120;scene.fog.far=560;
  curve=new THREE.CatmullRomCurve3(track.pts.map(p=>new THREE.Vector3(...p)),false,'centripetal');curve.arcLengthDivisions=1200;samples=Array.from({length:601},(_,i)=>curve.getPointAt(i/600));
  const ground=new THREE.Mesh(new THREE.PlaneGeometry(1100,1100),mat(track.ground));ground.rotation.x=-Math.PI/2;ground.position.set(0,-.2,-240);ground.receiveShadow=true;world.add(ground);
  const shoulder=new THREE.Mesh(makeTrackGeometry(curve,roadWidth+3),shoulderMat);shoulder.receiveShadow=true;world.add(shoulder);
  const road=new THREE.Mesh(makeTrackGeometry(curve,roadWidth,0),roadMat);road.receiveShadow=true;world.add(road);
  const verge=new THREE.Mesh(makeTrackGeometry(curve,roadWidth+0.4,0),edgeMat);verge.position.y=.045;verge.material= new THREE.MeshStandardMaterial({color:track.id==='snow'?0xe8eee9:0xb7a982,roughness:1,side:THREE.DoubleSide});world.add(verge);
  // Red/white route markers on the outside of the bends.
  const markerMat=mat(0xf0e8d2),redMat=mat(0xd9573c);for(let t=.025;t<.99;t+=.045){const p=curve.getPointAt(t),tan=curve.getTangentAt(t),side=new THREE.Vector3(-tan.z,0,tan.x).normalize();for(const s of [-1,1]){const m=new THREE.Mesh(new THREE.BoxGeometry(.28,.78,.28),Math.floor(t*100)%2?redMat:markerMat);m.position.set(p.x+side.x*(roadWidth/2+1.5)*s,.4,p.z+side.z*(roadWidth/2+1.5)*s);m.castShadow=true;world.add(m);}}
  addScenery(track);groundMat.color.setHex(track.ground);roadMat.color.setHex(track.color);
  const p=curve.getPointAt(.018),tan=curve.getTangentAt(.018);yaw=Math.atan2(tan.x,-tan.z);carRoot.position.set(p.x,.05,p.z);vx=0;vz=0;
  buildStartFinish();
}
function buildStartFinish(){const p=curve.getPointAt(.018),tan=curve.getTangentAt(.018),side=new THREE.Vector3(-tan.z,0,tan.x).normalize();for(let i=-4;i<4;i++){const tile=new THREE.Mesh(new THREE.BoxGeometry(1.13,.055,1.2),mat((i+4)%2?0x171b19:0xf2f1e6));tile.position.set(p.x+side.x*i*1.13,.09,p.z+side.z*i*1.13);tile.rotation.y=yaw;world.add(tile);}const gate=new THREE.Mesh(new THREE.BoxGeometry(roadWidth,.12,.22),mat(0xd4f352));gate.position.set(p.x,3,p.z);gate.rotation.z=0;world.add(gate);}
function buildCar(car){clearGroup(carParts);const bodyMat=new THREE.MeshStandardMaterial({color:car.color,metalness:.3,roughness:.34});const dark=mat(0x19211f,.5),glass=new THREE.MeshStandardMaterial({color:0x263b3c,metalness:.25,roughness:.2}),tire=mat(0x101312,.95),rim=mat(0xa7b1a6,.35),lamp=new THREE.MeshStandardMaterial({color:0xf9f1ce,emissive:0xffd770,emissiveIntensity:.8});
 const body=new THREE.Mesh(new THREE.BoxGeometry(2.05,.62,4.12),bodyMat);body.position.y=.78;body.castShadow=true;carParts.add(body);
 const hood=new THREE.Mesh(new THREE.BoxGeometry(1.94,.25,1.25),bodyMat);hood.position.set(0,1.02,-1.18);hood.castShadow=true;carParts.add(hood);
 const cabin=new THREE.Mesh(new THREE.BoxGeometry(1.55,.67,1.75),glass);cabin.position.set(0,1.32,.05);cabin.castShadow=true;carParts.add(cabin);
 const roof=new THREE.Mesh(new THREE.BoxGeometry(1.48,.12,1.15),bodyMat);roof.position.set(0,1.69,.05);carParts.add(roof);
 const bumper=new THREE.Mesh(new THREE.BoxGeometry(2.1,.24,.23),dark);bumper.position.set(0,.56,-2.08);carParts.add(bumper);
 const spoiler=new THREE.Mesh(new THREE.BoxGeometry(2.15,.11,.3),bodyMat);spoiler.position.set(0,1.32,1.92);carParts.add(spoiler);
 for(const x of [-.72,.72]){const head=new THREE.Mesh(new THREE.BoxGeometry(.42,.17,.08),lamp);head.position.set(x,.94,-2.09);carParts.add(head);}
 const wheelGeo=new THREE.CylinderGeometry(.43,.43,.3,12);for(const x of [-1.05,1.05])for(const z of [-1.35,1.35]){const wh=new THREE.Mesh(wheelGeo,tire);wh.rotation.z=Math.PI/2;wh.position.set(x,.48,z);wh.castShadow=true;carParts.add(wh);const hub=new THREE.Mesh(new THREE.CylinderGeometry(.19,.19,.31,10),rim);hub.rotation.z=Math.PI/2;hub.position.copy(wh.position);carParts.add(hub);}
 const stripe=new THREE.Mesh(new THREE.BoxGeometry(.24,.015,2.8),dark);stripe.position.set(0,1.1,.25);carParts.add(stripe);
 const shadow=new THREE.Mesh(new THREE.CircleGeometry(2.1,20),new THREE.MeshBasicMaterial({color:0x000000,transparent:true,opacity:.21}));shadow.rotation.x=-Math.PI/2;shadow.position.y=.02;carParts.add(shadow);
}
buildWorld(activeTrack);buildCar(activeCar);
function updateCamera(dt,garage=false){const forward=new THREE.Vector3(Math.sin(yaw),0,-Math.cos(yaw));if(garage){const desired=carRoot.position.clone().add(new THREE.Vector3(4.2,8,17));camera.position.lerp(desired,1-Math.exp(-dt*2.5));camera.lookAt(carRoot.position.x+4.2,1.4,carRoot.position.z-4);return;}const desired=carRoot.position.clone().addScaledVector(forward,-10).add(new THREE.Vector3(0,5.4,0));camera.position.lerp(desired,1-Math.exp(-dt*4.5));const look=carRoot.position.clone().addScaledVector(forward,8).add(new THREE.Vector3(0,1.3,0));camera.lookAt(look);}
updateCamera(1,true);
function nearestTrack(){let best=Infinity,bestI=0;for(let i=0;i<samples.length;i++){const dx=samples[i].x-carRoot.position.x,dz=samples[i].z-carRoot.position.z,d=dx*dx+dz*dz;if(d<best){best=d;bestI=i;}}return {distance:Math.sqrt(best),t:bestI/(samples.length-1)};}
function startRace(){activeCar=cars[selectedCar];activeTrack=tracks[selectedTrack];buildWorld(activeTrack);buildCar(activeCar);mode='countdown';elapsed=0;progress=0;maxProgress=0;checkpoint=0;lastSplit=0;recordSplits=[];countdownTimer=3.5;paused=false;$('garageScreen').classList.add('hidden');$('resultScreen').classList.add('hidden');$('pauseScreen').classList.add('hidden');$('raceHud').classList.remove('hidden');$('countdown').classList.remove('hidden');$('raceStageName').textContent=activeTrack.name;$('raceStageTag').textContent=`STAGE 0${selectedTrack+1} / ${activeTrack.terrain}`;$('surfaceName').textContent=activeTrack.terrain;$('surfaceDot').style.background=activeTrack.accent;$('checkpointText').textContent='START';$('checkpointFill').style.width='0%';$('distanceText').textContent='0.0 KM';$('split').textContent='GET READY';$('timer').textContent='00:00.00';$('speed').textContent='000';updateCamera(1);}
function setPaused(value){if(mode==='race'||mode==='paused'){paused=value;mode=value?'paused':'race';$('pauseScreen').classList.toggle('hidden',!value);}}
function finishRace(){mode='result';$('raceHud').classList.add('hidden');$('countdown').classList.add('hidden');$('resultScreen').classList.remove('hidden');const old=getBest(activeTrack.id),isBest=!old||elapsed<old;if(isBest)localStorage.setItem(recordKey(activeTrack.id),elapsed.toFixed(3));$('resultTime').textContent=fmt(elapsed);$('resultStage').textContent=`${activeTrack.name} · ${activeTrack.terrain}`;$('resultTitle').textContent=elapsed<120?'CLEAN RUN.':'STAGE COMPLETE.';$('recordBadge').textContent=isBest?'NEW PERSONAL BEST':'RUN COMPLETE';$('resultBest').textContent=fmt(getBest(activeTrack.id));}
function resetRace(){startRace();}
function updateRace(dt){if(mode==='countdown'){countdownTimer-=dt;const show=Math.max(1,Math.ceil(countdownTimer));$('countdown').textContent=countdownTimer<=.55?'GO':show;if(countdownTimer<=0){mode='race';$('countdown').classList.add('hidden');$('split').textContent='CLOCK IS LIVE';}return;}if(mode!=='race')return;
 elapsed+=dt;const forward=new THREE.Vector3(Math.sin(yaw),0,-Math.cos(yaw)),side=new THREE.Vector3(-forward.z,0,forward.x);let steer=(keys.ArrowRight||keys.KeyD?1:0)-(keys.ArrowLeft||keys.KeyA?1:0), throttle=(keys.ArrowUp||keys.KeyW?1:0)-(keys.ArrowDown||keys.KeyS?1:0);if(Math.abs(steer)<.01){steer=(touch.right?1:0)-(touch.left?1:0);}if(!throttle)throttle=(touch.gas?1:0)-(touch.brake?1:0);
 const nearest=nearestTrack(),off=Math.max(0,nearest.distance-roadWidth*.44),onRoad=nearest.distance<roadWidth*.66;const terrainFactor=activeTrack.id==='snow'?.79:activeTrack.id==='forest'?.9:1;const grip=terrainFactor*activeCar.grip*(onRoad?1:.48);const speedNow=Math.hypot(vx,vz);const braking=(throttle<0&&speedNow>1);const accel=throttle>0?13.5*activeCar.accel:throttle<0?(braking?20:7):0;
 vx+=forward.x*throttle*accel*dt;vz+=forward.z*throttle*accel*dt;
 const drag=(onRoad?.022:.12)+speedNow*.0018;vx*=Math.max(0,1-drag*dt);vz*=Math.max(0,1-drag*dt);
 const maxSpeed=activeCar.top*(onRoad?1:.62)*terrainFactor;const currSpeed=Math.hypot(vx,vz);if(currSpeed>maxSpeed){vx*=maxSpeed/currSpeed;vz*=maxSpeed/currSpeed;}
 const signedSpeed=vx*forward.x+vz*forward.z;const turnScale=(.38+Math.min(Math.abs(signedSpeed),44)*.027)*activeCar.turn; yaw+=steer*turnScale*dt*Math.sign(signedSpeed||1);
 const fwd=new THREE.Vector3(Math.sin(yaw),0,-Math.cos(yaw)),lat=new THREE.Vector3(-fwd.z,0,fwd.x);const forwardVel=vx*fwd.x+vz*fwd.z,sideVel=vx*lat.x+vz*lat.z;const sideKeep=Math.max(0,1-(5.5*grip*dt));vx=fwd.x*forwardVel+lat.x*sideVel*sideKeep;vz=fwd.z*forwardVel+lat.z*sideVel*sideKeep;
 carRoot.position.x+=vx*dt;carRoot.position.z+=vz*dt;carRoot.position.y=.045+Math.sin(elapsed*15)*Math.min(.035,speedNow*.0007);carRoot.rotation.y=yaw;carRoot.rotation.z=THREE.MathUtils.clamp(-steer*speedNow*.0015,-.07,.07);
 // Pull the driver back toward the course when they stray far; keep recovery playable instead of getting lost.
 if(off>44){const p=curve.getPointAt(nearest.t);const recover=new THREE.Vector3(p.x-carRoot.position.x,0,p.z-carRoot.position.z).normalize();vx+=recover.x*8*dt;vz+=recover.z*8*dt;}
 maxProgress=Math.max(maxProgress,nearest.t);progress=THREE.MathUtils.clamp(maxProgress/.985,0,1);const nextCheckpoint=Math.min(3,Math.floor(maxProgress*4));if(nextCheckpoint>checkpoint){checkpoint=nextCheckpoint;recordSplits.push(elapsed-lastSplit);lastSplit=elapsed;$('split').textContent=`CP 0${checkpoint}  +${recordSplits[recordSplits.length-1].toFixed(2)}s`;}
 $('checkpointFill').style.width=`${progress*100}%`;$('checkpointText').textContent=checkpoint===0?'START':checkpoint>=3?'FINAL SECTOR':`CHECKPOINT 0${checkpoint}`;$('distanceText').textContent=`${(progress*Number(activeTrack.length.split(' ')[0])).toFixed(1)} KM`;$('timer').textContent=fmt(elapsed);const kmh=Math.round(speedNow*3.6);$('speed').textContent=String(kmh).padStart(3,'0');$('gear').textContent=speedNow<1?'1':String(Math.min(6,Math.floor(kmh/35)+1));
 if(maxProgress>.985&&nearest.t>.975){finishRace();return;}
}
const touch={left:false,right:false,gas:false,brake:false};
$('carOptions').addEventListener('click',e=>{const card=e.target.closest('[data-car]');if(!card)return;selectedCar=Number(card.dataset.car);activeCar=cars[selectedCar];renderSelectors();buildCar(activeCar);});
$('stageOptions').addEventListener('click',e=>{const card=e.target.closest('[data-stage]');if(!card)return;selectedTrack=tracks.findIndex(t=>t.id===card.dataset.stage);renderSelectors();activeTrack=tracks[selectedTrack];buildWorld(activeTrack);buildCar(cars[selectedCar]);updateCamera(.5,true);});
$('startBtn').addEventListener('click',startRace);$('retryBtn').addEventListener('click',startRace);$('garageBtn').addEventListener('click',()=>{mode='garage';$('resultScreen').classList.add('hidden');$('garageScreen').classList.remove('hidden');$('raceHud').classList.add('hidden');renderSelectors();});$('pauseBtn').addEventListener('click',()=>setPaused(true));$('resumeBtn').addEventListener('click',()=>setPaused(false));$('quitBtn').addEventListener('click',()=>{setPaused(false);mode='garage';$('raceHud').classList.add('hidden');$('garageScreen').classList.remove('hidden');$('pauseScreen').classList.add('hidden');});
$('soundBtn').addEventListener('click',()=>{const b=$('soundState');b.textContent=b.textContent==='ON'?'OFF':'ON';});
window.addEventListener('keydown',e=>{keys[e.code]=true;if(['ArrowUp','ArrowDown','ArrowLeft','ArrowRight','Space'].includes(e.code))e.preventDefault();if(e.code==='Escape'){if(mode==='race')setPaused(true);else if(mode==='paused')setPaused(false);}if(e.code==='KeyR'&&(mode==='race'||mode==='paused'))resetRace();});window.addEventListener('keyup',e=>{keys[e.code]=false;});
for(const button of document.querySelectorAll('[data-control]')){const key=button.dataset.control;const down=e=>{e.preventDefault();touch[key]=true;button.setPointerCapture?.(e.pointerId);};const up=e=>{e.preventDefault();touch[key]=false;};button.addEventListener('pointerdown',down);button.addEventListener('pointerup',up);button.addEventListener('pointercancel',up);button.addEventListener('lostpointercapture',up);}
window.addEventListener('resize',()=>{camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();renderer.setPixelRatio(Math.min(devicePixelRatio,1.65));renderer.setSize(innerWidth,innerHeight);});
function loop(){requestAnimationFrame(loop);let dt=Math.min(clock.getDelta(),.04);if(mode==='race'||mode==='countdown')updateRace(dt);if(mode==='garage'||mode==='result')updateCamera(dt,true);else updateCamera(dt);renderer.render(scene,camera);}
loop();
