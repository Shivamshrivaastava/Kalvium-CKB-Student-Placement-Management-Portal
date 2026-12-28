export const success=(res,data,message='Operation completed successfully')=>res.json({success:true,message,data});
export const error=(res,status,message)=>res.status(status).json({success:false,message,data:null});
