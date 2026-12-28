export const ok=(res,data,message='Operation completed successfully',extra={})=>res.json({success:true,message,data,...extra});
export const fail=(res,status,message)=>res.status(status).json({success:false,message,data:null});
export const allowedSquads=user=>user.fullAccess?null:(user.permittedSquads||[]).map(String);
export const canAccessSquad=(user,squad)=>user.fullAccess||(user.permittedSquads||[]).map(String).includes(String(squad));
export const clean=(obj)=>Object.fromEntries(Object.entries(obj||{}).filter(([,v])=>v!==undefined));
