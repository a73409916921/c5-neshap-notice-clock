// Permit coverage at project start: credential coverage (coverage.js) checks
// people; this checks paper. A filed notice doesn't help if the firm/project
// permit for that state lapses before the crew mobilizes. Permits match a
// project by explicit `state` when present, else by the state code appearing
// as a word in the permit name/agency (seed permits are named that way).
// Read-only; matching is a heuristic — "no-matching-permit" means verify,
// not that no permit exists. Demo model, not legal advice.
const addDays=(d,n)=>{const x=new Date(d+"T12:00:00Z");x.setUTCDate(x.getUTCDate()+n);return x.toISOString().slice(0,10);};
function matches(p,state){
 if(p.state)return String(p.state).toUpperCase()===state;
 const text=`${p.name||""} ${p.agency||""}`.toUpperCase();
 return new RegExp(`(^|[^A-Z])${state}([^A-Z]|$)`).test(text);
}
export function permitCoverageReport(db={},today){
 const permits=db.permits||[];
 const rows=[];
 for(const e of db.entities||[]){
  const m=e.meta||{};
  if(!m.startDate||m.startDate<today)continue;
  const state=String(m.state||"FED").toUpperCase();
  const matched=permits.filter(p=>matches(p,state));
  const valid=matched.filter(p=>p.expires>=m.startDate);
  const thin=valid.filter(p=>p.expires<=addDays(m.startDate,30));
  rows.push({id:e.id,project:e.name,state,startDate:m.startDate,
   status:matched.length===0?"no-matching-permit"
    :valid.length===0?"expired-before-start"
    :thin.length===valid.length?"thin":"covered",
   permits:matched.map(p=>({name:p.name,agency:p.agency||"",expires:p.expires,
    validAtStart:p.expires>=m.startDate}))});
 }
 rows.sort((a,b)=>a.startDate.localeCompare(b.startDate));
 const expired=rows.filter(r=>r.status==="expired-before-start");
 const unknown=rows.filter(r=>r.status==="no-matching-permit");
 const thin=rows.filter(r=>r.status==="thin");
 return{asOf:today,projects:rows,expiredBeforeStart:expired.length,
  noMatchingPermit:unknown.length,thin:thin.length,
  verdict:expired.length?`${expired.length} upcoming project(s) start after every matching permit expires — renew before mobilizing.`
   :thin.length?`${thin.length} project(s) covered only by permits expiring within 30 days of start.`
   :unknown.length?`${unknown.length} project(s) have no permit matching their state on file — verify, matching is name/state heuristic.`
   :"Every upcoming project has permit coverage at start.",
  note:"Heuristic match (permit.state, else state code in name/agency). Verify permits; not legal advice."};
}
