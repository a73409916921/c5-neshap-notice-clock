// Renewal start-by: expiry dates alone hide processing lead time. A permit
// expiring in 20 days is already late to renew if the agency takes 30.
// This back-dates each credential/permit expiry by a configurable lead
// time to the latest safe day to START the renewal, and flags items whose
// start-by has passed even though expiry has not. Read-only, nothing sent.
import {isRealDate} from "./data_quality.js";
const addDays=(d,n)=>{const x=new Date(d+"T12:00:00Z");x.setUTCDate(x.getUTCDate()+n);return x.toISOString().slice(0,10);};
const clamp=(v,def,lo,hi)=>v==null||v===""?def:Math.max(lo,Math.min(hi,Number(v)||def));
export function renewalStartReport(db={},today,{leadDays=30,windowDays=14}={}){
 leadDays=clamp(leadDays,30,0,365);
 windowDays=clamp(windowDays,14,0,180);
 const soonEnd=addDays(today,windowDays);
 const rows=[];
 const push=(kind,id,name,expires,owner)=>{
  if(!isRealDate(expires||""))return;
  const startBy=addDays(expires,-leadDays);
  const band=expires<today?"expired"
   :startBy<today?"start-overdue"
   :startBy<=soonEnd?"start-soon":"ok";
  rows.push({kind,id:id||"",name,expires,startBy,band,
   daysToExpiry:Math.round((Date.parse(expires+"T12:00:00Z")-Date.parse(today+"T12:00:00Z"))/86400e3),
   ...(owner!==undefined?{owner:owner||"unassigned"}:{})});};
 for(const c of db.credentials||[])push("credential",c.id,`${c.name} (${c.type})`,c.expires,c.owner);
 for(const p of db.permits||[])push("permit",p.id,p.name,p.expires);
 rows.sort((a,b)=>a.startBy.localeCompare(b.startBy)||a.name.localeCompare(b.name));
 const counts={expired:0,"start-overdue":0,"start-soon":0,ok:0};
 for(const r of rows)counts[r.band]++;
 const urgent=rows.filter(r=>r.band==="expired"||r.band==="start-overdue");
 return {asOf:today,leadDays,windowDays,rows,counts,urgent,
  verdict:urgent.length
   ?`${urgent.length} renewal(s) already past their start-by date at ${leadDays}d lead time (${counts.expired} expired, ${counts["start-overdue"]} start-overdue) — start today or accept a lapse. Next: ${urgent[0].name}, expires ${urgent[0].expires}.`
   :counts["start-soon"]
    ?`No renewal past start-by; ${counts["start-soon"]} must start within ${windowDays} day(s) at ${leadDays}d lead time.`
    :`All renewals have slack: nothing must start within ${windowDays} day(s) at ${leadDays}d lead time.`,
  note:"Lead time is a hypothesis — set ?leadDays= to the agency's real processing time per renewal type. Expiry dates as recorded; verify with the issuing authority. No customer evidence."};}
