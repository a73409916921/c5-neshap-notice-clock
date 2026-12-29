// Start gate: one GO / GO-WITH-RISK / NO-GO per upcoming project, combining
// notice readiness (logic.js), credential coverage (coverage.js) and permit
// coverage (permit_coverage.js). Schedule protection in one answer: can this
// crew legally start on the planned day? Read-only.
import {readiness} from "./logic.js";
import {coverageReport} from "./coverage.js";
import {permitCoverageReport} from "./permit_coverage.js";
export function startGate(db,today){
 const cred=new Map(coverageReport(db,today).projects.map(p=>[p.id,p]));
 const permit=new Map(permitCoverageReport(db,today).projects.map(p=>[p.id,p]));
 const rows=[];
 for(const e of db.entities||[]){
  const m=e.meta||{};
  if(!m.startDate||m.startDate<today)continue;
  const r=readiness(e,today);
  const c=cred.get(e.id),p=permit.get(e.id);
  const noGo=[...r.blockers];
  const risk=[...r.warnings];
  if(c?.status==="uncovered")noGo.push("No credential valid in "+c.state+" at start");
  else if(c?.status==="thin")risk.push("Credential coverage thin (expires ≤30d after start)");
  if(p?.status==="expired-before-start")noGo.push("Every matching permit expires before start");
  else if(p?.status==="no-matching-permit")risk.push("No permit matching state on file (heuristic — verify)");
  else if(p?.status==="thin")risk.push("Permit coverage thin (expires ≤30d after start)");
  rows.push({id:e.id,project:e.name,state:m.state||"FED",startDate:m.startDate,
   gate:noGo.length?"NO-GO":risk.length?"GO-WITH-RISK":"GO",noGo,risk});
 }
 rows.sort((a,b)=>a.startDate.localeCompare(b.startDate));
 const counts={go:rows.filter(r=>r.gate==="GO").length,
  risk:rows.filter(r=>r.gate==="GO-WITH-RISK").length,
  noGo:rows.filter(r=>r.gate==="NO-GO").length};
 return{asOf:today,projects:rows,...counts,
  verdict:counts.noGo?`${counts.noGo} project(s) NO-GO at planned start — fix blockers or move the start, don't idle the crew.`
   :counts.risk?`${counts.risk} project(s) GO-WITH-RISK — clear warnings before mobilizing.`
   :"All upcoming projects GO."};
}
export function startGateCsv(db,today){
 const esc=s=>`"${String(s).replaceAll('"','""')}"`;
 const lines=["project,state,start,gate,no_go,risk"];
 for(const r of startGate(db,today).projects)
  lines.push([r.project,r.state,r.startDate,r.gate,r.noGo.join("; "),r.risk.join("; ")].map(esc).join(","));
 return lines.join("\n")+"\n";
}
