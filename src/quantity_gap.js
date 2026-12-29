// Quantity gaps (schedule protection): upcoming jobs with no RACM
// quantity recorded (meta.sqft / meta.linearFt, the canonical fields seed/logic use) — fee + threshold checks
// can't run, notice stalls. Worst-first.
export function quantityGapReport(db={},today,{days=30}={}){
 const t=Date.parse(today),rows=[];
 for(const e of db.entities||[]){const m=e.meta||{};
  if(!m.startDate)continue;
  // Canonical fields are sqft/linearFt (seed.js, logic.js); sqFt/linFt
  // accepted as legacy aliases. 0+0 = nothing recorded, still a gap.
  if((+m.sqft>0)||(+m.linearFt>0)||(+m.sqFt>0)||(+m.linFt>0))continue;
  const inDays=Math.round((Date.parse(m.startDate)-t)/86400000);
  if(inDays>days)continue;
  rows.push({id:e.id,name:e.name,state:m.state||null,startDate:m.startDate,inDays});}
 rows.sort((a,b)=>a.inDays-b.inDays);
 return {asOf:today,days,rows,flagged:rows.length,
  verdict:rows.length?`${rows.length} upcoming job(s) with no quantity — fee/threshold checks blocked; first ${rows[0].name} in ${rows[0].inDays}d.`
   :"Every upcoming job has a quantity recorded.",
  note:"Read-only; window is a hypothesis."};}
