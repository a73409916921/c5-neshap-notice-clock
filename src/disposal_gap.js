// Disposal gaps (schedule protection): upcoming/overdue starts where
// checklist.disposal ("Disposal / manifest arranged") is not done. Most
// notice forms require a waste transporter + disposal site at filing, so
// an unarranged disposal stalls the notice itself — and a filed notice
// with disposal still unarranged is an inconsistency to verify. Distinct
// from manifests.js (signed copy return after shipment). Read-only.
import {isRealDate} from "./data_quality.js";

export function disposalGapReport(db={},today,{days=30}={}){
 const win=Number(days)>0?Number(days):30,rows=[];
 for(const e of db.entities||[]){const m=e?.meta||{};
  if(!isRealDate(m.startDate))continue;
  if(e.checklist?.disposal===true)continue;
  const inDays=Math.round((Date.parse(m.startDate+"T12:00:00Z")-Date.parse(today+"T12:00:00Z"))/86400e3);
  if(inDays>win)continue;
  rows.push({id:e.id,name:e.name,state:m.state||null,startDate:m.startDate,inDays,
   owner:m.owner||null,crew:m.crew||null,noticeFiled:!!m.noticeDate,
   urgency:inDays<0?"overdue":inDays<=7?"critical":"soon",
   warning:m.noticeDate
    ?"Notice filed but disposal not marked arranged — verify transporter/disposal site on the filing matches reality."
    :"No disposal/manifest arranged — most notice forms need transporter + disposal site at filing."});}
 rows.sort((a,b)=>a.inDays-b.inDays||String(a.name).localeCompare(String(b.name)));
 const critical=rows.filter(r=>r.urgency!=="soon").length;
 const filed=rows.filter(r=>r.noticeFiled).length;
 return {asOf:today,days:win,rows,flagged:rows.length,critical,filedButUnarranged:filed,
  verdict:rows.length?`${rows.length} start(s) in next ${win}d with no disposal arranged (${critical} overdue/critical${filed?`, ${filed} already filed`:''}) — first ${rows[0].name} ${rows[0].inDays<0?Math.abs(rows[0].inDays)+"d ago":"in "+rows[0].inDays+"d"}.`
   :`Every start in next ${win}d has disposal arranged.`,
  note:"Read-only; window is a hypothesis. Verify transporter/disposal requirements per jurisdiction; not legal advice. No customer evidence."};}
