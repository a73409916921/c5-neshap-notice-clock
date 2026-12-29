// Custody-pin gaps: bulk samples only prove ACM content if the
// chain-of-custody form links each sample to the accredited lab that
// analysed it, but lab-pin only checks which lab, air-pin the air
// sample id, and survey-pin the survey reference. This audits that
// each upcoming start records its chain-of-custody reference
// (meta.chainOfCustodyRef), filed first — a filed notice with no
// custody reference on record cannot prove sample integrity from
// collection to analysis.
// Read-only; window is a hypothesis. Nobody is contacted.
import {isRealDate} from "./data_quality.js";

const diff=(a,b)=>Math.round((Date.parse(a+"T12:00:00Z")-Date.parse(b+"T12:00:00Z"))/86400e3);

export function custodyPinGapReport(db={},today,{days=30}={}){
 const win=Number(days)>0?Number(days):30,rows=[];
 for(const e of Array.isArray(db.entities)?db.entities:[]){
  const m=e?.meta||{};
  if(!isRealDate(m.startDate))continue;
  const inDays=diff(m.startDate,today);
  if(inDays>win)continue;
  if(typeof m.chainOfCustodyRef==="string"&&m.chainOfCustodyRef.trim())continue;
  rows.push({id:e.id,name:e.name,state:m.state||null,startDate:m.startDate,
   inDays,owner:m.owner||null,noticeFiled:isRealDate(m.noticeDate),
   urgency:inDays<0?"overdue":inDays<=7?"critical":"soon",
   warning:`${isRealDate(m.noticeDate)?"notice filed":"start planned"} with no chain-of-custody reference on record \u2014 cannot prove sample integrity from collection to analysis`});}
 rows.sort((a,b)=>(b.noticeFiled-a.noticeFiled)||a.inDays-b.inDays
  ||String(a.name).localeCompare(String(b.name)));
 const filed=rows.filter(r=>r.noticeFiled).length;
 return {asOf:today,days:win,rows,flagged:rows.length,filed,
  verdict:rows.length?`${rows.length} start(s) in next ${win}d with no chain-of-custody reference on record (${filed} already filed) \u2014 first ${rows[0].name} ${rows[0].inDays<0?Math.abs(rows[0].inDays)+"d ago":"in "+rows[0].inDays+"d"}.`
   :`Every start in next ${win}d records its chain-of-custody reference.`,
  note:"Read-only; window is a hypothesis. Verify chain-of-custody requirements per lab/jurisdiction; not legal advice. No customer evidence."};}
