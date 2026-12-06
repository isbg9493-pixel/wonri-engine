export const DB=globalThis.__DB={};const subs=[];
const at=p=>p.split('/').filter(Boolean).reduce((o,k)=>o&&o[k],DB);
function put(p,v){const ks=p.split('/').filter(Boolean);let o=DB;ks.slice(0,-1).forEach(k=>{o[k]=o[k]||{};o=o[k]});if(v==null)delete o[ks.at(-1)];else o[ks.at(-1)]=JSON.parse(JSON.stringify(v))}
const fire=()=>subs.forEach(([p,cb])=>cb({val:()=>at(p)??null}));
export const getDatabase=()=>({});export const ref=(db,p='')=>p;
export const get=async p=>{if(globalThis.__deny&&globalThis.__deny(p))throw new Error('denied');return{val:()=>at(p)??null}};
export const set=async(p,v)=>{if(globalThis.__denyW&&globalThis.__denyW(p,v))throw new Error('denied');put(p,v);fire()};
export const update=async(p,o)=>{if(globalThis.__denyW&&globalThis.__denyW(p,o))throw new Error('denied');for(const[k,v]of Object.entries(o))put((p?p+'/':'')+k,v);fire()};
export const remove=async p=>{put(p,null);fire()};
export const onValue=(p,cb,err)=>{if(p.startsWith('.info')){cb({val:()=>0});return()=>{}}const e=[p,cb];subs.push(e);setTimeout(()=>cb({val:()=>at(p)??null}),0);return()=>subs.splice(subs.indexOf(e),1)};
