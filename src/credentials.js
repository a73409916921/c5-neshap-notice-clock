// Compliance-OS wedge module: crew credential expiry tracking.
// AHERA/OSHA asbestos credentials need annual refreshers; an expired supervisor/worker
// card can idle a crew exactly like a missed notice — schedule protection.
import {isRealDate} from "./data_quality.js";
export const CRED_TYPES=["contractor-supervisor","worker","inspector","management-planner","project-designer","project-monitor"];
export function validateCredential(b){
 const errs=[];const name=String(b?.name||"").trim(),type=String(b?.type||"").trim(),expires=String(b?.expires||"").trim(),state=String(b?.state||"").trim().toUpperCase(),owner=String(b?.owner||"").trim();
 if(!name||name.length>120)errs.push("name required (max 120)");
 if(!CRED_TYPES.includes(type))errs.push("type must be one of "+CRED_TYPES.join(", "));
 if(!isRealDate(expires))errs.push("expires must be a real calendar date (YYYY-MM-DD)");
 if(state&&!/^[A-Z]{2}$/.test(state))errs.push("state must be 2 letters");
 if(owner.length>120)errs.push("owner max 120");
 return{errs,entry:{name,type,expires,state,owner}};
}
export function credentialStatus(c,today){
 const days=Math.round((new Date(c.expires+"T12:00:00Z")-new Date(today+"T12:00:00Z"))/86400000);
 return{...c,daysLeft:days,status:days<0?"expired":days<=30?"expiring":"ok",
  blocker:days<0?`${c.name} (${c.type}) expired ${c.expires} — cannot work until refresher`:null,
  warning:days>=0&&days<=30?`${c.name} (${c.type}) expires in ${days}d (${c.expires}) — book refresher`:null};
}
export const credentialReport=(list,today)=>list.map(c=>credentialStatus(c,today)).sort((a,b)=>a.daysLeft-b.daysLeft);
export function seedCredentials(today){
 const d=n=>{const x=new Date(today+"T12:00:00Z");x.setUTCDate(x.getUTCDate()+n);return x.toISOString().slice(0,10);};
 return[{id:"cred-seed-1",name:"SAMPLE Sam Supervisor",type:"contractor-supervisor",expires:d(12),state:"WA",owner:"SAMPLE Ops Manager"},
 {id:"cred-seed-2",name:"SAMPLE Wren Worker",type:"worker",expires:d(-3),state:"NY",owner:"SAMPLE Ops Manager"},
 {id:"cred-seed-3",name:"SAMPLE Ivy Inspector",type:"inspector",expires:d(180),state:"CA",owner:"SAMPLE QA Lead"}];
}

export function credentialReminders(list,today){
 return credentialReport(list,today).filter(c=>c.status!=="ok").map(c=>({
  project:c.name,id:c.id,when:c.expires,label:"credential "+c.status+" ("+c.type+")"+(c.owner?" — owner: "+c.owner:" — owner: unassigned"),owner:c.owner||"",
  deadline:c.expires,startDate:c.expires,state:c.state||"—",overdue:c.status==="expired",dueToday:c.expires===today}));
}
