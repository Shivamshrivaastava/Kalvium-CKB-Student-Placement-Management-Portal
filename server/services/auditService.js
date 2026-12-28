import {getAdmin} from '../config/firebaseAdmin.js';
export async function audit(user,action,details={}){const {db,admin}=getAdmin();await db.collection('studentActivity').add({actorEmail:user.email,actorName:user.name,action,details,createdAt:admin.firestore.FieldValue.serverTimestamp()});}
