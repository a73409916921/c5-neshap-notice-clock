// Filed-notice drift (schedule protection): notice-aging covers UNFILED
// notices past deadline and notice-revisions covers starts that moved vs
// the filed start. Neither catches a notice filed so long before a
// still-future start that the filing no longer describes the job (long-lead:
// quantities/crew/dates drift, some authorities time-limit notice validity),
// nor a filed notice whose start passed long ago with no closeout (zombie:
// authority expects work/completion that may never happen, or the job was
// cancelled without withdrawing the notice). Windows are hypotheses —
// validity periods vary by jurisdiction; verify with the delegated
// authority. Read-only; nothing filed, withdrawn, or sent.
import {isRealDate} from "./data_quality.js";

const DAY=86400000;
const diffDays=(a,b)=>Math.round((Date.parse(a+"T12:00:00Z")-Date.parse(b+"T12:00:00Z"))/DAY);
const norm=s=>String(s??"").trim().toLowerCase().replace(/\s+/g," ");

export function noticeDriftReport(db={},today,{maxLeadDays=60,zombieGraceDays=14}={}){
 const lead=Number(maxLeadDays)>0?Number(maxLeadDays):60;
 const grace=Number(zombieGraceDays)>=0?Number(zombieGraceDays):14;
 const closed=new Set((db.closeouts||[])
  .filter(c=>c&&c.items&&Object.keys(c.items).length&&Object.values(c.items).every(Boolean))
  .map(c=>norm(c.project)));
 const rows=[];
 for(const e of db.entities||[]){const m=e?.meta||{};
  if(!isRealDate(m.noticeDate)||!isRealDate(m.startDate))continue;
  const leadDays=diffDays(m.startDate,m.noticeDate);
  const sinceStart=diffDays(today,m.startDate);
  let kind=null;
  if(sinceStart>grace&&!closed.has(norm(e.name)))kind="zombie";
  else if(sinceStart<=0&&leadDays>lead)kind="long-lead";
  if(!kind)continue;
  rows.push({id:e.id,name:e.name,state:m.state||null,owner:m.owner||null,
   noticeDate:m.noticeDate,startDate:m.startDate,leadDays,
   daysSinceStart:Math.max(0,sinceStart),kind,
   severity:kind==="zombie"?(sinceStart>60?"stale":"aging"):(leadDays>lead*2?"stale":"aging"),
   action:kind==="zombie"
    ?`Start was ${sinceStart}d ago, notice still open, no closeout — confirm the job ran (file completion/closeout) or withdraw/cancel the notice with the authority.`
    :`Notice filed ${leadDays}d before start (>${lead}d window) — re-verify quantities, crew, and dates still match the filing; a revised notice may be required.`});}
 rows.sort((a,b)=>(a.kind===b.kind?0:a.kind==="zombie"?-1:1)
  ||(b.daysSinceStart-a.daysSinceStart)||(b.leadDays-a.leadDays)
  ||String(a.name).localeCompare(String(b.name)));
 const zombies=rows.filter(r=>r.kind==="zombie").length;
 return {asOf:today,maxLeadDays:lead,zombieGraceDays:grace,rows,
  flagged:rows.length,zombies,longLead:rows.length-zombies,
  verdict:rows.length
   ?`${rows.length} drifted filed notice(s) (${zombies} zombie, ${rows.length-zombies} long-lead) — first ${rows[0].name} (${rows[0].kind}, filed ${rows[0].noticeDate}, start ${rows[0].startDate}).`
   :"No drifted filed notices — every filing still describes a live, near-term job.",
  note:"Read-only; lead/grace windows are hypotheses, notice-validity periods vary by jurisdiction — verify; not legal advice. No customer evidence."};}
