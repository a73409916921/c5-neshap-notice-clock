// Credential coverage at project start: schedule protection — a filed notice
// doesn't help if no credentialed supervisor is valid in that state on the
// start date. Flags upcoming projects with no credential covering
// state + startDate, and projects covered only by a credential expiring
// within 30 days after start. Read-only; credential model is demo data.
export function coverageReport(db,today){
 const creds=db.credentials||[];
 const rows=[];
 for(const e of db.entities||[]){
  const m=e.meta||{};
  if(!m.startDate||m.startDate<today)continue;
  const state=String(m.state||"FED").toUpperCase();
  const covering=creds.filter(c=>String(c.state||"").toUpperCase()===state&&c.expires>=m.startDate);
  const soon=covering.filter(c=>{
   const d=new Date(m.startDate+"T12:00:00Z");d.setUTCDate(d.getUTCDate()+30);
   return c.expires<=d.toISOString().slice(0,10);});
  rows.push({id:e.id,project:e.name,state,startDate:m.startDate,
   status:covering.length===0?"uncovered":soon.length===covering.length?"thin":"covered",
   covering:covering.map(c=>({name:c.name,expires:c.expires,owner:c.owner||""}))});
 }
 rows.sort((a,b)=>a.startDate.localeCompare(b.startDate));
 const uncovered=rows.filter(r=>r.status==="uncovered");
 const thin=rows.filter(r=>r.status==="thin");
 return{asOf:today,projects:rows,uncovered:uncovered.length,thin:thin.length,
  verdict:uncovered.length?`${uncovered.length} upcoming project(s) start with no valid credential in-state — crew idles at the gate.`
   :thin.length?`${thin.length} project(s) covered only by credentials expiring within 30 days of start.`
   :"Every upcoming project has credential coverage at start."};
}
