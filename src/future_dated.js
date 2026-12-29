// Future-dated claims (schedule protection / false-protection removal):
// data_quality flags notice-after-start and impossible dates, but not a
// claim dated after today. A noticeDate in the future reads as "filed"
// everywhere (ledger protected, readiness, exports) before any filing
// happened; a future surveyDate reads as a fresh survey; a future-dated
// evidence record proves nothing yet. This report names upcoming/overdue
// starts carrying such claims so the date is corrected or the claim is
// treated as not-yet-done. Read-only; window is a hypothesis. Nobody is
// contacted.
import {isRealDate} from "./data_quality.js";

const ahead=(date,today)=>Math.round((Date.parse(date+"T12:00:00Z")-Date.parse(today+"T12:00:00Z"))/86400e3);

export function futureDatedReport(db={},today,{days=30}={}){
 const win=Number(days)>0?Number(days):30,rows=[];
 for(const e of db.entities||[]){const m=e?.meta||{};
  if(!isRealDate(m.startDate))continue;
  const inDays=ahead(m.startDate,today);
  if(inDays>win)continue;
  const claims=[];
  if(isRealDate(m.noticeDate)&&m.noticeDate>today)
   claims.push({kind:"notice",date:m.noticeDate,daysAhead:ahead(m.noticeDate,today)});
  if(isRealDate(m.surveyDate)&&m.surveyDate>today)
   claims.push({kind:"survey",date:m.surveyDate,daysAhead:ahead(m.surveyDate,today)});
  for(const r of Array.isArray(e.records)?e.records:[])
   if(isRealDate(r?.date)&&r.date>today)
    claims.push({kind:"record",date:r.date,daysAhead:ahead(r.date,today),title:r.title||r.note||"record"});
  if(!claims.length)continue;
  claims.sort((a,b)=>b.daysAhead-a.daysAhead);
  rows.push({id:e.id,name:e.name,state:m.state||null,startDate:m.startDate,inDays,
   owner:m.owner||null,claims,kinds:[...new Set(claims.map(c=>c.kind))],
   maxDaysAhead:claims[0].daysAhead,
   urgency:inDays<0?"overdue":inDays<=7?"critical":"soon",
   warning:`${claims.map(c=>`${c.kind} dated ${c.date} (${c.daysAhead}d ahead)`).join(", ")} — a future-dated claim is not done yet; correct the date or treat it as unfiled/undone so protection is not overstated.`});}
 rows.sort((a,b)=>a.inDays-b.inDays||(b.maxDaysAhead-a.maxDaysAhead)
  ||String(a.name).localeCompare(String(b.name)));
 const count=k=>rows.filter(r=>r.kinds.includes(k)).length;
 const notice=count("notice"),survey=count("survey"),record=count("record");
 const parts=[[notice,"notice"],[survey,"survey"],[record,"record"]].filter(([n])=>n).map(([n,k])=>`${n} ${k}`).join(", ");
 return {asOf:today,days:win,rows,flagged:rows.length,notice,survey,record,
  verdict:rows.length?`${rows.length} start(s) in next ${win}d with future-dated claim(s) (${parts}) — first ${rows[0].name} ${rows[0].inDays<0?Math.abs(rows[0].inDays)+"d ago":"in "+rows[0].inDays+"d"}, furthest ${Math.max(...rows.map(r=>r.maxDaysAhead))}d ahead.`
   :`No start in next ${win}d carries a notice, survey, or record dated after today.`,
  note:"Read-only; window is a hypothesis. A scheduled filing/survey belongs in a plan field, not noticeDate/surveyDate — those fields assert completion. No customer evidence."};}
