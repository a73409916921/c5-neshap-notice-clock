// Backup restore planning (pure, no I/O).
//
// Bug this fixes: GET /api/export downloads the whole db (entities +
// milestones/permits/air/closeouts/manifests/credentials), but the old
// POST /api/import rebuilt db from entities only — silently discarding
// every other collection, which then re-seeded as fictional demo data on
// the next restart. A backup that loses data on restore is worse than none.
//
// Restore semantics (explicit, no silent loss):
// - `entities` is required (existing contract): array of {name, ...}.
// - Each other collection, if PRESENT in the payload, replaces the current
//   one (an explicit empty array clears it). If ABSENT (old entity-only
//   backups), the current collection is preserved untouched.
// - A present-but-malformed collection rejects the WHOLE restore with
//   errors; nothing is partially applied or wiped.
// - The audit trail is never imported: the current one is preserved
//   (the restore itself is audited by the caller).
export const BACKUP_COLLECTIONS=["milestones","permits","air","closeouts","manifests","credentials"];
const CAPS={entities:500,milestones:1000,permits:1000,air:1000,closeouts:1000,manifests:1000,credentials:1000};
const isObj=v=>v&&typeof v==="object"&&!Array.isArray(v);

export function planRestore(current={},payload,today){
 const errs=[];
 if(!isObj(payload))return {errs:["import must be a JSON object {entities:[{name,...}], ...}"]};
 if(!Array.isArray(payload.entities)||payload.entities.some(e=>!isObj(e)||typeof e.name!=="string"))
  errs.push("import must be {entities:[{name,...}]}");
 for(const c of BACKUP_COLLECTIONS){
  if(!(c in payload))continue;
  if(!Array.isArray(payload[c]))errs.push(`${c} must be an array when present`);
  else if(payload[c].some(r=>!isObj(r)))errs.push(`${c} must contain only objects`);
 }
 if(errs.length)return {errs};

 const db={audit:current.audit};
 db.entities=payload.entities.slice(0,CAPS.entities).map((e,i)=>({
  id:String(e.id||"imp"+i),name:e.name.slice(0,200),
  meta:isObj(e.meta)?e.meta:{},checklist:isObj(e.checklist)?e.checklist:{},
  records:Array.isArray(e.records)?e.records.slice(0,200):[],
  createdAt:e.createdAt||today}));
 const restored=["entities"],preserved=[];
 for(const c of BACKUP_COLLECTIONS){
  if(c in payload){db[c]=payload[c].slice(0,CAPS[c]).map(r=>({...r}));restored.push(c);}
  else{db[c]=Array.isArray(current[c])?current[c]:[];preserved.push(c);}
 }
 const counts=Object.fromEntries(["entities",...BACKUP_COLLECTIONS].map(c=>[c,db[c].length]));
 return {errs:[],db,counts,restored,preserved};
}
