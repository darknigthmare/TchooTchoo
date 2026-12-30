import {Simulation} from './simulation.mjs';
import {Assembly, railwayAssembly} from './assembly.mjs';
import {railway} from './railway.mjs';

export const fastenerIds=['fastener-a','fastener-b'];
const result=(ok,message)=>({ok,message});
const vec=v=>Array.isArray(v)&&v.length===3&&v.every(Number.isFinite);

// Uses an intentionally fictional TERMINUS assembly, not a real restraint.
export class RailwayPlay {
 constructor(physics, spec=railway){
  this.sim=new Simulation(spec);
  this.assembly=new Assembly(railwayAssembly);
  this.physics=physics;
  this.origin=[...this.sim.objects.get('board').position];
 }
 live(){return this.sim.state==='running'&&!this.sim.paused}
 unlock(id){
  const o=this.sim.objects.get(id);
  if(!o||!this.physics.unlock(id))return false;
  o.movable=true;
  return true;
 }
 interact(id){
  if(!this.live())return result(false,'Simulation suspendue ou terminée.');
  const o=this.sim.objects.get(id);
  if(!o?.visible)return result(false,'Objet inaccessible.');
  if(fastenerIds.includes(id)){
   if(this.assembly.detached.has(id))return result(false,'Composant déjà libre : G pour le saisir.');
   if(!Object.values(this.sim.held).includes('tool'))return result(false,'Tenez le manipulateur TERMINUS.');
   if(!this.assembly.available('tool').includes(id)||!this.unlock(id))return result(false,'Composant bloqué.');
   this.assembly.detach(id,'tool');
   if(fastenerIds.every(x=>this.assembly.detached.has(x))){
    if(!this.unlock('board'))return result(false,'Module bloqué.');
    this.assembly.detach('board');
    this.sim.action('detach');
    return result(true,'Planche libre. Saisissez-la et écartez-la du module.');
   }
   return result(true,'Composant libéré : il reste dans le décor.');
  }
  if(id==='board')return result(false,this.sim.flags.has('detach')?'G : saisissez la planche et déplacez-la.':'Deux composants verrouillent encore la planche.');
  if(id==='tool')return result(false,'G : saisir le manipulateur.');
  const s=this.sim;
  const action=id==='crate'?'inspect':id==='module'?(s.flags.has('align')?'release':'align'):id==='beacon'?(s.flags.has('pattern')?'rescue':s.flags.has('beacon')?'pattern':'beacon'):null;
  if(!action||!s.action(action))return result(false,'Aucune interaction disponible.');
  this.syncVisibility();
  const messages={inspect:'Manipulateur révélé sur la caisse.',align:'Module TERMINUS activé.',release:'Évasion réussie.',beacon:'Balise initialisée.',pattern:'Motif de secours validé.',rescue:'Évasion réussie.'};
  return result(true,messages[action]);
 }
 grab(hand,id,origin,reach=2.5){
  if(!this.live()||!vec(origin))return result(false,'Interaction indisponible.');
  if(!this.sim.grab(hand,id,origin,reach))return result(false,'Objet hors de portée, fixé ou déjà tenu.');
  if(id==='tool')this.sim.action('collect');
  return result(true,'Objet saisi. G : relâcher.');
 }
 release(hand){
  const id=this.sim.held[hand];
  if(!id)return false;
  this.physics.release(id);
  return this.sim.release(hand);
 }
 syncVisibility(){for(const o of this.sim.objects.values())this.physics.visible(o.id,o.visible)}
 step(dt,targets={}){
  if(!this.live())return;
  this.sim.tick(dt);
  if(!this.live())return;
  for(const [hand,id] of Object.entries(this.sim.held)){
   if(id&&vec(targets[hand]))this.physics.hold(id,targets[hand]);
  }
  this.physics.step(dt);
  for(const o of this.sim.objects.values()){
   const p=this.physics.pose(o.id);
   if(p&&vec(p.position))o.position=[...p.position];
  }
  if(this.sim.flags.has('detach')&&!this.sim.flags.has('lift')){
   const [x,y,z]=this.sim.objects.get('board').position.map((v,i)=>v-this.origin[i]);
   // Clearance is measured from the virtual panel's initial pose.
   if(y>=.25||Math.abs(x)>=.62||Math.abs(z)>=.43){
    this.sim.action('lift');
    this.syncVisibility();
    return 'Le module est dégagé.';
   }
  }
 }
}
