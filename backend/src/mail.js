const nodemailer=require('nodemailer');
const t=process.env.SMTP_HOST?nodemailer.createTransport({host:process.env.SMTP_HOST,port:+process.env.SMTP_PORT||587,
 auth:{user:process.env.SMTP_USER,pass:process.env.SMTP_PASS}}):null;
exports.sendEmailCode=async(to,code)=>{
  if(!t){if(process.env.NODE_ENV==='production')throw new Error('SMTP not configured');console.log('[DEV] email code',to,code);return;}
  await t.sendMail({from:process.env.MAIL_FROM,to,subject:'SoulCash · '+code,text:`Tu código / Your code: ${code} (10 min)`});
};
