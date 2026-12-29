// Compliance-OS module: asbestos waste shipment / manifest return tracking.
// Operational target (verify per state/facility): signed disposal copy back within
// 35 days of shipment; overdue = chase transporter/facility before closeout.
import {isRealDate} from "./data_quality.js";
export function validateManifest(b){
 const errs=[];const project=String(b?.project||"").trim(),shipped=String(b?.shipped||"").trim(),
  facility=String(b?.facility||"").trim(),returned=String(b?.returned||"").trim();
 if(!project||project.length>120)errs.push("project required (max 120)");
 if(!isRealDate(shipped))errs.push("shipped must be a real calendar date (YYYY-MM-DD)");
 if(returned&&!isRealDate(returned))errs.push("returned must be a real calendar date (YYYY-MM-DD)");
 return{errs,entry:{project,shipped,facility,returned:returned||null}};
}
const addDays=(d,n)=>{const x=new Date(d+"T12:00:00Z");x.setUTCDate(x.getUTCDate()+n);return x.toISOString().slice(0,10);};
export function manifestStatus(m,today,targetDays=35){
 const due=addDays(m.shipped,targetDays);
 const status=m.returned?"closed":today>due?"overdue":today>=addDays(due,-7)?"due-soon":"open";
 return{...m,due,status,
  blocker:status==="overdue"?`${m.project}: signed manifest copy overdue since ${due} — chase transporter/facility`:null};
}
export const manifestReport=(list,today)=>list.map(m=>manifestStatus(m,today)).sort((a,b)=>a.due.localeCompare(b.due));
export function seedManifests(today){
 return[{id:"man-seed-1",project:"Depot warehouse demolition",shipped:addDays(today,-40),facility:"SAMPLE Landfill",returned:null},
 {id:"man-seed-2",project:"Clinic pipe abatement",shipped:addDays(today,-10),facility:"SAMPLE Transfer",returned:addDays(today,-2)}];
}

export function manifestReminders(list,today){
 return manifestReport(list,today).filter(m=>m.status==="overdue"||m.status==="due-soon").map(m=>({
  project:m.project,id:m.id,when:m.due,label:"manifest "+m.status,deadline:m.due,
  startDate:m.shipped,state:"—",overdue:m.status==="overdue",dueToday:m.due===today}));
}
