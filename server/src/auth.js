import jwt from 'jsonwebtoken';
export function auth(req,res,next){
  const token=(req.headers.authorization||'').replace(/^Bearer\s+/i,'');
  if(!token) return res.status(401).json({error:'Please sign in to continue.'});
  try { req.user=jwt.verify(token,process.env.JWT_SECRET || 'dev-only-change-this-secret'); next(); }
  catch { return res.status(401).json({error:'Your session has expired. Please sign in again.'}); }
}
