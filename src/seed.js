export function off(n){const d=new Date();d.setDate(d.getDate()+n);return d.toISOString().slice(0,10);}
export function seed(){return [
 {
  "id": "s1",
  "name": "Riverside School renovation",
  "meta": {
   "state": "TX", "client": "Riverside USD",
   "kind": "renovation",
   "sqft": 420,
   "linearFt": 0,
   "startDate": off(21),
   "noticeDate": off(-2)
  },
  "checklist": {
   "survey": true,
   "notice": true,
   "quantities": true,
   "workplan": true,
   "disposal": false
  },
  "records": [
   {
    "title": "Survey report",
    "note": "Licensed consultant survey, 420 sq ft floor tile mastic"
   }
  ]
 },
 {
  "id": "s2",
  "name": "Depot warehouse demolition",
  "meta": {
   "state": "WA", "client": "Northgate Logistics",
   "kind": "demolition",
   "sqft": 0,
   "linearFt": 310,
   "startDate": off(6),
   "noticeDate": null
  },
  "checklist": {
   "survey": true,
   "notice": false,
   "quantities": false,
   "workplan": false,
   "disposal": false
  },
  "records": [
   {
    "title": "Survey report",
    "note": "Pipe insulation 310 linear ft"
   }
  ]
 },
 {
  "id": "s3",
  "name": "Clinic pipe abatement",
  "meta": {
   "state": "CO", "client": "St. Mary Clinic",
   "kind": "renovation",
   "sqft": 90,
   "linearFt": 180,
   "startDate": off(30),
   "noticeDate": null
  },
  "checklist": {
   "survey": true,
   "notice": false,
   "quantities": true,
   "workplan": false,
   "disposal": false
  },
  "records": []
 },
 {
  "id": "s4",
  "name": "Library roof tear-off",
  "meta": {
   "state": "MA", "client": "City of Alder",
   "kind": "renovation",
   "sqft": 120,
   "linearFt": 40,
   "startDate": off(45),
   "noticeDate": null
  },
  "checklist": {
   "survey": true,
   "notice": false,
   "quantities": true,
   "workplan": true,
   "disposal": true
  },
  "records": [
   {
    "title": "Survey report",
    "note": "Below-threshold quantities confirmed"
   }
  ]
 }
];}
