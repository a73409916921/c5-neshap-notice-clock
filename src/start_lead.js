// Start-lead board: upcoming starts by days-until-start band,
// filed/unfiled split; unfiled inside 14d is the schedule risk.
const BANDS=[[0,7,"0-7d"],[8,14,"8-14d"],[15,30,"15-30d"],[31,60,"31-60d"],[61,Infinity,"61d+"]];
export function startLeadReport(db,today){
 const rows=BANDS.map(([lo,hi,band])=>({band,lo,hi:hi===Infinity?null:hi,total:0,filed:0,unfiled:0}));
 let total=0,unfiled=0,tightUnfiled=0;
 const t=Date.parse(today+"T00:00:00Z");
 for(const e of db.entities||[]){
  const m=e.meta||{};if(!m.startDate||m.startDate<today)continue;
  const d=Math.round((Date.parse(m.startDate+"T00:00:00Z")-t)/864e5);
  const r=rows.find(b=>d>=b.lo&&(b.hi===null||d<=b.hi));if(!r)continue;
  r.total++;total++;
  if(m.noticeDate)r.filed++;else{r.unfiled++;unfiled++;if(d<=14)tightUnfiled++;}}
 return {rows,total,unfiled,tightUnfiled,
  verdict:total?`${total} upcoming start(s), ${unfiled} unfiled; ${tightUnfiled} unfiled within 14d${tightUnfiled?" — file those first":""}.`
   :"No upcoming starts."};}
