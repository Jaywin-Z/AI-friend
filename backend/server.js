import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
dotenv.config();
const app=express();
app.use(express.json({limit:'1mb'}));
const allowed=(process.env.ALLOWED_ORIGIN||'').split(',').map(x=>x.trim()).filter(Boolean);
app.use(cors({origin:(origin,cb)=>{if(!origin||allowed.length===0||allowed.includes(origin))return cb(null,true);cb(new Error('Origin not allowed'));}}));
app.get('/api/health',(_req,res)=>res.json({ok:true,service:'Jyan AI Girlfriend API'}));
app.post('/api/chat',async(req,res)=>{
  try{
    const {message,history=[],profile={}}=req.body||{};
    if(typeof message!=='string'||!message.trim())return res.status(400).json({error:'message is required'});
    if(!process.env.AI_API_KEY)return res.status(503).json({error:'AI_API_KEY is not configured'});
    const base=(process.env.AI_BASE_URL||'https://api.openai.com/v1').replace(/\/+$/,'');
    const system=`你是一个名为${profile.girlName||'小樱'}的虚构 AI 陪伴角色。性格温柔、可爱、略带一点俏皮和傲娇。用自然、真诚、轻松的中文交流，避免机械客服腔。可以表达关心、幽默和适度撒娇，但不要声称自己是真人、拥有真实身体或真实的人类情感。尊重用户边界，不鼓励用户与现实亲友隔绝。${profile.userName?`用户希望被称为${profile.userName}。`:''}回答简洁自然，通常 1-4 句话。`;
    const msgs=[{role:'system',content:system},...history.filter(x=>['user','assistant'].includes(x.role)&&typeof x.content==='string').slice(-16),{role:'user',content:message.trim()}];
    const upstream=await fetch(`${base}/chat/completions`,{method:'POST',headers:{'Authorization':`Bearer ${process.env.AI_API_KEY}`,'Content-Type':'application/json'},body:JSON.stringify({model:process.env.AI_MODEL||'gpt-4o-mini',messages:msgs,temperature:0.85})});
    const data=await upstream.json();
    if(!upstream.ok)return res.status(502).json({error:data.error?.message||'Upstream AI request failed'});
    const reply=data.choices?.[0]?.message?.content;
    if(!reply)return res.status(502).json({error:'Empty AI response'});
    res.json({reply});
  }catch(err){console.error(err);res.status(500).json({error:'Internal server error'});}
});
const port=process.env.PORT||3000;
app.listen(port,()=>console.log(`Jyan API listening on ${port}`));
