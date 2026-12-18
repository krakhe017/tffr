const r=require('express').Router();const db=require('./db');const bcrypt=require('bcryptjs');const jwt=require('jsonwebtoken');
const {z}=require('zod');const crypto=require('crypto');const rateLimit=require('express-rate-limit');
const {sendEmailCode}=require('./mail');const sms=require('./sms');const {bad,auth,publicUser}=require('./util');
const strict=rateLimit({windowMs:15*60000,limit:20});
const sign=u=>jwt.sign({id:u.id},process.env.JWT_SECRET,{expiresIn:'30d'});
const hash=c=>crypto.createHash('sha256').update(c).digest('hex');
async function sendEmail(u){
  const code=String(crypto.randomInt(100000,999999));
  db.prepare('INSERT OR REPLACE INTO email_codes(user_id,code_hash,expires_at,attempts) VALUES(?,?,?,0)').run(u.id,hash(code),Date.now()+600000);
  await sendEmailCode(u.email,code);
}
const schema=z.object({first_name:z.string().min(1).max(60),last_name:z.string().min(1).max(60),email:z.string().email(),
 phone:z.string().regex(/^\+\d{8,15}$/),doc_number:z.string().min(5).max(30),password:z.string().min(8).max(100),locale:z.string().max(10).optional()});
r.post('/register',strict,async(req,res)=>{
  const d=schema.parse(req.body);
  const tag=(d.first_name+d.last_name).toLowerCase().normalize('NFD').replace(/[^a-z0-9]/g,'').slice(0,12)+crypto.randomInt(1000,9999);
  let id;
  try{id=db.prepare('INSERT INTO users(first_name,last_name,email,phone,doc_number,password_hash,locale,tag) VALUES(?,?,?,?,?,?,?,?)')
    .run(d.first_name,d.last_name,d.email.toLowerCase(),d.phone,d.doc_number,await bcrypt.hash(d.password,12),d.locale||'en',tag).lastInsertRowid;}
  catch(e){if(String(e.message).includes('UNIQUE'))throw bad(409,'already_registered');throw e;}
  const u=db.prepare('SELECT * FROM users WHERE id=?').get(id);
  await sendEmail(u);await sms.start(u.phone);
  res.json({token:sign(u),user:publicUser(u)});
});
r.post('/login',strict,async(req,res)=>{
  const {email,password}=z.object({email:z.string().email(),password:z.string()}).parse(req.body);
  const u=db.prepare('SELECT * FROM users WHERE email=?').get(email.toLowerCase());
  if(!u||!(await bcrypt.compare(password,u.password_hash)))throw bad(401,'invalid_credentials');
  res.json({token:sign(u),user:publicUser(u)});
});
r.post('/verify-email',auth,strict,(req,res)=>{
  const {code}=z.object({code:z.string().length(6)}).parse(req.body);
  const row=db.prepare('SELECT * FROM email_codes WHERE user_id=?').get(req.user.id);
  if(!row||row.expires_at<Date.now()||row.attempts>=5)throw bad(400,'code_expired');
  db.prepare('UPDATE email_codes SET attempts=attempts+1 WHERE user_id=?').run(req.user.id);
  if(row.code_hash!==hash(code))throw bad(400,'code_invalid');
  db.prepare('UPDATE users SET email_verified=1 WHERE id=?').run(req.user.id);res.json({ok:true});
});
r.post('/verify-phone',auth,strict,async(req,res)=>{
  const {code}=z.object({code:z.string().min(4).max(10)}).parse(req.body);
  if(!(await sms.check(req.user.phone,code)))throw bad(400,'code_invalid');
  db.prepare('UPDATE users SET phone_verified=1 WHERE id=?').run(req.user.id);res.json({ok:true});
});
r.post('/resend',auth,strict,async(req,res)=>{
  const {channel}=z.object({channel:z.enum(['email','phone'])}).parse(req.body);
  channel==='email'?await sendEmail(req.user):await sms.start(req.user.phone);res.json({ok:true});
});
module.exports=r;
