// Shared evidence (schedule protection / false-protection removal): the
// evidence checks verify a supporting record EXISTS, is dated, and agrees
// with claimed dates/quantities — but none checks the record belongs to
// THIS project. The same dated record (normalized title + real date)
// attached to two different projects is the classic copy-paste /
// wrong-project attachment: one of the two packets is proving its survey /
// notice / disposal with the other job's paper. A record duplicated
// within one project is flagged too (inflates the packet, hides that only
// one distinct document exists). Undated records are ignored here
// (undated-evidence owns them) and short/generic titles (<8 normalized
// chars) are ignored to limit false positives. Read-only; window is a
// hypothesis. Nobody is contacted. Not legal advice.
import {isRealDate} from "./data_quality.js";

const norm=t=>String(t||"").toLowerCase().replace(/[^a-z0-9]+/g," ").trim();
const diff=(a,b)=>Math.round((Date.parse(a+"T12:00:00Z")-Date.parse(b+"T12:00:00Z"))/86400e3);

export function sharedEvidenceReport(db={},today,{days=30}={}){
 const win=Number(days)>0?Number(days):30,rows=[];
 const entities=Array.isArray(db.entities)?db.entities:[];
 // key -> Map(entityKey -> {id,name,count,title,date})
 const byKey=new Map();
 for(const e of entities){
  for(const r of Array.isArray(e?.records)?e.records:[]){
   const title=norm(r?.title);
   if(title.length<8||!isRealDate(r?.date))continue;
   const key=`${title}|${r.date}`;
   if(!byKey.has(key))byKey.set(key,new Map());
   const holders=byKey.get(key),ek=e.id??e.name;
   const h=holders.get(ek)||{id:e.id,name:e.name,count:0,title:r.title,date:r.date};
   h.count++;holders.set(ek,h);}}
 for(const e of entities){const m=e?.meta||{};
  if(!isRealDate(m.startDate))continue;
  const inDays=diff(m.startDate,today);
  if(inDays>win)continue;
  const issues=[],seen=new Set();
  for(const r of Array.isArray(e.records)?e.records:[]){
   const title=norm(r?.title);
   if(title.length<8||!isRealDate(r?.date))continue;
   const key=`${title}|${r.date}`;
   if(seen.has(key))continue;seen.add(key);
   const holders=[...byKey.get(key).values()];
   const mine=holders.find(h=>(h.id??h.name)===(e.id??e.name));
   const others=holders.filter(h=>h!==mine);
   if(others.length)issues.push({kind:"shared-across-projects",title:r.title,
    date:r.date,copies:mine.count,alsoOn:others.map(h=>h.name)});
   else if(mine.count>=2)issues.push({kind:"duplicate-within-project",
    title:r.title,date:r.date,copies:mine.count,alsoOn:[]});}
  if(!issues.length)continue;
  issues.sort((a,b)=>(b.alsoOn.length-a.alsoOn.length)||(b.copies-a.copies));
  rows.push({id:e.id,name:e.name,state:m.state||null,startDate:m.startDate,inDays,
   owner:m.owner||null,noticeFiled:isRealDate(m.noticeDate),issues,
   shared:issues.some(i=>i.kind==="shared-across-projects"),
   duplicateWithin:issues.some(i=>i.kind==="duplicate-within-project"),
   urgency:inDays<0?"overdue":inDays<=7?"critical":"soon",
   warning:`${issues.map(i=>i.kind==="shared-across-projects"
     ?`record "${i.title}" (${i.date}) is also attached to ${i.alsoOn.join(", ")} — one packet is likely proving this job with another job's paper; re-attach the correct record`
     :`record "${i.title}" (${i.date}) is attached ${i.copies} times to this project — only one distinct document exists; remove the duplicate(s) so the packet doesn't overstate its evidence`).join("; ")}.`});}
 rows.sort((a,b)=>a.inDays-b.inDays||(b.shared-a.shared)
  ||String(a.name).localeCompare(String(b.name)));
 const shared=rows.filter(r=>r.shared).length;
 const duplicateWithin=rows.filter(r=>r.duplicateWithin).length;
 const records=new Set(rows.flatMap(r=>r.issues.map(i=>`${norm(i.title)}|${i.date}`))).size;
 return {asOf:today,days:win,rows,flagged:rows.length,shared,duplicateWithin,records,
  verdict:rows.length?`${rows.length} start(s) in next ${win}d with shared/duplicated evidence (${shared} shared across projects, ${duplicateWithin} duplicated within project, ${records} distinct record(s)) — first ${rows[0].name} ${rows[0].inDays<0?Math.abs(rows[0].inDays)+"d ago":"in "+rows[0].inDays+"d"}.`
   :`No start in next ${win}d shares a dated evidence record with another project or duplicates one within itself.`,
  note:"Read-only; window is a hypothesis. Match is normalized title + real date (titles under 8 normalized chars and undated records ignored); two genuinely distinct documents can share a title and date — verify before removing. No customer evidence."};}
