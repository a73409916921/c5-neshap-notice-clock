// Start-duration board: upcoming starts by duration band, filed split.
const BANDS=[[1,1,"1d"],[2,3,"2-3d"],[4,7,"4-7d"],[8,14,"8-14d"],[15,Infinity,"15d+"]];
export function startDurationReport(db,today){
 const rows=BANDS.map(([lo,hi,band])=>({band,total:0,filed:0,unfiled:0}));
 let total=0,unfiled=0,assumed=0;
 for(const e of db.entities||[]){
  const m=e.meta||{};if(!m.startDate||m.startDate<today)continue;
  let dur=Math.trunc(+m.durationDays);
  if(!(dur>0)){dur=1;assumed++;}
  const r=rows[BANDS.findIndex(([lo,hi])=>dur>=lo&&dur<=hi)];
  r.total++;total++;
  if(m.noticeDate)r.filed++;else{r.unfiled++;unfiled++;}}
 return {rows,total,unfiled,assumed,
  verdict:total?`${total} upcoming start(s), ${unfiled} unfiled; ${assumed} duration(s) assumed 1-day.`
   :"No upcoming starts."};}
