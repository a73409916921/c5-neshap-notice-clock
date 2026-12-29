// Unified timeline: every dated open item across modules, grouped by day.
// Capacity counts only starts+milestones; calendar.ics exports the same
// dated items minus project starts; reminders are a flat due-soon list. This is the
// one ops view: overdue bucket + next N days, all kinds. Read-only.
import {slackReport} from "./slack.js";
import {milestoneReport} from "./milestones.js";
import {manifestReport} from "./manifests.js";
import {isRealDate} from "./data_quality.js";
const addDays=(d,n)=>{const x=new Date(d+"T12:00:00Z");x.setUTCDate(x.getUTCDate()+n);return x.toISOString().slice(0,10);};
export function timelineReport(db={},today,{days=14}={}){
 days=days==null||days===""?14:Math.max(1,Math.min(90,Number(days)||1));
 const end=addDays(today,days-1),items=[];
 const push=(date,kind,label,id)=>{if(isRealDate(date||""))items.push({date,kind,label,id:id||""});};
 for(const r of slackReport(db,today).rows)push(r.deadline,"notice-deadline",`File notice: ${r.name} (starts ${r.startDate})`,r.id);
 for(const e of db.entities||[])if(e.meta?.startDate>=today)push(e.meta.startDate,"project-start",`Start: ${e.name}`,e.id);
 for(const m of milestoneReport(db.milestones||[],today))if(!m.done)push(m.due,"milestone",`${m.label}: ${m.project}`,m.id);
 for(const c of db.credentials||[])push(c.expires,"credential-expiry",`${c.name} (${c.type}) expires${c.owner?" — owner "+c.owner:" — owner unassigned"}`,c.id);
 for(const p of db.permits||[])push(p.expires,"permit-expiry",`${p.name} expires`,p.id);
 for(const m of manifestReport(db.manifests||[],today))if(!m.returned)push(m.due,"manifest-return",`Signed manifest due: ${m.project}`,m.id);
 const overdue=items.filter(i=>i.date<today).sort((a,b)=>a.date.localeCompare(b.date));
 const rows=[];
 for(let i=0;i<days;i++){const date=addDays(today,i);
  const dayItems=items.filter(x=>x.date===date).sort((a,b)=>a.kind.localeCompare(b.kind));
  rows.push({date,count:dayItems.length,items:dayItems});}
 const inWindow=rows.reduce((n,r)=>n+r.count,0);
 const countsByKind={};for(const i of [...overdue,...rows.flatMap(r=>r.items)])countsByKind[i.kind]=(countsByKind[i.kind]||0)+1;
 const busiest=rows.reduce((best,r)=>r.count>(best?.count||0)?r:best,null);
 return {today,days,end,overdue,overdueCount:overdue.length,rows,inWindow,countsByKind,
  busiestDay:busiest&&busiest.count?{date:busiest.date,count:busiest.count}:null,
  verdict:overdue.length?`${overdue.length} overdue item(s) before ${today}; ${inWindow} item(s) in next ${days} day(s).`
   :`Nothing overdue; ${inWindow} item(s) in next ${days} day(s).`,
  note:"Read-only merge of existing module dates; nothing sent or synced. Verify deadlines with delegated authority; not legal advice."};}
