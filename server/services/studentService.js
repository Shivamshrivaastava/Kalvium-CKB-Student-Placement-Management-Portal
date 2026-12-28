import {getAdmin} from '../config/firebaseAdmin.js';
import {allowedSquads,canAccessSquad,clean} from '../utils/http.js';
import {audit} from './auditService.js';
const db=()=>getAdmin().db;
export async function listStudents(user,{page=1,limit=25,search='',squad='',placementStage='',growthStatus=''}={}){
 page=Math.max(1,Number(page)||1);limit=Math.min(100,Math.max(1,Number(limit)||25));
 let q=db().collection('students').where('deletedAt','==',null);
 const scopes=allowedSquads(user); if(scopes) {if(!scopes.length)return {items:[],total:0,page,limit}; if(squad&&!canAccessSquad(user,squad))return {items:[],total:0,page,limit};q=q.where('squad','in',squad?[String(squad)]:scopes.slice(0,30));}
 else if(squad)q=q.where('squad','==',String(squad));
 if(placementStage)q=q.where('placement.stage','==',placementStage);
 if(growthStatus)q=q.where('growthStatus','==',growthStatus);
 const snap=await q.orderBy('nameLower').get();let rows=snap.docs.map(d=>({id:d.id,...d.data()}));
 if(search){const s=search.toLowerCase();rows=rows.filter(x=>[x.name,x.email,x.company,x.position].some(v=>String(v||'').toLowerCase().includes(s)));}
 const total=rows.length;return {items:rows.slice((page-1)*limit,page*limit),total,page,limit};
}
export async function getStudent(id,user){const d=await db().collection('students').doc(id).get();if(!d.exists||d.data().deletedAt)return null;if(!canAccessSquad(user,d.data().squad))return null;return {id:d.id,...d.data()};}
export async function saveStudent(id,data,user){const ref=db().collection('students').doc(id||undefined);const now=getAdmin().admin.firestore.FieldValue.serverTimestamp();const fields=['name','email','squad','company','joiningDate','endingDate','position','offerLetterLabel','offerLetterPath','reportingManager','mentorNotes','growthStatus','placement'];const safe=Object.fromEntries(Object.entries(data||{}).filter(([k])=>fields.includes(k)));const payload=clean({...safe,nameLower:safe.name?.toLowerCase(),email:safe.email?.toLowerCase(),updatedAt:now});
 if(!id){if(!payload.name||!payload.email||!payload.squad)throw Object.assign(new Error('Name, email and squad are required'),{status:400});if(!canAccessSquad(user,payload.squad))throw Object.assign(new Error('Squad access denied'),{status:403});const dup=await db().collection('studentEmailLookup').doc(payload.email).get();if(dup.exists)throw Object.assign(new Error('A student with this email already exists'),{status:409});payload.createdAt=now;await ref.set(payload);await db().collection('studentEmailLookup').doc(payload.email).set({studentId:ref.id});await audit(user,'student_created',{studentId:ref.id});return {id:ref.id,...payload};}
 const old=await ref.get();if(!old.exists||old.data().deletedAt)throw Object.assign(new Error('Student not found'),{status:404});if(!canAccessSquad(user,old.data().squad))throw Object.assign(new Error('Squad access denied'),{status:403});if(payload.squad&&!canAccessSquad(user,payload.squad))throw Object.assign(new Error('Target squad access denied'),{status:403});
 if(!user.fullAccess&&!user.canEditMentor){delete payload.mentorNotes;delete payload.growthStatus;delete payload.name;delete payload.email;delete payload.squad;}
 if(!user.fullAccess&&!user.canEditPlacement){delete payload.placement;delete payload.company;delete payload.position;delete payload.joiningDate;delete payload.endingDate;delete payload.offerLetterLabel;delete payload.offerLetterPath;}
 if(payload.email&&payload.email!==old.data().email){const dup=await db().collection('studentEmailLookup').doc(payload.email).get();if(dup.exists)throw Object.assign(new Error('Email already exists'),{status:409});await db().collection('studentEmailLookup').doc(old.data().email).delete();await db().collection('studentEmailLookup').doc(payload.email).set({studentId:id});}
 await ref.update(payload);await audit(user,'student_record_updated',{studentId:id,fields:Object.keys(payload)});return {id,...old.data(),...payload};
}
export async function softDeleteStudent(id,user){if(!user.fullAccess)throw Object.assign(new Error('Full access required'),{status:403});const ref=db().collection('students').doc(id);const snap=await ref.get();if(!snap.exists)throw Object.assign(new Error('Student not found'),{status:404});await ref.update({deletedAt:getAdmin().admin.firestore.FieldValue.serverTimestamp(),deletedBy:user.email});await audit(user,'student_soft_deleted',{studentId:id});}
