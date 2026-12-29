// Data-quality / integrity scan (read-only). Deadline math is only as good as
// the stored records: write validators reject impossible dates, but imports
// and legacy records can still carry them (2027-02-30), orphan references, duplicate ids,
// and notice/checklist contradictions can sit in the store silently corrupting
// readiness, reminders, and exports. This report surfaces them with a fix hint
// per issue. It changes nothing and sends nothing.
import {RULE_PACKS} from "./rules.js";

const COLLECTIONS=["entities","milestones","permits","air","closeouts","manifests","credentials"];
const norm=s=>String(s??"").trim().toLowerCase().replace(/\s+/g," ");

// True only for a real calendar date in YYYY-MM-DD form.
export function isRealDate(s){
 if(typeof s!=="string"||!/^\d{4}-\d{2}-\d{2}$/.test(s))return false;
 const d=new Date(s+"T12:00:00Z");
 return !Number.isNaN(d.getTime())&&d.toISOString().slice(0,10)===s;
}

export function dataQualityReport(db={},today){
 const issues=[];
 const add=(severity,collection,id,field,code,message,fix)=>
  issues.push({severity,collection,id:id??null,field,code,message,fix});
 const lists={};
 for(const c of COLLECTIONS){
  lists[c]=Array.isArray(db[c])?db[c]:[];
  const seen=new Map();
  for(const r of lists[c]){
   if(!r||typeof r!=="object"){add("error",c,null,"","not-an-object",`${c} contains a non-object record`,"Remove or repair the record in the backup JSON, then re-import.");continue;}
   if(!r.id)add("error",c,null,"id","missing-id",`${c} record has no id`,"Assign a unique id; deletes/lookups key on id.");
   else if(seen.has(r.id))add("error",c,r.id,"id","duplicate-id",`${c} id "${r.id}" appears more than once`,"Rename one record's id; lookups return the first match only.");
   else seen.set(r.id,r);
  }
 }
 const entityNames=new Set(lists.entities.map(e=>norm(e?.name)).filter(Boolean));
 const seenJob=new Map();
 for(const e of lists.entities){
  if(!e||typeof e!=="object")continue;
  const m=e.meta||{};
  if(!norm(e.name))add("error","entities",e.id,"name","missing-name","Project has no name","Name the project; packets/exports key on it.");
  if(!m.startDate)add("error","entities",e.id,"meta.startDate","missing-start","No startDate — notice deadline cannot be computed","Set the planned start date.");
  else if(!isRealDate(m.startDate))add("error","entities",e.id,"meta.startDate","impossible-date",`startDate "${m.startDate}" is not a real calendar date`,"Correct the date; deadline math on it is meaningless.");
  if(m.noticeDate&&!isRealDate(m.noticeDate))
   add("error","entities",e.id,"meta.noticeDate","impossible-date",`noticeDate "${m.noticeDate}" is not a real calendar date`,"Correct the filed-notice date.");
  if(isRealDate(m.startDate)&&isRealDate(m.noticeDate)&&m.noticeDate>m.startDate)
   add("error","entities",e.id,"meta.noticeDate","notice-after-start",`Notice filed ${m.noticeDate} is after start ${m.startDate}`,"Verify both dates; a late notice may need a revised filing / start delay.");
  if(m.state&&!RULE_PACKS[String(m.state).toUpperCase()])
   add("warning","entities",e.id,"meta.state","unknown-jurisdiction",`State "${m.state}" has no rule pack — federal baseline is silently used`,"Use a 2-letter state/DC/territory code so the right pack applies.");
  if(!m.state)add("warning","entities",e.id,"meta.state","missing-jurisdiction","No state set — federal baseline is silently used","Set the project state.");
  for(const k of ["sqft","linearFt","cuft","originalSqft","originalLinearFt","originalCuft"])
   if(m[k]!=null&&(typeof m[k]!=="number"||Number.isNaN(m[k])||m[k]<0))
    add("error","entities",e.id,"meta."+k,"bad-quantity",`${k} is ${JSON.stringify(m[k])}, not a non-negative number`,"Enter the surveyed quantity as a number.");
  if(!(Number(m.sqft)>0)&&!(Number(m.linearFt)>0)&&!(Number(m.cuft)>0))
   add("warning","entities",e.id,"meta.sqft","no-quantities","sqft, linearFt and cuft are all zero/missing — threshold applicability is unknowable","Enter surveyed quantities.");
  const filed=!!e.checklist?.notice;
  if(filed&&!m.noticeDate)add("warning","entities",e.id,"checklist.notice","notice-unrecorded","Checklist says notice filed but no noticeDate is recorded","Record the filing date so the wait clock is provable.");
  if(!filed&&m.noticeDate)add("warning","entities",e.id,"checklist.notice","notice-unchecked",`noticeDate ${m.noticeDate} recorded but checklist notice is unchecked`,"Tick the checklist or clear the date — they disagree.");
  const key=norm(e.name)+"|"+(m.startDate||"");
  if(norm(e.name)&&seenJob.has(key))add("warning","entities",e.id,"name","duplicate-job",`Same name + startDate as ${seenJob.get(key)} — possible duplicate import`,"Merge or delete one if it is the same job.");
  else if(norm(e.name))seenJob.set(key,e.id);
 }
 // Cross-collection references + date sanity.
 for(const c of ["milestones","manifests","air","closeouts"])
  for(const r of lists[c]){
   if(!r||typeof r!=="object")continue;
   if(r.project&&entityNames.size&&!entityNames.has(norm(r.project)))
    add("warning",c,r.id,"project","orphan-project",`${c} record references project "${r.project}", which matches no project name`,"Rename to the exact project name or add the project; it is invisible to per-project views.");
  }
 const dateFields={credentials:["expires"],permits:["expires"],milestones:["due","startDate"],manifests:["shipped","returned"]};
 for(const [c,fields] of Object.entries(dateFields))
  for(const r of lists[c]){
   if(!r||typeof r!=="object")continue;
   for(const f of fields)
    if(r[f]&&!isRealDate(r[f]))
     add("error",c,r.id,f,"impossible-date",`${f} "${r[f]}" is not a real calendar date`,"Correct the date; expiry/reminder math on it is meaningless.");
  }
 for(const r of lists.manifests)
  if(r&&isRealDate(r.shipped)&&isRealDate(r.returned)&&r.returned<r.shipped)
   add("error","manifests",r.id,"returned","returned-before-shipped",`Manifest returned ${r.returned} before it shipped ${r.shipped}`,"Verify both dates.");
 for(const r of lists.air)
  if(r&&typeof r==="object"&&(typeof r.result!=="number"||Number.isNaN(r.result)||r.result<0))
   add("error","air",r.id,"result","bad-result",`Air sample result is ${JSON.stringify(r.result)}, not a non-negative number`,"Enter the lab result as a number (f/cc).");
 const rank={error:0,warning:1};
 issues.sort((a,b)=>rank[a.severity]-rank[b.severity]||a.collection.localeCompare(b.collection)||String(a.id).localeCompare(String(b.id)));
 const errors=issues.filter(i=>i.severity==="error").length,warnings=issues.length-errors;
 const score=Math.max(0,100-errors*10-warnings*3);
 return {today:today??null,score,grade:score>=90?"clean":score>=70?"minor":score>=40?"needs-cleanup":"unreliable",
  counts:{errors,warnings,total:issues.length,
   records:Object.fromEntries(COLLECTIONS.map(c=>[c,lists[c].length]))},
  issues,
  note:"Read-only integrity scan; nothing was changed or sent. Fix hints are data hygiene, not legal advice."};
}
