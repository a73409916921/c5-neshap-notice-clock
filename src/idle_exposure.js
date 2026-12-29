// Idle-day exposure: dollarize the start gate. Every NO-GO project is a crew
// that cannot legally start on the planned day; exposure = crew size × day
// rate × expected idle days. Rates are hypotheses (no customer evidence),
// overridable per call. Read-only, no contact.
import {startGate} from "./start_gate.js";
export function idleExposure(db,today,opts={}){
 const crewSize=opts.crewSize??5, dayRate=opts.dayRate??650, idleDays=opts.idleDays??1;
 const g=startGate(db,today);
 const rows=g.projects.filter(p=>p.gate!=="GO").map(p=>({
  project:p.project,state:p.state,start:p.startDate,gate:p.gate,
  exposure:p.gate==="NO-GO"?crewSize*dayRate*idleDays:Math.round(crewSize*dayRate*idleDays/4),
  blockers:p.noGo,risks:p.risk}));
 const total=rows.reduce((s,r)=>s+r.exposure,0);
 return{asOf:today,assumptions:{crewSize,dayRate,idleDays,
   note:"Hypothesis rates — replace with the firm's real crew cost. No customer evidence."},
  rows,totalExposure:total,
  verdict:total?`$${total.toLocaleString()} of crew time exposed if blockers aren't cleared before start.`
   :"No idle-day exposure: every upcoming project is GO."};
}
