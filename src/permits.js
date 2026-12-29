// Compliance-OS module: permit / license renewal calendar (firm + project permits).
import {isRealDate} from "./data_quality.js";
export function validatePermit(b){const errs=[];
 const name=String(b?.name||"").trim(),expires=String(b?.expires||"").trim();
 if(!name)errs.push("name required");
 if(!isRealDate(expires))errs.push("expires must be a real calendar date (YYYY-MM-DD)");
 return{errs,entry:{name,expires,agency:String(b?.agency||"").trim(),state:String(b?.state||"").trim().toUpperCase()}};}
export function permitStatus(p,today){
 const days=Math.round((new Date(p.expires+"T12:00:00Z")-new Date(today+"T12:00:00Z"))/86400000);
 return{...p,daysLeft:days,status:days<0?"expired":days<=45?"renew-soon":"ok",
  blocker:days<0?`${p.name} expired ${p.expires}`:null};}
export const permitReport=(l,t)=>l.map(p=>permitStatus(p,t)).sort((a,b)=>a.daysLeft-b.daysLeft);
const add=(d,n)=>{const x=new Date(d+"T12:00:00Z");x.setUTCDate(x.getUTCDate()+n);return x.toISOString().slice(0,10);};
export const seedPermits=today=>[{id:"per-1",name:"SAMPLE WA contractor license",agency:"WA L&I",expires:add(today,20)},
 {id:"per-2",name:"SAMPLE CO abatement permit",agency:"CDPHE",expires:add(today,200)}];
export function permitReminders(list,today){
 return permitReport(list,today).filter(p=>p.status!=="ok").map(p=>({
  project:p.name,id:p.id,when:p.expires,label:"permit "+p.status,deadline:p.expires,
  startDate:p.expires,state:"—",overdue:p.status==="expired",dueToday:p.expires===today}));}
