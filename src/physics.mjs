// Browser adapter; Rapier is loaded explicitly by the caller.
export class PhysicsAdapter {
 constructor(R,objects){this.R=R;this.world=new R.World({x:0,y:-9.81,z:0});this.bodies=new Map();this.accumulator=0;this.world.createCollider(R.ColliderDesc.cuboid(50,.1,150).setTranslation(0,-.1,-70));for(const o of objects)this.add(o)}
 add(o){const R=this.R;const [x,y,z]=o.position;const d=(o.movable?R.RigidBodyDesc.dynamic():R.RigidBodyDesc.fixed()).setTranslation(x,y,z);if(o.movable)d.setCcdEnabled(true);const b=this.world.createRigidBody(d);const [w,h,l]=o.size||[.25,.25,.25];const c=this.world.createCollider(R.ColliderDesc.cuboid(w/2,h/2,l/2).setDensity(o.density||600).setFriction(.65).setRestitution(.12),b);b.setEnabled(o.visible!==false);this.bodies.set(o.id,{b,c,movable:o.movable,held:false});}
 step(dt){this.accumulator+=Math.min(.1,Math.max(0,dt));while(this.accumulator>=1/60){this.world.timestep=1/60;for(const e of this.bodies.values()){if(!e.held||!e.target||!e.b.isEnabled())continue;const p=e.b.translation(),v=e.b.linvel(),m=e.b.mass();const a=e.target.map((x,i)=> (x-[p.x,p.y,p.z][i])*90-[v.x,v.y,v.z][i]*18+(i===1?9.81:0));const scale=Math.min(1,45/(Math.hypot(...a)||1))*m/60;e.b.applyImpulse({x:a[0]*scale,y:a[1]*scale,z:a[2]*scale},true)}this.world.step();this.accumulator-=1/60}}
 hold(id,position){const e=this.bodies.get(id);if(!e?.movable||!e.b.isEnabled()||position.length!==3||!position.every(Number.isFinite))return false;e.held=true;e.target=[...position];return true}
 release(id){const e=this.bodies.get(id);if(!e?.held)return;e.held=false;e.target=null}
 visible(id,value){const e=this.bodies.get(id);if(e&&e.b.isEnabled()!==value)e.b.setEnabled(value)}
 unlock(id){const e=this.bodies.get(id);if(!e||!e.b.isEnabled())return false;e.b.setBodyType(this.R.RigidBodyType.Dynamic,true);e.movable=true;e.b.enableCcd(true);return true}
 pose(id){const e=this.bodies.get(id);if(!e)return null;const p=e.b.translation(),q=e.b.rotation();return {position:[p.x,p.y,p.z],rotation:[q.x,q.y,q.z,q.w]}}
 dispose(){this.world.free();this.bodies.clear()}
}
