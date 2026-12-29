// Human-confirm gaps (schedule protection / liability): the deep-research
// report's moat note — "Liability: wrong deadline/fee advice — need
// disclaimers, source citations per rule, human-confirm step." Citations
// ship in every pack; this is the missing human-confirm step as a check:
// upcoming starts whose deadline/fee has not been human-confirmed against
// the cited source (meta.humanConfirmed !== true), split filed (already
// submitted on an unverified deadline/fee — worst) vs unfiled (confirm
// before filing). Read-only; window is a hypothesis. Nobody contacted.
import {isRealDate} from "./data_quality.js";

const diff=(a,b)=>Math.round((Date.parse(a+"T12:00:00Z")-Date.parse(b+"T12:00:00Z"))/86400e3);

export function humanConfirmGapReport(db={},today,{days=30}={}){
 const win=Number(days)>0?Number(days):30,rows=[];
 for(const e of Array.isArray(db.entities)?db.entities:[]){
  const m=e?.meta||{};
  if(!isRealDate(m.startDate))continue;
  const inDays=diff(m.startDate,today);
  if(inDays>win)continue;
  if(m.humanConfirmed===true)continue;
  const filed=isRealDate(m.noticeDate);
  rows.push({id:e.id,name:e.name,state:m.state||null,startDate:m.startDate,
   inDays,noticeFiled:filed,
   confirmedBy:m.humanConfirmedBy||null,
   owner:m.owner||null,
   urgency:inDays<0?"overdue":inDays<=7?"critical":"soon",
   warning:filed
    ?"notice already filed but no human confirmed the deadline/fee against the cited source — verify now; a wrong deadline/fee idles the crew"
    :"no human has confirmed the deadline/fee against the cited source — confirm before filing"});}
 rows.sort((a,b)=>(b.noticeFiled-a.noticeFiled)||a.inDays-b.inDays
  ||String(a.name).localeCompare(String(b.name)));
 const filed=rows.filter(r=>r.noticeFiled).length;
 const unfiled=rows.length-filed;
 return {asOf:today,days:win,rows,flagged:rows.length,filed,unfiled,
  verdict:rows.length?`${rows.length} start(s) in next ${win}d without a human-confirmed deadline/fee (${filed} already filed unconfirmed, ${unfiled} unfiled) — first ${rows[0].name} ${rows[0].inDays<0?Math.abs(rows[0].inDays)+"d ago":"in "+rows[0].inDays+"d"}.`
   :`Every start in next ${win}d has a human-confirmed deadline/fee.`,
  note:"Read-only; window is a hypothesis. Flagged = meta.humanConfirmed is not true. Implements the deep-research human-confirm step for deadline/fee liability; citations ship per rule pack. Not legal advice. No customer evidence."};}
