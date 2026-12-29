// Filing-confirmation gap (schedule protection): notice marked filed but
// no confirmation/reference recorded = unprovable filing. If the authority
// never received it, the crew still idles. Flag by days since filed.
export function confirmationGapReport(db={},today){
 const gaps=[];
 for(const e of db.entities||[]){const m=e.meta||{};
  if(!m.noticeDate||m.confirmationId)continue;
  const age=Math.floor((Date.parse(today)-Date.parse(m.noticeDate))/86400000);
  gaps.push({id:e.id,name:e.name,state:m.state||"??",noticeDate:m.noticeDate,
   startDate:m.startDate||null,ageDays:age,
   severity:age>=7?"stale":age>=2?"aging":"fresh"});}
 gaps.sort((a,b)=>b.ageDays-a.ageDays);
 const stale=gaps.filter(g=>g.severity==="stale").length;
 return {asOf:today,gaps,gapCount:gaps.length,staleCount:stale,
  verdict:gaps.length?`${gaps.length} filed notice(s) with no confirmation recorded${stale?`, ${stale} stale (7d+)`:""} — worst ${gaps[0].name} filed ${gaps[0].noticeDate}. Record confirmation IDs or re-verify with the authority.`
   :"Every filed notice has a confirmation recorded.",
  note:"Read-only; nothing filed or sent. Not legal advice. No customer evidence."};}
