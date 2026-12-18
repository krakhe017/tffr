const r=require('express').Router();const multer=require('multer');const fs=require('fs');const path=require('path');const crypto=require('crypto');
const db=require('./db');const {auth,bad}=require('./util');
const root=process.env.KYC_DIR||path.join(process.cwd(),'kyc_files');
const up=multer({storage:multer.diskStorage({
  destination:(req,f,cb)=>{const d=path.join(root,String(req.user.id));fs.mkdirSync(d,{recursive:true,mode:0o700});cb(null,d);},
  filename:(req,f,cb)=>cb(null,f.fieldname+'-'+crypto.randomBytes(6).toString('hex')+'.jpg')}),
  limits:{fileSize:8*1024*1024},fileFilter:(q,f,cb)=>cb(/image\/(jpeg|png)/.test(f.mimetype)?null:bad(400,'image_only'),/image\/(jpeg|png)/.test(f.mimetype))});
r.post('/submit',auth,up.fields([{name:'front',maxCount:1},{name:'back',maxCount:1},{name:'selfie',maxCount:1}]),(req,res)=>{
  const u=req.user;
  if(!u.email_verified||!u.phone_verified)throw bad(403,'verify_contact');
  if(u.kyc_status==='approved')throw bad(409,'already_approved');
  const f=req.files||{};if(!f.front||!f.back||!f.selfie)throw bad(400,'three_images_required');
  db.prepare("UPDATE users SET kyc_status='pending' WHERE id=?").run(u.id);res.json({status:'pending'});
});
module.exports=r;module.exports.root=root;
