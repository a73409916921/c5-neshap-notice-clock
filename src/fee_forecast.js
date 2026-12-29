// Filing-fee forecast: what unfiled notices will cost, by deadline month and
// jurisdiction, so fee cash is planned before it can idle a crew. Estimates
// only — pack fee functions are a dated snapshot; verify current schedules.
import {packFor} from "./rules.js";
import {workingDaysBefore} from "./logic.js";
export function feeForecast(db,today){
 const rows=[];
 for(const e of db.entities||[]){
  const m=e.meta||{};
  if(!m.startDate||m.noticeDate)continue;
  const pack=packFor(m.state);
  let deadline;
  if(pack.timing==="calendar"){
   const d=new Date(m.startDate+"T12:00:00Z");
   d.setUTCDate(d.getUTCDate()-pack.noticeWorkingDays);
   deadline=d.toISOString().slice(0,10);
  }else deadline=workingDaysBefore(m.startDate,pack.noticeWorkingDays,pack.holidaysExcluded);
  const fee=pack.fee(m);
  rows.push({id:e.id,name:e.name||"",state:pack.code,deadline,
   month:deadline.slice(0,7),fee:fee==null?null:+fee,
   feeNote:pack.feeNote,overdue:deadline<today});
 }
 rows.sort((a,b)=>a.deadline.localeCompare(b.deadline));
 const byMonth={},byState={};
 let knownTotal=0,unknownCount=0,overdueCount=0;
 for(const r of rows){
  if(r.overdue)overdueCount++;
  if(r.fee==null){unknownCount++;}
  else{knownTotal+=r.fee;
   byMonth[r.month]=(byMonth[r.month]||0)+r.fee;
   byState[r.state]=(byState[r.state]||0)+r.fee;}
 }
 return{asOf:today,count:rows.length,knownTotal,unknownCount,overdueCount,
  byMonth,byState,rows,
  note:"Estimates from dated rule-pack snapshot; verify current fee schedules with the agency. Unknown-fee jurisdictions excluded from totals."};
}
