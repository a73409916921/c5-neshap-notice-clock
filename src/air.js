// Compliance-OS module: air monitoring sample tracking.
// Clearance criteria vary by method/state (e.g. PCM 0.01 f/cc common AHERA-style);
// threshold here is a configurable demo default — verify per project spec.
export function validateSample(b){const errs=[];
 const project=String(b?.project||"").trim(),result=+b?.result;
 if(!project)errs.push("project required");
 if(!(result>=0))errs.push("result f/cc must be >= 0");
 return{errs,entry:{project,result,location:String(b?.location||"").trim()}};}
export function sampleStatus(s,threshold=0.01){
 const pass=s.result<=threshold;
 return{...s,threshold,status:pass?"clear":"above-clearance",
  blocker:pass?null:`${s.project} ${s.location}: ${s.result} f/cc > ${threshold} — re-clean/re-sample`};}
export const airReport=(list,t)=>list.map(s=>sampleStatus(s,t));
export const seedSamples=()=>[{id:"air-1",project:"Depot warehouse demolition",location:"Room 101",result:0.004},
 {id:"air-2",project:"Clinic pipe abatement",location:"Lobby",result:0.023}];

export function airReminders(list,today){
 return airReport(list).filter(a=>a.status!=="clear").map(a=>({
  project:a.project,id:a.id,when:today,label:"air "+a.status+" "+a.result+" f/cc",
  deadline:today,startDate:today,state:"—",overdue:true,dueToday:true}));
}
