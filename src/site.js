import {workingDaysBefore} from "./logic.js";
import {isRealDate} from "./data_quality.js";
export function deadlineFor(pack,startDate){
 if(!isRealDate(startDate))return null;
 if(pack.timing==="calendar"){const d=new Date(startDate+"T12:00:00Z");d.setUTCDate(d.getUTCDate()-pack.noticeWorkingDays);return d.toISOString().slice(0,10);}
 return workingDaysBefore(startDate,pack.noticeWorkingDays,pack.holidaysExcluded);
}
export function calcFor(pack,{startDate,sqft=0,linearFt=0,kind="renovation"}={}){
 const applies=!!(pack.anyAmount||(pack.sqft>0&&+sqft>=pack.sqft)||(pack.linearFt>0&&+linearFt>=pack.linearFt)||(pack.demoAlways&&kind==="demolition"));
 const fee=pack.fee({sqft:+sqft||0,linearFt:+linearFt||0,kind});
 return {applies,deadline:deadlineFor(pack,startDate),fee,timing:pack.timing==="calendar"?pack.noticeWorkingDays+" calendar days":pack.noticeWorkingDays+" working days",citation:pack.citation,feeNote:pack.feeNote};
}
export function validateWaitlist(b){
 const errs=[];const name=String(b?.name||"").trim(),email=String(b?.email||"").trim().toLowerCase(),firm=String(b?.firm||"").trim();
 if(!name||name.length>120)errs.push("name required (max 120)");
 if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)||email.length>200)errs.push("valid email required");
 if(firm.length>160)errs.push("firm max 160");
 return {errs,entry:{name,email,firm}};
}
export function addWaitlist(list,entry,now){
 if(list.some(x=>x.email===entry.email))return {list,added:false};
 return {list:[...list,{...entry,createdAt:now}],added:true};
}
const csvCell=s=>'"'+String(s??"").replace(/"/g,'""')+'"';
export function waitlistCsv(list){return ["name,email,firm,createdAt",...list.map(x=>[x.name,x.email,x.firm,x.createdAt].map(csvCell).join(","))].join("\n")+"\n";}
