import * as T from 'three';
import RAPIER from '@dimforge/rapier3d-compat';
import {PhysicsAdapter} from './physics.mjs';
import {RailwayPlay} from './railway-play.mjs';
import {railway} from './railway.mjs';

const $=id=>document.getElementById(id);
async function boot(){
 await RAPIER.init();
 const scene=new T.Scene();
 scene.background=new T.Color(0xc0ad95);
 scene.fog=new T.FogExp2(0xc0ad95,.013);
 const cam=new T.PerspectiveCamera(69,innerWidth/innerHeight,.05,250);
 cam.position.set(0,1.05,3);
 cam.rotation.order='YXZ';
 scene.add(cam);
 const renderer=new T.WebGLRenderer({antialias:true});
 renderer.setSize(innerWidth,innerHeight);
 renderer.setPixelRatio(Math.min(devicePixelRatio,1.75));
 renderer.shadowMap.enabled=true;
 renderer.shadowMap.type=T.PCFSoftShadowMap;
 renderer.toneMapping=T.ACESFilmicToneMapping;
 renderer.toneMappingExposure=1.1;
 document.body.prepend(renderer.domElement);
 scene.add(new T.HemisphereLight(0xffdfbd,0x51483c,2));
 const sun=new T.DirectionalLight(0xffd0a0,3);
 sun.position.set(-12,18,6);sun.castShadow=true;
 sun.shadow.mapSize.set(1024,1024);
 Object.assign(sun.shadow.camera,{left:-14,right:14,top:14,bottom:-14,near:.5,far:60});
 sun.shadow.bias=-.0002;
 scene.add(sun);
 const material=(color,metalness=0,roughness=.8)=>new T.MeshStandardMaterial({color,metalness,roughness});
 function mesh(geo,mat,x,y,z,parent=scene){
  const m=new T.Mesh(geo,mat);m.position.set(x,y,z);m.castShadow=true;m.receiveShadow=true;parent.add(m);return m;
 }
 function box(w,h,d,x,y,z,mat,parent=scene){return mesh(new T.BoxGeometry(w,h,d),mat,x,y,z,parent)}
 const wood=material(0x805b3b),steel=material(0x788589,.7,.42),iron=material(0x292d2e,.55,.5);
 box(100,.2,300,0,-.2,-90,material(0x917455));
 const sleepers=new T.InstancedMesh(new T.BoxGeometry(2.6,.15,.25),wood,130);
 const mat4=new T.Matrix4();for(let i=0;i<130;i++)sleepers.setMatrixAt(i,mat4.makeTranslation(0,.03,10-i*1.2));
 sleepers.castShadow=true;sleepers.receiveShadow=true;scene.add(sleepers);
 for(const x of [-.85,.85])box(.09,.12,160,x,.15,-70,steel);
 let seed=501;const rand=()=>((seed=(seed*1664525+1013904223)>>>0)/4294967296);
 const rocks=new T.InstancedMesh(new T.DodecahedronGeometry(.15,0),material(0x766956),650);
 const dummy=new T.Object3D();
 for(let i=0;i<650;i++){dummy.position.set((rand()-.5)*8,.015,8-rand()*95);dummy.scale.set(.4+rand(),.25+rand()*.45,.45+rand());dummy.rotation.set(rand()*3,rand()*3,rand()*3);dummy.updateMatrix();rocks.setMatrixAt(i,dummy.matrix)}
 rocks.receiveShadow=true;scene.add(rocks);
 // Original low-poly steam locomotive assembled from simple meshes.
 const train=new T.Group();scene.add(train);
 box(2.15,.42,5.6,0,.92,0,iron,train);
 const boiler=mesh(new T.CylinderGeometry(.79,.79,3.8,28),iron,0,1.76,.50,train);boiler.rotation.x=Math.PI/2;
 const ring=mesh(new T.CylinderGeometry(.81,.81,.12,28),steel,0,1.76,2.38,train);ring.rotation.x=Math.PI/2;
 box(2.05,2.05,1.40,0,1.92,-1.85,material(0x3e322b),train);
 box(2.30,.16,1.65,0,3.02,-1.85,iron,train);
 mesh(new T.CylinderGeometry(.24,.31,.76,18),iron,0,2.76,1.65,train);
 const lamp=mesh(new T.SphereGeometry(.19,16,12),new T.MeshStandardMaterial({color:0xffe6bc,emissive:0xffba55,emissiveIntensity:2}),0,2.13,2.52,train);
 const wheels=[];
 for(const x of [-1.01,1.01])for(const z of [-1.8,0,1.7]){const wheel=mesh(new T.CylinderGeometry(.48,.48,.18,22),steel,x,.52,z,train);wheel.rotation.z=Math.PI/2;wheels.push(wheel);const hub=mesh(new T.CylinderGeometry(.18,.18,.2,12),iron,x,.52,z,train);hub.rotation.z=Math.PI/2}
 const labels={crate:'Caisse',tool:'Manipulateur TERMINUS',board:'Planche',module:'Module TERMINUS',beacon:'Balise de secours','fastener-a':'Composant A','fastener-b':'Composant B'};
 const colors={crate:0x94613c,tool:0xe5bd66,board:0xb88a54,module:0x517c78,beacon:0x263e48,'fastener-a':0xc2bead,'fastener-b':0xc2bead};
 const meshes={};
 for(const o of railway.objects){const m=box(...o.size,...o.position,material(colors[o.id],o.id.startsWith('fastener')?.65:.12));m.userData.id=o.id;meshes[o.id]=m}
 // Simplified visible hand proxies, attached to the camera.
 const proxies={};
 for(const [side,x] of [['left',-.35],['right',.35]]){
  const group=new T.Group();cam.add(group);group.position.set(x,-.35,-1);
  const glove=material(0x393e3b),sleeve=material(0x4c5043);
  mesh(new T.CapsuleGeometry(.085,.18,4,8),glove,0,-.07,0,group).rotation.x=Math.PI/2;
  mesh(new T.CapsuleGeometry(.09,.30,4,8),sleeve,0,-.23,.14,group).rotation.x=-.6;
  proxies[side]=group;
 }
 let physics,game,hand='left',yaw=0,pitch=0,running=false,last=performance.now(),drag=null;
 const ray=new T.Raycaster(),center=new T.Vector2(),tmp=new T.Vector3();
 function sync(){
  for(const [id,m] of Object.entries(meshes)){
   const o=game.sim.objects.get(id),pose=physics.pose(id);
   m.visible=o.visible;m.position.set(...pose.position);m.quaternion.set(...pose.rotation);m.updateMatrixWorld(true);
  }
  $('hands').textContent='Gauche : '+(labels[game.sim.held.left]||'libre')+'  ·  Droite : '+(labels[game.sim.held.right]||'libre')+'  ·  Main active : '+(hand==='left'?'gauche':'droite');
 }
 function reset(){
  if(physics)physics.dispose();
  physics=new PhysicsAdapter(RAPIER,railway.objects);
  game=new RailwayPlay(physics);hand='left';yaw=pitch=0;cam.rotation.set(0,0,0);
  train.position.z=-120;sync();$('time').textContent=railway.duration+' s';$('msg').textContent='Examinez la caisse ou la balise.';last=performance.now();
  $('intro').textContent='Le danger approche. Observez les objets, manipulez les composants du simulateur et trouvez une issue.';
  $('start').textContent='Commencer';$('start').disabled=false;
 }
 function pause(){running=false;if(document.pointerLockElement===renderer.domElement)document.exitPointerLock();$('overlay').hidden=false;$('start').textContent=game.live()?'Reprendre':'Rejouer'}
 function resume(){
  if(!game.live())reset();
  running=true;last=performance.now();$('overlay').hidden=true;
  try{const p=renderer.domElement.requestPointerLock();p?.catch(()=>{$('msg').textContent='Maintenez le clic droit pour regarder ; E / G pour agir.'})}catch{$('msg').textContent='Maintenez le clic droit pour regarder.'}
 }
 function hit(){
  cam.updateMatrixWorld(true);ray.setFromCamera(center,cam);
  return ray.intersectObjects(Object.values(meshes).filter(m=>m.visible&&!Object.values(game.sim.held).includes(m.userData.id)),false).find(h=>h.distance<=2.5)?.object;
 }
 function finish(){const escaped=game.sim.state==='escaped';$('intro').textContent=escaped?'Évasion réussie. Protocole terminé.':'Temps écoulé. Une nouvelle tentative est disponible.';$('time').textContent=escaped?'Évasion':'Échec';pause()}
 function interact(){if(!running||!game.live())return;const m=hit();if(m){$('msg').textContent=game.interact(m.userData.id).message;sync();if(!game.live())finish()}}
 function grab(){if(!running||!game.live())return;if(game.sim.held[hand]){game.release(hand);$('msg').textContent='Objet relâché.'}else{const m=hit();if(m)$('msg').textContent=game.grab(hand,m.userData.id,cam.position.toArray()).message}sync()}
 function look(dx,dy){yaw-=dx*.002;pitch=Math.max(-1.3,Math.min(1.3,pitch-dy*.002));cam.rotation.set(pitch,yaw,0)}
 renderer.domElement.addEventListener('contextmenu',e=>e.preventDefault());
 renderer.domElement.addEventListener('pointerdown',e=>{if(running&&e.button===2)drag=[e.clientX,e.clientY]});
 document.addEventListener('pointerup',()=>drag=null);
 renderer.domElement.addEventListener('click',()=>{if(running)interact()});
 document.addEventListener('mousemove',e=>{if(!running)return;if(document.pointerLockElement===renderer.domElement)look(e.movementX,e.movementY);else if(drag){look(e.clientX-drag[0],e.clientY-drag[1]);drag=[e.clientX,e.clientY]}});
 let wasLocked=false;
 document.addEventListener('pointerlockchange',()=>{const locked=document.pointerLockElement===renderer.domElement;if(wasLocked&&!locked&&running)pause();wasLocked=locked});
 document.addEventListener('visibilitychange',()=>{if(document.hidden&&running)pause()});
 document.addEventListener('keydown',e=>{if(e.repeat)return;if(e.code==='Escape'&&running)pause();if(!running)return;if(e.code==='KeyE')interact();if(e.code==='KeyG')grab();if(e.code==='KeyH'){hand=hand==='left'?'right':'left';sync()}if(e.code==='KeyR'){reset();pause()}});
 $('start').onclick=resume;$('pause').onclick=pause;$('restart').onclick=()=>{reset();pause()};
 addEventListener('resize',()=>{cam.aspect=innerWidth/innerHeight;cam.updateProjectionMatrix();renderer.setSize(innerWidth,innerHeight)});
 reset();
 function frame(now){
  const dt=Math.min(.1,(now-last)/1000);last=now;
  if(running&&game.live()){
   cam.updateMatrixWorld(true);
   const targets={};for(const side of ['left','right'])targets[side]=proxies[side].getWorldPosition(tmp).toArray();
   const event=game.step(dt,targets);if(event)$('msg').textContent=event;
   sync();
   const p=Math.min(1,game.sim.elapsed/railway.duration);
   train.position.z=-120+120*p;
   for(const w of wheels)w.rotateY(-120*dt/(railway.duration*.48));
   $('time').textContent=Math.ceil(Math.max(0,railway.duration-game.sim.elapsed))+' s';
   if(!game.live())finish();
  }
  const h=running?hit():null;$('aim').textContent=h?'[ E ]':'+';$('target').textContent=h?labels[h.userData.id]:'';
  renderer.render(scene,cam);requestAnimationFrame(frame);
 }
 requestAnimationFrame(frame);
}
boot().catch(error=>{console.error(error);$('error').textContent='Impossible de démarrer la scène 3D. Utilisez la version 2D ou vérifiez WebGL.';$('start').textContent='Indisponible'});
