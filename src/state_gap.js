// State gaps (schedule protection): upcoming/overdue starts with no
// meta.state, or a state with no dedicated rule pack (federal fallback
// silently applies — wrong clock/fee risk). Worst-first.
import {RULE_PACKS} from "./rules.js";
export function stateGapReport(db={},today,{days=30}={}){
 const t=Date.parse(today),rows=[];
 for(const e of db.entities||[]){const m=e.meta||{};
  if(!m.startDate)continue;
  const st=m.state?String(m.state).toUpperCase():null;
  if(st&&RULE_PACKS[st])continue;
  const inDays=Math.round((Date.parse(m.startDate)-t)/86400000);
  if(inDays>days)continue;
  rows.push({id:e.id,name:e.name,state:st,startDate:m.startDate,inDays,
   issue:st?"no dedicated rule pack — federal fallback":"no state recorded"});}
 rows.sort((a,b)=>a.inDays-b.inDays);
 return {asOf:today,days,rows,flagged:rows.length,
  verdict:rows.length?`${rows.length} start(s) with state gap — first ${rows[0].name} in ${rows[0].inDays}d (${rows[0].issue}).`
   :"Every upcoming start maps to a rule pack.",
  note:"Read-only; window is a hypothesis."};}
