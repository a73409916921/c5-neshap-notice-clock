// Compliance-OS module 2: project permit/inspection/disposal milestone calendar.
// Verified wait periods come from C5 rule packs; anything else is user-defined. Not legal advice.
import {RULE_PACKS,isFederalHoliday} from "./rules.js";
import {workingDaysBefore} from "./logic.js";
import {isRealDate} from "./data_quality.js";
export const MILESTONE_KINDS=["permit-obtained","start-notice","pre-inspection","final-clearance","waste-disposal","closeout","custom"];
export function addDays(dateStr,n,dayType="calendar",holidaysExcluded=false){
 if(dayType==="working"){ // forward working days
  const d=new Date(dateStr+"T12:00:00Z");let c=0,step=n<0?-1:1,left=Math.abs(n);
  while(c<left){d.setUTCDate(d.getUTCDate()+step);const w=d.getUTCDay(),iso=d.toISOString().slice(0,10);
   if(w!==0&&w!==6&&!(holidaysExcluded&&isFederalHoliday(iso)))c++;}
  return d.toISOString().slice(0,10);}
 const d=new Date(dateStr+"T12:00:00Z");d.setUTCDate(d.getUTCDate()+n);return d.toISOString().slice(0,10);}
export function validateMilestone(b){const errs=[];
 const project=String(b?.project||"").trim(),kind=String(b?.kind||"custom").trim();
 const startDate=String(b?.startDate||"").trim(),due=String(b?.due||"").trim();
 const state=String(b?.state||"").trim().toUpperCase();
 const offsetDays=b?.offsetDays==null?null:Number(b.offsetDays);
 const dayType=b?.dayType==="working"?"working":"calendar";
 if(!project)errs.push("project required");
 if(!MILESTONE_KINDS.includes(kind))errs.push("kind must be one of "+MILESTONE_KINDS.join(", "));
 if(due&&!isRealDate(due))errs.push("due must be a real calendar date (YYYY-MM-DD)");
 if(startDate&&!isRealDate(startDate))errs.push("startDate must be a real calendar date (YYYY-MM-DD)");
 if(offsetDays!=null&&(!Number.isFinite(offsetDays)||Math.abs(offsetDays)>3650))errs.push("offsetDays out of range");
 if(!due&&!(startDate&&(offsetDays!=null||kind==="start-notice")))errs.push("provide due, or startDate with offsetDays (or start-notice with state)");
 return{errs,entry:{project,kind,label:String(b?.label||kind).trim().slice(0,120),state,startDate:isRealDate(startDate)?startDate:null,due:isRealDate(due)?due:null,offsetDays,dayType,done:!!b?.done}};}
export function resolveMilestone(m){
 // start-notice derives from verified pack wait period when state pack exists
 if(m.kind==="start-notice"&&m.startDate&&m.state){
  const pack=RULE_PACKS[m.state];
  if(pack){const cal=pack.timing==="calendar";
   const due=cal?addDays(m.startDate,-pack.noticeWorkingDays):workingDaysBefore(m.startDate,pack.noticeWorkingDays,pack.holidaysExcluded);
   return{...m,due,source:"rule-pack",citation:pack.citation,note:`${pack.noticeWorkingDays} ${cal?"calendar":"working"} days before start (${pack.citation})`};}
  return{...m,source:"user-defined",note:"No verified pack for "+m.state+"; user-defined date required"};}
 if(m.due)return{...m,source:"user-defined",note:"User-defined date"};
 if(m.startDate&&m.offsetDays!=null)return{...m,due:addDays(m.startDate,m.offsetDays,m.dayType),source:"user-defined",note:`${m.offsetDays} ${m.dayType} days from start (user-defined)`};
 return{...m,due:null,source:"user-defined",note:"No date resolved"};}
export function milestoneStatus(m,today){const r=resolveMilestone(m);
 const days=r.due?Math.round((new Date(r.due+"T12:00:00Z")-new Date(today+"T12:00:00Z"))/86400000):null;
 return{...r,daysLeft:days,status:m.done?"done":days==null?"unscheduled":days<0?"overdue":days<=7?"due-soon":"scheduled",
  blocker:!m.done&&days!=null&&days<0?`${r.label} overdue ${r.due}`:null};}
export const milestoneReport=(l,t)=>l.map(m=>milestoneStatus(m,t)).sort((a,b)=>String(a.due||"9999").localeCompare(String(b.due||"9999")));
export function milestoneReminders(list,today){
 return milestoneReport(list,today).filter(m=>m.status==="overdue"||m.status==="due-soon").map(m=>({
  project:m.project,id:m.id,when:m.due,label:"milestone "+m.label+" "+m.status,deadline:m.due,
  startDate:m.startDate||m.due,state:m.state||"—",overdue:m.status==="overdue",dueToday:m.due===today}));}
export const seedMilestones=today=>[
 {id:"ms-1",project:"Riverside School renovation",kind:"start-notice",label:"start-notice",state:"TX",startDate:addDays(today,21),due:null,offsetDays:null,dayType:"calendar",done:false},
 {id:"ms-2",project:"Riverside School renovation",kind:"permit-obtained",label:"permit-obtained",state:"TX",startDate:addDays(today,21),due:addDays(today,3),offsetDays:null,dayType:"calendar",done:false},
 {id:"ms-3",project:"Riverside School renovation",kind:"final-clearance",label:"final-clearance",state:"TX",startDate:addDays(today,21),due:null,offsetDays:5,dayType:"working",done:false},
 {id:"ms-4",project:"Riverside School renovation",kind:"closeout",label:"closeout",state:"TX",startDate:addDays(today,21),due:addDays(today,-2),offsetDays:null,dayType:"calendar",done:false}];
