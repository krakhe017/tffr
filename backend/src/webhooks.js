const r=require('express').Router();const express=require('express');const db=require('./db');
const stripe=process.env.STRIPE_SECRET_KEY?require('stripe')(process.env.STRIPE_SECRET_KEY):null;
r.post('/stripe',express.raw({type:'application/json'}),(req,res)=>{
  let ev;try{ev=stripe.webhooks.constructEvent(req.body,req.headers['stripe-signature'],process.env.STRIPE_WEBHOOK_SECRET);}
  catch{return res.status(400).send('bad signature');}
  const ins=db.prepare('INSERT OR IGNORE INTO ledger(user_id,amount,kind,ref,note) VALUES(?,?,?,?,?)');
  if(ev.type==='payment_intent.succeeded'){
    const pi=ev.data.object,m=pi.metadata||{};
    if(m.user_id&&m.credit)ins.run(+m.user_id,+m.credit,'topup','pi:'+pi.id,'card/wallet top-up');
  }
  if(ev.type==='charge.refunded'||ev.type==='charge.dispute.created'){
    const ch=ev.data.object,pid=ch.payment_intent;
    if(pid){const row=db.prepare('SELECT user_id,amount FROM ledger WHERE ref=?').get('pi:'+pid);
      if(row)ins.run(row.user_id,-row.amount,'reversal','rev:'+ev.type+':'+ch.id,'refund/dispute');}
  }
  res.json({received:true});
});
module.exports=r;
