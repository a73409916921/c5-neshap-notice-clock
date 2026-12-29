// Same-site collisions (schedule protection): >=2 upcoming starts at the
// same normalized address within `days` of each other — possible duplicate
// filing, or two crews/phases colliding at one site. Read-only.
const norm=s=>String(s||"").toLowerCase().replace(/[^a-z0-9]+/g," ").trim();
export function siteCollisionReport(db={},today,{days=30}={}){
 days=+days||30;
 const byAddr=new Map();
 for(const e of db.entities||[]){const m=e.meta||{};
  if(!m.startDate||m.startDate<today||!norm(m.address))continue;
  const k=norm(m.address);
  if(!byAddr.has(k))byAddr.set(k,[]);
  byAddr.get(k).push({id:e.id,name:e.name,startDate:m.startDate,filed:!!m.noticeDate,address:String(m.address).trim()});}
 const rows=[];
 for(const jobs of byAddr.values()){
  if(jobs.length<2)continue;
  jobs.sort((a,b)=>a.startDate.localeCompare(b.startDate));
  // chain: keep jobs whose start is within `days` of the previous job
  let cluster=[jobs[0]];
  const flush=()=>{if(cluster.length>1)rows.push({
   address:cluster[0].address,count:cluster.length,
   filed:cluster.filter(j=>j.filed).length,
   firstStart:cluster[0].startDate,lastStart:cluster[cluster.length-1].startDate,
   spanDays:Math.round((Date.parse(cluster[cluster.length-1].startDate)-Date.parse(cluster[0].startDate))/86400000),
   jobs:cluster});};
  for(let i=1;i<jobs.length;i++){
   const gap=Math.round((Date.parse(jobs[i].startDate)-Date.parse(jobs[i-1].startDate))/86400000);
   if(gap<=days)cluster.push(jobs[i]);else{flush();cluster=[jobs[i]];}}
  flush();}
 rows.sort((a,b)=>a.firstStart.localeCompare(b.firstStart));
 const doubleFiled=rows.filter(r=>r.filed>1).length;
 return {asOf:today,days,rows,flagged:rows.length,doubleFiled,
  verdict:rows.length?`${rows.length} same-site collision(s) within ${days}d (${doubleFiled} with >1 filed notice) — first ${rows[0].address} ${rows[0].firstStart}.`
   :"No same-site start collisions.",
  note:"Read-only; address match is normalized-text heuristic, window is a hypothesis. Verify phases vs duplicates."};}
