// Owner workload: schedule protection means every date has a named owner.
// Aggregates credential renewals per owner and flags unowned expiring/expired
// credentials — the ones nobody is watching. Read-only.
export function ownerReport(db,today,{windowDays=90}={}){
 const horizon=new Date(today+"T12:00:00Z");
 horizon.setUTCDate(horizon.getUTCDate()+windowDays);
 const horizonStr=horizon.toISOString().slice(0,10);
 const byOwner=new Map();const unowned=[];
 for(const c of db.credentials||[]){
  if(!c.expires||c.expires>horizonStr)continue;
  const item={id:c.id,name:c.name,expires:c.expires,expired:c.expires<today};
  const owner=String(c.owner||"").trim();
  if(!owner){unowned.push(item);continue;}
  if(!byOwner.has(owner))byOwner.set(owner,[]);
  byOwner.get(owner).push(item);
 }
 const owners=[...byOwner.entries()].map(([owner,items])=>({
  owner,count:items.length,
  expired:items.filter(i=>i.expired).length,
  nextExpiry:items.map(i=>i.expires).sort()[0],
  items:items.sort((a,b)=>a.expires.localeCompare(b.expires))}))
  .sort((a,b)=>b.expired-a.expired||b.count-a.count);
 return{asOf:today,windowDays,owners,unowned,
  verdict:unowned.length?`${unowned.length} expiring credential(s) have no owner — assign one before they idle a crew.`
   :owners.length?"Every expiring credential has a named owner.":"No credentials expiring in window."};
}
