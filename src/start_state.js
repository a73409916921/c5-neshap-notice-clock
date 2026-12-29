// Start-state board: upcoming starts grouped by state (jurisdiction load),
// filed/unfiled split + soonest start per state. Missing state bucketed as
// "??" so it cannot hide. Complements state_gap (per-job gaps) and
// filing_batch (deadline batches): this is the portfolio load view.
export function startStateReport(db={},today){
 const byState=new Map();let total=0,unfiled=0,missingState=0;
 for(const e of db.entities||[]){
  const m=e.meta||{};if(!m.startDate||m.startDate<today)continue;
  const st=m.state?String(m.state).trim().toUpperCase():"??";
  if(st==="??")missingState++;
  let r=byState.get(st);
  if(!r){r={state:st,total:0,filed:0,unfiled:0,soonest:m.startDate};byState.set(st,r);}
  r.total++;total++;
  if(m.startDate<r.soonest)r.soonest=m.startDate;
  if(m.noticeDate)r.filed++;else{r.unfiled++;unfiled++;}}
 const rows=[...byState.values()].sort((a,b)=>b.total-a.total||a.soonest.localeCompare(b.soonest)||a.state.localeCompare(b.state));
 return {asOf:today,rows,total,unfiled,missingState,states:rows.length,
  verdict:total?`${total} upcoming start(s) across ${rows.length} state(s), ${unfiled} unfiled; busiest ${rows[0].state} (${rows[0].total}).`
   :"No upcoming starts.",
  note:"Read-only jurisdiction-load view; verify deadlines; not legal advice."};}
