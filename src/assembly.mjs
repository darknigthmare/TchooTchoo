export class Assembly {
 constructor(parts){this.spec=parts.map(p=>({...p,requires:[...(p.requires||[])]}));this.reset()}
 reset(){this.detached=new Set()}
 detach(id,tool){const p=this.spec.find(p=>p.id===id);if(!p||this.detached.has(id)||p.tool&&p.tool!==tool||!p.requires.every(x=>this.detached.has(x)))return false;this.detached.add(id);return true}
 available(tool){return this.spec.filter(p=>!this.detached.has(p.id)&&(!p.tool||p.tool===tool)&&p.requires.every(x=>this.detached.has(x))).map(p=>p.id)}
 snapshot(){return this.spec.map(p=>({id:p.id,detached:this.detached.has(p.id)}))}
}
export const railwayAssembly=[{id:'fastener-a',tool:'tool'},{id:'fastener-b',tool:'tool'},{id:'board',requires:['fastener-a','fastener-b']}];
