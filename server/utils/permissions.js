export const hasFullAccess=user=>Boolean(user?.fullAccess||user?.isAdmin||user?.role==='Campus Manager'||user?.role==='Administrator');
export const canAccessSquad=(user,squad)=>hasFullAccess(user)||(user?.permittedSquads||[]).map(String).includes(String(squad));
