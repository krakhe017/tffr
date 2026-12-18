require('dotenv').config();require('express-async-errors');
const express=require('express'),helmet=require('helmet'),cors=require('cors'),rateLimit=require('express-rate-limit');
for(const k of['JWT_SECRET','ADMIN_KEY'])if(!process.env[k]||process.env[k].length<16){console.error('Falta/Missing '+k+' (>=16 chars)');process.exit(1);}
const app=express();app.set('trust proxy',1);app.use(helmet());app.use(cors());
app.use('/webhooks',require('./webhooks'));
app.use(express.json({limit:'50kb'}));app.use(rateLimit({windowMs:60000,limit:120}));
app.use('/auth',require('./auth'));app.use('/kyc',require('./kyc'));app.use('/admin',require('./admin'));app.use('/',require('./wallet'));
app.use((e,req,res,next)=>{
  if(e.name==='ZodError')return res.status(400).json({error:'invalid_input'});
  if(!e.expose)console.error(e);
  res.status(e.status||500).json({error:e.expose?e.message:'server_error'});
});
app.listen(process.env.PORT||3000,()=>console.log('SoulCash API listo'));
