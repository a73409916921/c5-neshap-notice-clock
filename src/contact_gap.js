// Contact gaps: NESHAP notices name an operator/site contact the
// agency or inspector can reach; this audits that each upcoming
// start records one (meta.contactName plus a phone or email),
// filed first — a filed notice with no reachable contact stalls
// revision/confirmation callbacks. Two tiers: missing (no name)
// vs unreachable (name but no phone/email). Read-only; window is
// a hypothesis. Nobody is contacted.
import {isRealDate} from "./data_quality.js";

const diff=(a,b)=>Math.round((Date.parse(a+"T12:00:00Z")-Date.parse(b+"T12:00:00Z"))/86400e3);
const str=v=>typeof v==="string"&&v.trim()?v.trim():null;

export function contactGapReport(db={},today,{days=30}={}){
 const win=Number(days)>0?Number(days):30,rows=[];
 for(const e of Array.isArray(db.entities)?db.entities:[]){
  const m=e?.meta||{};
  if(!isRealDate(m.startDate))continue;
  const inDays=diff(m.startDate,today);
  if(inDays>win)continue;
  const name=str(m.contactName)||str(m.contact);
  const reach=str(m.contactPhone)||str(m.contactEmail)||str(m.phone)||str(m.email);
  if(name&&reach)continue;
  const tier=name?"unreachable":"missing";
  rows.push({id:e.id,name:e.name,state:m.state||null,startDate:m.startDate,
   inDays,owner:m.owner||null,noticeFiled:isRealDate(m.noticeDate),tier,
   urgency:inDays<0?"overdue":inDays<=7?"critical":"soon",
   warning:tier==="missing"
    ?`${isRealDate(m.noticeDate)?"notice filed":"start planned"} with no site/operator contact on record — agency/inspector has nobody to reach`
    :`contact ${name} named with no phone/email on record — unreachable for revision/confirmation callbacks`});}
 rows.sort((a,b)=>(b.noticeFiled-a.noticeFiled)
  ||((a.tier==="missing"?0:1)-(b.tier==="missing"?0:1))||a.inDays-b.inDays
  ||String(a.name).localeCompare(String(b.name)));
 const filed=rows.filter(r=>r.noticeFiled).length;
 const missing=rows.filter(r=>r.tier==="missing").length;
 return {asOf:today,days:win,rows,flagged:rows.length,filed,missing,
  unreachable:rows.length-missing,
  verdict:rows.length?`${rows.length} start(s) in next ${win}d without a reachable site contact (${missing} missing, ${rows.length-missing} unreachable; ${filed} already filed) — first ${rows[0].name} ${rows[0].inDays<0?Math.abs(rows[0].inDays)+"d ago":"in "+rows[0].inDays+"d"}.`
   :`Every start in next ${win}d records a reachable site contact.`,
  note:"Read-only; window is a hypothesis. Owner assignment is owner_gap's seam; client naming is client_gap's. No customer evidence."};}
