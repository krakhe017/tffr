const r=require('express').Router();const crypto=require('crypto');const fs=require('fs');const path=require('path');
const db=require('./db');const {bad}=require('./util');const {root}=require('./kyc');
r.use((req,res,next)=>{const a=Buffer.from(String(req.headers['x-admin-key']||'')),b=Buffer.from(process.env.ADMIN_KEY||'\0');
  a.length===b.length&&crypto.timingSafeEqual(a,b)?next():next(bad(401,'unauthorized'));});
r.post('/giftcards',(req,res)=>{
  const {amount,count=1}=req.body;if(!Number.isInteger(amount)||amount<=0||count>500)throw bad(400,'invalid');
  const codes=[];const ins=db.prepare('INSERT INTO gift_cards(code,amount) VALUES(?,?)');
  for(let i=0;i<count;i++){const c=crypto.randomBytes(8).toString('hex').toUpperCase().match(/.{4}/g).join('-');ins.run(c,amount);codes.push(c);}
  res.json({codes});
});
r.get('/kyc/pending',(req,res)=>res.json(db.prepare("SELECT id,first_name,last_name,doc_number,email FROM users WHERE kyc_status='pending'").all()));
r.get('/kyc/:id/files',(req,res)=>{const d=path.join(root,String(+req.params.id));res.json(fs.existsSync(d)?fs.readdirSync(d):[]);});
r.get('/kyc/:id/file/:name',(req,res)=>{const f=path.join(root,String(+req.params.id),path.basename(req.params.name));res.sendFile(f);});
r.post('/kyc/:id/:decision',(req,res)=>{
  const s={approve:'approved',reject:'rejected'}[req.params.decision];if(!s)throw bad(400,'invalid');
  res.json({changed:db.prepare('UPDATE users SET kyc_status=? WHERE id=?').run(s,+req.params.id).changes});
});
module.exports=r;
