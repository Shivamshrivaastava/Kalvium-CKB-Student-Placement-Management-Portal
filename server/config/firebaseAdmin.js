import admin from 'firebase-admin';
let app;
export function getAdmin(){
 if(!app){
  const projectId=process.env.FIREBASE_PROJECT_ID;
  const clientEmail=process.env.FIREBASE_CLIENT_EMAIL;
  const privateKey=process.env.FIREBASE_PRIVATE_KEY?.replace(/\\n/g,'\n');
  if(!projectId||!clientEmail||!privateKey) throw new Error('Firebase Admin is not configured. Set FIREBASE_PROJECT_ID, FIREBASE_CLIENT_EMAIL and FIREBASE_PRIVATE_KEY.');
  app=admin.initializeApp({credential:admin.credential.cert({projectId,clientEmail,privateKey}),storageBucket:process.env.FIREBASE_STORAGE_BUCKET});
 }
 return {admin,db:admin.firestore(),auth:admin.auth(),bucket:admin.storage().bucket()};
}
export const timestamp=()=>getAdmin().admin.firestore.FieldValue.serverTimestamp();
