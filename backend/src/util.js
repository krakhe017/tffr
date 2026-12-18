const jwt=require('jsonwebtoken');const db=require('./db');
const bad=(status,msg)=>Object.assign(new Error(msg),{status,expose:true});
function auth(req,res,next){
  const h=req.headers.authorization||'';
  try{const {id}=jwt.verify(h.replace('Bearer ',''),process.env.JWT_SECRET);
    req.user=db.prepare('SELECT * FROM users WHERE id=?').get(id);
    if(!req.user)throw 0;next();}catch{next(bad(401,'unauthorized'));}
}
function verified(req,res,next){
  const u=req.user;
  if(!u.email_verified||!u.phone_verified)return next(bad(403,'verify_contact'));
  if(u.kyc_status!=='approved')return next(bad(403,'kyc_required'));next();
}
const balance=id=>db.prepare('SELECT COALESCE(SUM(amount),0) b FROM ledger WHERE user_id=?').get(id).b;
const publicUser=u=>({id:u.id,first_name:u.first_name,last_name:u.last_name,email:u.email,phone:u.phone,tag:u.tag,
  email_verified:!!u.email_verified,phone_verified:!!u.phone_verified,kyc_status:u.kyc_status});
module.exports={bad,auth,verified,balance,publicUser};
