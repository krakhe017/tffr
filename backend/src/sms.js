const dev=new Map();
const tw=process.env.TWILIO_VERIFY_SID?require('twilio')(process.env.TWILIO_ACCOUNT_SID,process.env.TWILIO_AUTH_TOKEN):null;
exports.start=async phone=>{
  if(tw)return tw.verify.v2.services(process.env.TWILIO_VERIFY_SID).verifications.create({to:phone,channel:'sms'});
  if(process.env.NODE_ENV==='production')throw new Error('Twilio not configured');
  const c=String(Math.floor(100000+Math.random()*900000));dev.set(phone,c);console.log('[DEV] sms code',phone,c);
};
exports.check=async(phone,code)=>{
  if(tw){const r=await tw.verify.v2.services(process.env.TWILIO_VERIFY_SID).verificationChecks.create({to:phone,code});return r.status==='approved';}
  return dev.get(phone)===code;
};
