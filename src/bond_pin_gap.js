// Bond-pin gaps: insurance-pin checks a COI reference and credential-pin
// checks a credential number, but neither pins a performance/payment bond
// for this start. This audits that each upcoming start records its bond
// reference (meta.bondRef), filed first — a filed notice with no bond
// reference cannot prove bonding was evidenced before work starts. Read-only; window is a hypothesis.
// Nobody is contacted.
import {isRealDate} from "./data_quality.js";

const diff=(a,b)=>Math.round((Date.parse(a+"T12:00:00Z")-Date.parse(b+"T12:00:00Z"))/86400e3);

export function bondPinGapReport(db={},today,{days=30}={}){
 const win=Number(days)>0?Number(days):30,rows=[];
 for(const e of Array.isArray(db.entities)?db.entities:[]){
  const m=e?.meta||{};
  if(!isRealDate(m.startDate))continue;
  const inDays=diff(m.startDate,today);
  if(inDays>win)continue;
  if(typeof m.bondRef==="string"&&m.bondRef.trim())continue;
  rows.push({id:e.id,name:e.name,state:m.state||null,startDate:m.startDate,
   inDays,owner:m.owner||null,noticeFiled:isRealDate(m.noticeDate),
   urgency:inDays<0?"overdue":inDays<=7?"critical":"soon",
   warning:`${isRealDate(m.noticeDate)?"notice filed":"start planned"} with no bond reference on record \u2014 cannot prove bonding was evidenced before work starts`});}
 rows.sort((a,b)=>(b.noticeFiled-a.noticeFiled)||a.inDays-b.inDays
  ||String(a.name).localeCompare(String(b.name)));
 const filed=rows.filter(r=>r.noticeFiled).length;
 return {asOf:today,days:win,rows,flagged:rows.length,filed,
  verdict:rows.length?`${rows.length} start(s) in next ${win}d with no bond reference on record (${filed} already filed) \u2014 first ${rows[0].name} ${rows[0].inDays<0?Math.abs(rows[0].inDays)+"d ago":"in "+rows[0].inDays+"d"}.`
   :`Every start in next ${win}d records its bond reference.`,
  note:"Read-only; window is a hypothesis. Verify bonding requirements per jurisdiction/contract; not legal advice. No customer evidence."};}
