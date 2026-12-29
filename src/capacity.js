// Crew capacity forecast: schedule protection — flag days where planned
// starts + open milestones exceed available crews. Demo model, not advice.
const DATE=/^\d{4}-\d{2}-\d{2}$/;
const addDays=(d,n)=>{const x=new Date(d+"T12:00:00Z");x.setUTCDate(x.getUTCDate()+n);return x.toISOString().slice(0,10);};
export function capacityForecast(db={},today,{crews=2,days=14}={}){
 crews=crews==null||crews===""?2:Math.max(1,Math.min(50,Number(crews)||1));days=days==null||days===""?14:Math.max(1,Math.min(90,Number(days)||1));
 const load={};
 const bump=(date,label)=>{if(!DATE.test(date||""))return;(load[date]??=[]).push(label);};
 for(const e of db.entities||[])bump(e.meta?.startDate,`start:${e.name}`);
 for(const m of db.milestones||[])if(!m.done)bump(m.due,`milestone:${m.label||m.kind||"due"}`);
 const rows=[];
 for(let i=0;i<days;i++){const date=addDays(today,i),items=load[date]||[];
  rows.push({date,load:items.length,crews,overloaded:items.length>crews,items});}
 const overloaded=rows.filter(r=>r.overloaded);
 return {today,crews,days,rows,overloadedDays:overloaded.length,
  verdict:overloaded.length?`${overloaded.length} overloaded day(s) in next ${days}: add a crew or move a start.`:"No overloaded days in window.",
  note:"Counts planned starts + open milestones per day vs crews. Hypothesis model; verify schedules."};}
