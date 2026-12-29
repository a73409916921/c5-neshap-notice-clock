// Disposal-site-pin gaps: most notice forms require the disposal
// site at filing (see disposal_gap.js); disposal_gap only checks
// the checklist tick and transporter_pin_gap only the carrier.
// This audits that each upcoming start records the disposal site
// (meta.disposalSite), filed first — a filed notice with no site
// on record cannot prove where the waste was named to go.
// Read-only; window is a hypothesis. Nobody is contacted.
import {isRealDate} from "./data_quality.js";

const diff=(a,b)=>Math.round((Date.parse(a+"T12:00:00Z")-Date.parse(b+"T12:00:00Z"))/86400e3);

export function disposalSitePinGapReport(db={},today,{days=30}={}){
 const win=Number(days)>0?Number(days):30,rows=[];
 for(const e of Array.isArray(db.entities)?db.entities:[]){
  const m=e?.meta||{};
  if(!isRealDate(m.startDate))continue;
  const inDays=diff(m.startDate,today);
  if(inDays>win)continue;
  if(typeof m.disposalSite==="string"&&m.disposalSite.trim())continue;
  rows.push({id:e.id,name:e.name,state:m.state||null,startDate:m.startDate,
   inDays,owner:m.owner||null,noticeFiled:isRealDate(m.noticeDate),
   urgency:inDays<0?"overdue":inDays<=7?"critical":"soon",
   warning:`${isRealDate(m.noticeDate)?"notice filed":"start planned"} with no disposal site on record — cannot prove where the waste was named to go`});}
 rows.sort((a,b)=>(b.noticeFiled-a.noticeFiled)||a.inDays-b.inDays
  ||String(a.name).localeCompare(String(b.name)));
 const filed=rows.filter(r=>r.noticeFiled).length;
 return {asOf:today,days:win,rows,flagged:rows.length,filed,
  verdict:rows.length?`${rows.length} start(s) in next ${win}d with no disposal site on record (${filed} already filed) — first ${rows[0].name} ${rows[0].inDays<0?Math.abs(rows[0].inDays)+"d ago":"in "+rows[0].inDays+"d"}.`
   :`Every start in next ${win}d records its disposal site.`,
  note:"Read-only; window is a hypothesis. Verify disposal-site requirements per jurisdiction; not legal advice. No customer evidence."};}
