import {parseCsv} from "./integrations.js";
import {RULE_PACKS} from "./rules.js";
export const STEPS=["firm","project","readiness","reminders"];
export function nextStep(state){const done=state?.done||[];return STEPS.find(s=>!done.includes(s))||"complete";}
export function completeStep(state,step){const done=[...new Set([...(state?.done||[]),step])];return {...state,done,skipped:false,current:nextStep({done})};}
export function skipOnboarding(state){return {...state,skipped:true,current:nextStep(state)};}
export const CSV_TEMPLATE="name,customer,state,startDate,sqft,linearFt,kind\nDepot Renovation,Acme,WA,2027-03-01,500,20,renovation\n";
export const CSV_COLUMNS=["name","customer","state","startDate","sqft","linearFt","kind"];
export function previewImport(text,existing=[]){
 if(!String(text||"").trim())return{rows:[],errors:["empty input"],duplicates:0};
 let raw;try{raw=parseCsv(text);}catch{return{rows:[],errors:["unparseable CSV"],duplicates:0};}
 const head=String(text).trim().split(/\r?\n/)[0].split(",").map(h=>h.trim().replace(/^"|"$/g,""));
 const missing=["name","state","startDate"].filter(c=>!head.includes(c));
 if(missing.length)return{rows:[],errors:missing.map(c=>`header: required column "${c}" missing (got: ${head.join(", ")||"none"})`),duplicates:0};
 if(!raw.length)return{rows:[],errors:["no data rows"],duplicates:0};
 const col=c=>head.indexOf(c)+1; // 1-based column position in the file as given
 const seen=new Set(existing.map(e=>(e.name+"|"+(e.meta?.startDate||"")).toLowerCase()));
 const rows=[],errors=[];let duplicates=0;
 raw.forEach((r,i)=>{const line=i+2,name=(r.name||"").trim(),state=(r.state||"").trim().toUpperCase(),start=(r.startDate||"").trim();
  const bad=[];const err=(c,msg)=>bad.push(`line ${line}, column "${c}" (col ${col(c)}): ${msg}, got "${r[c]??""}"`);
  if(!name)err("name","name required");
  if(!RULE_PACKS[state])err("state",`unknown state (use a 2-letter code with a rule pack, e.g. WA)`);
  if(!/^\d{4}-\d{2}-\d{2}$/.test(start))err("startDate","startDate must be YYYY-MM-DD");
  else{const d=new Date(start+"T12:00:00Z");if(isNaN(d)||d.toISOString().slice(0,10)!==start)err("startDate","startDate is not a real calendar date");}
  for(const c of["sqft","linearFt"])if(r[c]!=null&&String(r[c]).trim()!==""&&(isNaN(+r[c])||+r[c]<0))err(c,`${c} must be a number >= 0`);
  const kind=(r.kind||"renovation").trim().toLowerCase();
  if(r.kind&&!["renovation","demolition"].includes(kind))err("kind",`kind must be "renovation" or "demolition"`);
  if(bad.length){errors.push(...bad);return;}
  const key=(name+"|"+start).toLowerCase();
  if(seen.has(key)){duplicates++;errors.push(`line ${line}: duplicate "${name}" (${start}) skipped`);return;}
  seen.add(key);
  rows.push({name,meta:{customer:r.customer||"",state,startDate:start,sqft:+r.sqft||0,linearFt:+r.linearFt||0,kind}});});
 return{rows,errors,duplicates};
}
export function sampleWorkspace(today="2027-01-04"){
 const d=n=>{const x=new Date(today+"T12:00:00Z");x.setUTCDate(x.getUTCDate()+n);return x.toISOString().slice(0,10);};
 return[
  {id:"sample-wa",name:"SAMPLE Depot Renovation (WA)",meta:{state:"WA",startDate:d(21),sqft:500,linearFt:20,kind:"renovation",sample:true},checklist:{survey:true},records:[],createdAt:today},
  {id:"sample-ny",name:"SAMPLE Tower Abatement (NY)",meta:{state:"NY",startDate:d(14),sqft:2000,linearFt:300,kind:"renovation",sample:true},checklist:{},records:[],createdAt:today},
  {id:"sample-ca",name:"SAMPLE School Demo (CA)",meta:{state:"CA",startDate:d(30),sqft:5000,linearFt:0,kind:"demolition",sample:true},checklist:{survey:true,notice:true},records:[],createdAt:today}];
}
export const clearSamples=entities=>entities.filter(e=>!e.meta?.sample&&!String(e.id).startsWith("sample-"));
