// Portfolio revision watchlist: every filed notice whose quantity growth or
// start-date change triggers (or nearly triggers) a revised notification.
// Per-entity logic lives in logic.js revisionInfo; this aggregates it so a
// revision trigger can't hide inside one project page. Read-only.
import {revisionInfo} from "./logic.js";
import {packFor} from "./rules.js";
export function revisionWatchlist(db,today){
 const rows=[];let filed=0;
 for(const e of db.entities||[]){
  const m=e.meta||{};
  if(!m.noticeDate)continue; // unfiled: nothing to revise yet
  filed++;
  const info=revisionInfo(e);
  const rp=packFor(m.state).revisionPct??20;
  const maxPct=Math.max(info.sqPct??-Infinity,info.linPct??-Infinity);
  const near=!info.required&&maxPct>=rp-5; // within 5 pts of the trigger
  if(!info.required&&!near)continue;
  rows.push({id:e.id,name:e.name||"",state:packFor(m.state).code,
   status:info.required?"required":"near",
   reason:info.quantityTrigger?"quantity up ≥"+rp+"%":info.dateChanged?"start date changed since notice":"quantity within 5 pts of "+rp+"% trigger",
   sqPct:info.sqPct,linPct:info.linPct,thresholdPct:rp,
   startDate:m.startDate||null,originalStartDate:m.originalStartDate||null,
   packet:"/api/entities/"+e.id+"/packet?format=revision"});
 }
 rows.sort((a,b)=>(a.status===b.status?0:a.status==="required"?-1:1)||
  Math.max(b.sqPct??-1e9,b.linPct??-1e9)-Math.max(a.sqPct??-1e9,a.linPct??-1e9));
 return{asOf:today,filedCount:filed,
  requiredCount:rows.filter(r=>r.status==="required").length,
  nearCount:rows.filter(r=>r.status==="near").length,rows,
  note:"Triggers use each jurisdiction pack's revision threshold (federal default ≥20%, 40 CFR 61.145(b)(2)); verify current agency rules before filing a revision."};
}
