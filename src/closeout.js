// Compliance-OS module: project closeout completeness.
// A job isn't done until notice, waste manifest, credentials and final records close.
export const CLOSEOUT_ITEMS=["notice-filed","manifest-returned","credentials-valid","final-inspection","records-archived"];
export function closeoutStatus(project,items){
 const done=CLOSEOUT_ITEMS.filter(k=>items?.[k]);
 const missing=CLOSEOUT_ITEMS.filter(k=>!items?.[k]);
 return{project,done:done.length,total:CLOSEOUT_ITEMS.length,missing,
  status:missing.length===0?"closed":done.length===0?"open":"in-progress",
  blocker:missing.length?`${project}: closeout missing ${missing.join(", ")}`:null};
}
export function validateCloseout(b){
 const errs=[];const project=String(b?.project||"").trim();
 if(!project||project.length>120)errs.push("project required (max 120)");
 const items={};for(const k of CLOSEOUT_ITEMS)items[k]=Boolean(b?.items?.[k]);
 return{errs,entry:{project,items}};
}
export const seedCloseouts=()=>[
 {id:"close-seed-1",project:"Depot warehouse demolition",items:{"notice-filed":true,"manifest-returned":false,"credentials-valid":true,"final-inspection":false,"records-archived":false}},
 {id:"close-seed-2",project:"Clinic pipe abatement",items:Object.fromEntries(CLOSEOUT_ITEMS.map(k=>[k,true]))}];
export const closeoutReport=list=>list.map(c=>({id:c.id,...closeoutStatus(c.project,c.items)}));

export function closeoutReminders(list,today){
 return closeoutReport(list).filter(c=>c.status!=="closed").map(c=>({
  project:c.project,id:c.id,when:today,label:"closeout "+c.status+" ("+c.done+"/"+c.total+")",
  deadline:today,startDate:today,state:"—",overdue:false,dueToday:true}));
}
