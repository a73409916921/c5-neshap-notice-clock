// Week-ahead starts (schedule protection): jobs starting in the next N
// days (default 7) with notice filed or not — Monday ops view. Unfiled
// near starts are the idle-crew risk.
export function weekAheadReport(db={},today,{days=7}={}){
 const t=Date.parse(today),end=t+days*86400000,rows=[];
 for(const e of db.entities||[]){const m=e.meta||{};if(!m.startDate)continue;
  const s=Date.parse(m.startDate);if(s<t||s>end)continue;
  rows.push({id:e.id,name:e.name,state:m.state||null,startDate:m.startDate,
   inDays:Math.round((s-t)/86400000),noticeFiled:!!m.noticeDate,
   crew:m.crew||null});}
 rows.sort((a,b)=>a.inDays-b.inDays);
 const unfiled=rows.filter(r=>!r.noticeFiled);
 return {asOf:today,days,starts:rows,unfiledCount:unfiled.length,
  verdict:rows.length?`${rows.length} start(s) in next ${days}d, ${unfiled.length} without notice filed${unfiled.length?` — first risk ${unfiled[0].name} in ${unfiled[0].inDays}d`:""}.`
   :`No starts in next ${days}d.`,
  note:"Read-only planning view; nothing filed or sent."};}
