// Thin local CSV adapters: move project data to/from contractor tools without external APIs.
const cell=s=>'"'+String(s??"").replace(/"/g,'""')+'"';
const csv=(head,rows)=>[head.join(","),...rows.map(r=>r.map(cell).join(","))].join("\n")+"\n";
export function exportCsv(entities,format="generic"){
 const rows=entities.map(e=>{const m=e.meta||{};return {name:e.name,customer:m.customer||"",state:m.state||"",start:m.startDate||"",sqft:m.sqft??"",linearFt:m.linearFt??"",kind:m.kind||"",notice:m.noticeDate||""};});
 if(format==="quickbooks")return csv(["Customer","Job","ServiceDate","Description","Qty"],rows.map(r=>[r.customer||r.name,r.name,r.start,`Asbestos notification ${r.state} ${r.kind}`,r.sqft]));
 if(format==="procore")return csv(["Project Name","Project Number","Start Date","State","Square Footage"],rows.map(r=>[r.name,r.name,r.start,r.state,r.sqft]));
 if(format==="buildertrend")return csv(["Job Name","Client","Start Date","Address State","Notes"],rows.map(r=>[r.name,r.customer,r.start,r.state,`${r.kind} ${r.sqft} sq ft / ${r.linearFt} lin ft; notice ${r.notice||"not filed"}`]));
 return csv(["name","customer","state","startDate","sqft","linearFt","kind","noticeDate"],rows.map(r=>[r.name,r.customer,r.state,r.start,r.sqft,r.linearFt,r.kind,r.notice]));
}
export function parseCsv(text){
 const lines=String(text).trim().split(/\r?\n/);if(lines.length<2)return[];
 const split=l=>{const out=[];let cur="",q=false;for(let i=0;i<l.length;i++){const c=l[i];if(q){if(c==='"'&&l[i+1]==='"'){cur+='"';i++;}else if(c==='"')q=false;else cur+=c;}else if(c==='"')q=true;else if(c===","){out.push(cur);cur="";}else cur+=c;}out.push(cur);return out;};
 const head=split(lines[0]);
 return lines.slice(1).map(l=>Object.fromEntries(head.map((h,i)=>[h,split(l)[i]??""])));
}
export function importCsv(text,format="generic"){
 return parseCsv(text).map(r=>{
  if(format==="procore")return{name:r["Project Name"]||"Imported",meta:{state:r["State"]||"",startDate:r["Start Date"]||"",sqft:+r["Square Footage"]||0}};
  if(format==="buildertrend")return{name:r["Job Name"]||"Imported",meta:{customer:r["Client"]||"",state:r["Address State"]||"",startDate:r["Start Date"]||""}};
  if(format==="quickbooks")return{name:r["Job"]||r["Customer"]||"Imported",meta:{customer:r["Customer"]||"",startDate:r["ServiceDate"]||"",sqft:+r["Qty"]||0}};
  return{name:r.name||"Imported",meta:{customer:r.customer||"",state:r.state||"",startDate:r.startDate||"",sqft:+r.sqft||0,linearFt:+r.linearFt||0,kind:r.kind||"",noticeDate:r.noticeDate||""}};
 }).filter(e=>e.name);
}
