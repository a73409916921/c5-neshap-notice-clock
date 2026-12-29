// Cross-collection search: one query across projects, credentials, manifests,
// permits, milestones, closeouts and air samples. Read-only, case-insensitive
// substring over string fields; empty query returns no results (not everything).
const COLLECTIONS=["entities","credentials","manifests","permits","milestones","closeouts","air"];
const LABEL={entities:"project",credentials:"credential",manifests:"manifest",
 permits:"permit",milestones:"milestone",closeouts:"closeout",air:"air sample"};
export function searchAll(db,query,{limit=50}={}){
 const q=String(query||"").trim().toLowerCase();
 if(!q)return{query:"",count:0,results:[]};
 const cap=Math.min(Math.max(+limit||50,1),200);
 const results=[];
 for(const coll of COLLECTIONS){
  for(const item of db[coll]||[]){
   const matched=Object.entries(item)
    .filter(([,v])=>typeof v==="string"&&v.toLowerCase().includes(q))
    .map(([k])=>k);
   if(matched.length)results.push({kind:LABEL[coll],id:item.id||"",
    name:item.name||item.title||item.facility||item.id||"",matchedFields:matched});
   if(results.length>=cap)return{query:q,count:results.length,results,truncated:true};
  }
 }
 return{query:q,count:results.length,results};
}
