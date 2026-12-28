import {getAdmin} from '../config/firebaseAdmin.js';
export async function authenticate(req,res,next){
 try{
  const token=req.headers.authorization?.replace(/^Bearer\s+/i,'');
  if(!token) return res.status(401).json({success:false,message:'Authentication required',data:null});
  const {auth,db}=getAdmin(); const decoded=await auth.verifyIdToken(token);
  const snap=await db.collection('staff').doc(decoded.email?.toLowerCase()).get();
  if(!snap.exists) return res.status(403).json({success:false,message:'Your account is not approved for this portal.',data:null});
  const staff=snap.data();
  if(!staff.isActive) return res.status(403).json({success:false,message:'Your staff access is inactive.',data:null});
  const domains=(process.env.ALLOWED_EMAIL_DOMAINS||'').split(',').map(x=>x.trim().toLowerCase()).filter(Boolean);
  const domain=decoded.email?.split('@')[1]?.toLowerCase();
  if(domains.length&&!domains.includes(domain)) return res.status(403).json({success:false,message:'Organization email domain is not permitted.',data:null});
  req.user={uid:decoded.uid,email:decoded.email.toLowerCase(),name:decoded.name||staff.name||decoded.email,photoURL:decoded.picture||null,...staff};
  next();
 }catch(e){next(e.status===401?e:Object.assign(new Error('Invalid or expired authentication token'),{status:401}));}
}
export const requireAdmin=(req,res,next)=>req.user?.fullAccess||req.user?.isAdmin||req.user?.role==='Campus Manager'||req.user?.role==='Administrator'?next():res.status(403).json({success:false,message:'Administrator permission required',data:null});
export const requirePlacement=(req,res,next)=>req.user?.fullAccess||req.user?.canEditPlacement?next():res.status(403).json({success:false,message:'Placement edit permission required',data:null});
