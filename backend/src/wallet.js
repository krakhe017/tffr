const r=require('express').Router();const db=require('./db');const crypto=require('crypto');const {z}=require('zod');
const stripe=process.env.STRIPE_SECRET_KEY?require('stripe')(process.env.STRIPE_SECRET_KEY):null;
const {auth,verified,balance,bad,publicUser}=require('./util');
const CUR=process.env.CURRENCY||'usd';
const fee=a=>Math.round(a*(+process.env.FEE_PERCENT||0)/100)+(+process.env.FEE_FIXED_CENTS||0);
const cents=z.number().int().positive();
r.get('/me',auth,(req,res)=>res.json(publicUser(req.user)));
r.get('/wallet',auth,(req,res)=>res.json({balance:balance(req.user.id),currency:CUR,
  recent:db.prepare('SELECT id,amount,kind,note,created_at FROM ledger WHERE user_id=? ORDER BY id DESC LIMIT 5').all(req.user.id)}));
r.get('/transactions',auth,(req,res)=>{
  const before=+req.query.before||9e15;
  res.json(db.prepare(`SELECT l.id,l.amount,l.kind,l.note,l.created_at,u.first_name,u.tag FROM ledger l LEFT JOIN users u ON u.id=l.counterparty_id
   WHERE l.user_id=? AND l.id<? ORDER BY l.id DESC LIMIT 30`).all(req.user.id,before));
});
r.get('/lookup',auth,verified,(req,res)=>{
  const q=String(req.query.q||'').trim().toLowerCase().replace(/^soulcash:/,'');
  const u=db.prepare('SELECT first_name,last_name,tag,id FROM users WHERE (tag=? OR email=? OR phone=?) AND kyc_status=\'approved\'').get(q,q,String(req.query.q||'').trim());
  if(!u||u.id===req.user.id)throw bad(404,'not_found');
  res.json({name:u.first_name+' '+u.last_name[0]+'.',tag:u.tag});
});
r.post('/transfer',auth,verified,(req,res)=>{
  const {to,amount,note}=z.object({to:z.string().min(3),amount:cents.max(+process.env.MAX_TRANSFER_CENTS||200000),note:z.string().max(140).optional()}).parse(req.body);
  const q=to.trim().toLowerCase().replace(/^soulcash:/,'');
  const dest=db.prepare("SELECT id FROM users WHERE (tag=? OR email=? OR phone=?) AND kyc_status='approved'").get(q,q,to.trim());
  if(!dest||dest.id===req.user.id)throw bad(404,'not_found');
  const run=db.transaction(()=>{
    if(balance(req.user.id)<amount)throw bad(402,'insufficient_funds');
    const id=crypto.randomUUID(),ins=db.prepare('INSERT INTO ledger(user_id,amount,kind,ref,counterparty_id,note) VALUES(?,?,?,?,?,?)');
    ins.run(req.user.id,-amount,'transfer_out',`tr:${id}:out`,dest.id,note||null);
    ins.run(dest.id,amount,'transfer_in',`tr:${id}:in`,req.user.id,note||null);return id;});
  res.json({id:run.immediate(),balance:balance(req.user.id)});
});
r.get('/topup/quote',auth,(req,res)=>{const a=Math.floor(+req.query.amount);if(!(a>0))throw bad(400,'invalid_amount');res.json({fee:fee(a),total:a+fee(a)});});
r.post('/topup/intent',auth,verified,async(req,res)=>{
  if(!stripe)throw bad(503,'payments_not_configured');
  const {amount}=z.object({amount:cents.min(500).max(+process.env.MAX_TOPUP_CENTS||500000)}).parse(req.body);
  const pi=await stripe.paymentIntents.create({amount:amount+fee(amount),currency:CUR,automatic_payment_methods:{enabled:true},
    receipt_email:req.user.email,metadata:{user_id:String(req.user.id),credit:String(amount)}});
  res.json({clientSecret:pi.client_secret,fee:fee(amount),total:amount+fee(amount)});
});
r.post('/giftcards/redeem',auth,verified,(req,res)=>{
  const code=z.object({code:z.string().min(8).max(40)}).parse(req.body).code.toUpperCase().replace(/[\s-]/g,'');
  const run=db.transaction(()=>{
    const gc=db.prepare('SELECT * FROM gift_cards WHERE REPLACE(code,\'-\',\'\')=?').get(code);
    if(!gc)throw bad(404,'code_invalid');
    if(db.prepare('UPDATE gift_cards SET redeemed_by=?,redeemed_at=CURRENT_TIMESTAMP WHERE code=? AND redeemed_by IS NULL').run(req.user.id,gc.code).changes!==1)throw bad(409,'code_used');
    db.prepare('INSERT INTO ledger(user_id,amount,kind,ref,note) VALUES(?,?,?,?,?)').run(req.user.id,gc.amount,'giftcard',`gc:${gc.code}`,'gift card');
    return gc.amount;});
  res.json({credited:run.immediate(),balance:balance(req.user.id)});
});
module.exports=r;
