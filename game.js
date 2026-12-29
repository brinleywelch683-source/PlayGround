// No external assets: a fully procedural canvas rally game.
const canvas=document.getElementById('game'),ctx=canvas.getContext('2d');
const mapCanvas=document.getElementById('map'),mctx=mapCanvas.getContext('2d');
let W,H,dpr=1;
function resize(){dpr=Math.min(devicePixelRatio||1,2);W=innerWidth;H=innerHeight;canvas.width=W*dpr;canvas.height=H*dpr;canvas.style.width=W+'px';canvas.style.height=H+'px';ctx.setTransform(dpr,0,0,dpr,0,0)}addEventListener('resize',resize);resize();
const cars=[
 {name:'HORIZON GT',class:'A',color:'#d9ff36',acc:.022,max:7.1,grip:.91,icon:'▰'},
 {name:'RALLY 2000',class:'A',color:'#f2efe2',acc:.020,max:7.5,grip:.88,icon:'▰'},
 {name:'SUMMIT RS',class:'S',color:'#ec4b35',acc:.024,max:7.8,grip:.87,icon:'▰'},
 {name:'WILD TURBO',class:'S',color:'#39a9df',acc:.026,max:8.0,grip:.86,icon:'▰'},
 {name:'SAND VIPER',class:'X',color:'#f6a72f',acc:.028,max:8.4,grip:.84,icon:'▰'}
];
const tracks=[
 {name:'FOREST LOOP',sub:'WET ASPHALT',bg:'#45613b',road:'#5a5043',center:[-30,-15,5,-35,45,-20,70,15,35,55,-10,50,-55,30]},
 {name:'DESERT SPRINT',sub:'RED DUST',bg:'#a47a52',road:'#b1a17a',center:[-45,-20,-5,-45,45,-35,65,5,30,55,-25,50,-60,20]},
 {name:'ALPINE RUN',sub:'SNOW & ROCK',bg:'#75838a',road:'#777b79',center:[-25,-38,20,-55,55,-25,75,20,35,60,-20,45,-65,25]},
 {name:'COAST ROAD',sub:'SEA CLIFF',bg:'#557c71',road:'#777775',center:[-60,-10,-20,-50,25,-45,70,-15,55,35,-5,60,-55,35]},
 {name:'NIGHT CIRCUIT',sub:'FLOODLIGHT',bg:'#20252a',road:'#47474a',center:[-35,-25,10,-55,60,-35,60,15,25,55,-45,45,-60,10]}
];
let car=0,track=0;
function makeCars(){const el=document.getElementById('cars');el.innerHTML='';cars.forEach((c,i)=>{let d=document.createElement('div');d.className='card'+(i==car?' selected':'');d.innerHTML=`<svg class="caricon" viewBox="0 0 100 45"><path d="M14 30h72l-7-10-18-5H38l-19 7z" fill="${c.color}"/><path d="M22 29l14-10h25l14 10" fill="none" stroke="#111" stroke-width="3"/><circle cx="28" cy="31" r="8" fill="#111"/><circle cx="72" cy="31" r="8" fill="#111"/><circle cx="28" cy="31" r="3" fill="#aaa"/><circle cx="72" cy="31" r="3" fill="#aaa"/></svg><strong>${c.name}</strong><small>CLASS ${c.class}</small>`;d.onclick=()=>{car=i;makeCars()};el.appendChild(d)})}
function makeTracks(){const el=document.getElementById('tracks');el.innerHTML='';tracks.forEach((t,i)=>{let d=document.createElement('div');d.className='card trackCard'+(i==track?' selected':'');d.style.background=`linear-gradient(135deg,${t.bg},#1b2520)`;d.innerHTML=`<strong>${t.name}</strong><small>${t.sub}</small>`;d.onclick=()=>{track=i;makeTracks()};el.appendChild(d)})}makeCars();makeTracks();
let mode='menu',keys={},player={x:-10,y:20,angle:-Math.PI/2,vx:0,vy:0,speed:0,lap:1,cp:1},startTime=0,elapsed=0,road=[];
function makeRoad(){road=[];const t=tracks[track];for(let i=0;i<18;i++){let a=i/18*Math.PI*2;let rad=170+50*Math.sin(i*1.7+track*.9);road.push({x:Math.cos(a)*rad,y:Math.sin(a)*rad*0.72})}player={x:road[0].x,y:road[0].y,angle:Math.atan2(road[1].y-road[0].y,road[1].x-road[0].x),vx:0,vy:0,speed:0,lap:1,cp:1}}
addEventListener('keydown',e=>{keys[e.key]=true;if(['ArrowUp','ArrowDown','ArrowLeft','ArrowRight',' '].includes(e.key))e.prevent.preventDefault?.()});addEventListener('keyup',e=>keys[e.key]=false);
document.querySelectorAll('#touch button').forEach(b=>{const k=b.dataset.key;const on=e=>{e.preventDefault();keys[k]=true};const off=e=>{e.preventDefault();keys[k]=false};b.addEventListener('pointerdown',on);b.addEventListener('pointerup',off);b.addEventListener('pointercancel',off)});
function start(){makeRoad();mode='race';elapsed=0;startTime=performance.now();document.getElementById('menu').classList.add('hidden');document.getElementById('pauseMenu').classList.add('hidden');document.getElementById('finish').classList.add('hidden');document.getElementById('hud').classList.remove('hidden');document.getElementById('stageName').textContent=tracks[track].name}
document.getElementById('startBtn').onclick=start;document.getElementById('pauseBtn').onclick=()=>pause();document.getElementById('resumeBtn').onclick=()=>{mode='race';document.getElementById('pauseMenu').classList.add('hidden')};
function pause(){if(mode==='race'){mode='pause';document.getElementById('pauseMenu').classList.remove('hidden')}}
document.getElementById('garageBtn').onclick=garage;document.getElementById('finishGarageBtn').onclick=garage;document.getElementById('againBtn').onclick=start;
function garage(){mode='menu';document.getElementById('menu').classList.remove('hidden');document.getElementById('pauseMenu').classList.add('hidden');document.getElementById('finish').classList.add('hidden');document.getElementById('hud').classList.add('hidden')}
function nearestRoadPoint(){let bi=0,bd=1e9;road.forEach((p,i)=>{let d=(p.x-player.x)**2+(p.y-player.y)**2;if(d<bd){bd=d;bi=i}});return {i:bi,d:Math.sqrt(bd)}}
function update(dt){if(mode!='race')return;dt=Math.min(dt,.032);const c=cars[car];let throttle=keys.ArrowUp||keys.w,brake=keys.ArrowDown||keys.s,left=keys.ArrowLeft||keys.a,right=keys.ArrowRight||keys.d;
 if(throttle)player.speed=Math.min(c.max,player.speed+c.acc*dt*60);else player.speed*=Math.pow(.985,dt*60);
 if(brake)player.speed=Math.max(-2,player.speed-c.acc*1.35*dt*60);
 let steer=(right?1:0)-(left?1:0);if(Math.abs(player.speed)>0.05)player.angle+=steer*0.035*dt*60*Math.min(1.8,Math.abs(player.speed)/2)*(player.speed>=0?1:-1);
 player.vx=Math.cos(player.angle)*player.speed;player.vy=Math.sin(player.angle)*player.speed;player.x+=player.vx*dt*60*.65;player.y+=player.vy*dt*60*.65;
 let np=nearestRoadPoint();if(np.d>48){player.speed*=.985} if(np.d>130){player.x-=player.vx*dt*60*.65;player.y-=player.vy*dt*60*.65;player.speed*=-.25}
 let target=np.i;let desired=player.cp-1; // 18 sector checkpoints around loop
 if(target>=desired && target<=desired+3 && target!==road.length-1){};
 let next=(player.cp)%18;if(Math.abs(target-next)<2&&target!==player.cp-1){player.cp=target+1;if(player.cp>=18){player.cp=1;player.lap++;if(player.lap>3){mode='finish';elapsed=performance.now()-startTime;document.getElementById('finishTime').textContent=format(elapsed);document.getElementById('finish').classList.remove('hidden');document.getElementById('hud').classList.add('hidden')}}}
 elapsed=performance.now()-startTime;document.getElementById('time').textContent=format(elapsed);document.getElementById('lap').textContent=`LAP ${player.lap} / 3`;document.getElementById('cp').textContent=`${Math.min(player.cp,18)}/18`;document.getElementById('speed').textContent=String(Math.round(Math.abs(player.speed)*24)).padStart(3,'0');document.getElementById('gear').textContent=player.speed<.2?'N':String(Math.min(5,Math.max(1,Math.ceil(Math.abs(player.speed)/1.7))))}
function format(ms){let m=Math.floor(ms/60000),s=Math.floor(ms%60000/1000),x=Math.floor(ms%1000);return `${String(m).padStart(2,'0')}:${String(s).padStart(2,'0')}.${String(x).padStart(3,'0')}`}
function drawRoad(){const t=tracks[track];ctx.fillStyle=t.bg;ctx.fillRect(0,0,W,H);
 // soft terrain bands
 ctx.globalAlpha=.12;ctx.fillStyle='#fff';for(let i=-5;i<12;i++){ctx.beginPath();ctx.ellipse(W/2+(i*83),H*.5+(i%3)*90,260,45,0,0,7);ctx.fill()}ctx.globalAlpha=1;
}
function project(wx,wy){let scale=Math.min(W,H)/430, cx=W/2-player.x*scale, cy=H*.58-player.y*scale;return {x:cx+wx*scale,y:cy+wy*scale,s:scale}}
function draw(){ctx.clearRect(0,0,W,H);if(mode==='menu')drawMenuWorld();else drawRaceWorld();drawMiniMap();}
function drawMenuWorld(){const t=tracks[track];ctx.fillStyle=t.bg;ctx.fillRect(0,0,W,H);ctx.fillStyle='rgba(0,0,0,.22)';ctx.fillRect(W*.52,0,W*.48,H);
 let cx=W*.72,cy=H*.52,ang=-.25;ctx.save();ctx.translate(cx,cy);ctx.rotate(ang);ctx.scale(1.1,1.1);drawCarShape(cars[car],0,0,3.2);ctx.restore()}
function drawCarShape(c,x,y,s){ctx.save();ctx.translate(x,y);ctx.scale(s,s);ctx.fillStyle='rgba(0,0,0,.35)';ctx.beginPath();ctx.ellipse(0,15,34,10,0,0,7);ctx.fill();ctx.fillStyle='#111';ctx.fillRect(-28,-2,10,25);ctx.fillRect(18,-2,10,25);ctx.fillRect(-28,-21,10,25);ctx.fillRect(18,-21,10,25);ctx.fillStyle=c.color;ctx.beginPath();ctx.moveTo(-28,18);ctx.lineTo(-34,10);ctx.lineTo(-23,-18);ctx.lineTo(-8,-29);ctx.lineTo(14,-27);ctx.lineTo(27,-13);ctx.lineTo(32,10);ctx.lineTo(25,22);ctx.lineTo(-25,22);ctx.closePath();ctx.fill();ctx.fillStyle='#182127';ctx.beginPath();ctx.moveTo(-17,-10);ctx.lineTo(-7,-24);ctx.lineTo(11,-23);ctx.lineTo(20,-10);ctx.closePath();ctx.fill();ctx.fillStyle='#f1f5c7';ctx.fillRect(-29,-14,5,5);ctx.fillRect(24,-14,5,5);ctx.fillStyle='#202020';ctx.fillRect(-30,17,12,3);ctx.fillRect(18,17,12,3);ctx.restore()}
function drawRaceWorld(){drawRoad();let cx=W/2,cy=H*.58,scale=Math.min(W,H)/430;ctx.save();ctx.translate(cx-player.x*scale,cy-player.y*scale);ctx.scale(scale,scale);
 // draw road ribbon
 ctx.lineJoin='round';ctx.lineCap='round';ctx.strokeStyle=tracks[track].road;ctx.lineWidth=62;ctx.beginPath();road.forEach((p,i)=>i?ctx.lineTo(p.x,p.y):ctx.moveTo(p.x,p.y));ctx.closePath();ctx.stroke();ctx.strokeStyle='rgba(255,255,255,.13)';ctx.lineWidth=3;ctx.setLineDash([12,16]);ctx.stroke();ctx.setLineDash([]);
 // roadside trees / rocks
 for(let i=0;i<road.length;i++){let p=road[i],prev=road[(i+road.length-1)%road.length],n=road[(i+1)%road.length],dx=n.x-prev.x,dy=n.y-prev.y,len=Math.hypot(dx,dy)||1;let px=-dy/len,py=dx/len;[-1,1].forEach(side=>{let ox=p.x+px*82*side,oy=p.y+py*82*side;ctx.fillStyle='#263b29';ctx.beginPath();ctx.arc(ox,oy,12+(i%3)*3,0,7);ctx.fill();ctx.fillStyle='#1d2d20';ctx.fillRect(ox-3,oy+5,6,18)})}
 // checkpoints
 road.forEach((p,i)=>{if(i%2===0){ctx.fillStyle=i===player.cp?'#eaff32':'rgba(255,255,255,.35)';ctx.fillRect(p.x-26,p.y-3,52,6)}});
 ctx.restore();drawCarShape(cars[car],W/2,H*.58,Math.max(.8,Math.min(W,H)/550));}
function drawMiniMap(){let w=mapCanvas.width,h=mapCanvas.height;mctx.clearRect(0,0,w,h);mctx.save();mctx.translate(w/2,h/2);mctx.scale(.36,.28);mctx.strokeStyle='rgba(255,255,255,.25)';mctx.lineWidth=28;mctx.beginPath();road.forEach((p,i)=>i?mctx.lineTo(p.x,p.y):mctx.moveTo(p.x,p.y));mctx.closePath();mctx.stroke();mctx.strokeStyle='#eaff32';mctx.lineWidth=8;mctx.beginPath();road.forEach((p,i)=>{if(i===0)mctx.moveTo(p.x,p.y);else if(i<=Math.max(0,player.cp-1))mctx.lineTo(p.x,p.y)});mctx.stroke();mctx.fillStyle='#fff';mctx.beginPath();mctx.arc(player.x,player.y,20,0,7);mctx.fill();mctx.restore()}
let last=performance.now();function loop(now){let dt=(now-last)/1000;last=now;update(dt);draw();requestAnimationFrame(loop)}requestAnimationFrame(loop);