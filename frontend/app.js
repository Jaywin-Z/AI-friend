const $ = id => document.getElementById(id);
const messages = $('messages');
const input = $('messageInput');
const typing = $('typing');
let history = [];
let speakingEnabled = true;
let listening = false;

const defaults = {girlName:'小樱', userName:'', apiBase:'', remember:true};
let settings = {...defaults, ...JSON.parse(localStorage.getItem('jyan-settings') || '{}')};

function applySettings(){
  $('girlName').value = settings.girlName;
  $('userName').value = settings.userName;
  $('apiBase').value = settings.apiBase;
  $('rememberToggle').checked = settings.remember;
  document.querySelector('.character-heading h1').innerHTML = `${escapeHtml(settings.girlName)} <span class="heart">♥</span>`;
}
function escapeHtml(s){return String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));}
function saveHistory(){if(settings.remember)localStorage.setItem('jyan-history',JSON.stringify(history));}
function timeNow(){return new Date().toLocaleTimeString('zh-CN',{hour:'2-digit',minute:'2-digit'});}
function addMessage(role,text,save=true){
  const row=document.createElement('div'); row.className=`message-row ${role}`;
  if(role==='bot'){const av=document.createElement('div');av.className='mini-avatar';av.textContent='樱';row.appendChild(av);}
  const bubble=document.createElement('div');bubble.className='bubble-msg';
  if(role==='bot'){const sender=document.createElement('span');sender.className='sender';sender.textContent=settings.girlName;bubble.appendChild(sender);}
  const p=document.createElement('p');p.textContent=text;bubble.appendChild(p);
  const time=document.createElement('time');time.textContent=timeNow();bubble.appendChild(time);row.appendChild(bubble);messages.appendChild(row);
  messages.scrollTop=messages.scrollHeight;
  if(save){history.push({role:role==='bot'?'assistant':'user',content:text});saveHistory();}
}
function setBubble(text){$('bubble').textContent=text.length>55?text.slice(0,54)+'…':text;}
function setMood(mood){$('moodLabel').textContent='心情 · '+mood;document.querySelectorAll('.quick-moods button').forEach(b=>b.classList.toggle('active',b.dataset.mood===mood));}
function speak(text){
  if(!speakingEnabled || !('speechSynthesis' in window))return;
  speechSynthesis.cancel(); const u=new SpeechSynthesisUtterance(text);u.lang='zh-CN';u.rate=.96;u.pitch=1.12;
  u.onstart=()=>{$('avatar').classList.add('talking');$('statusText').textContent=settings.girlName+'正在说话…';};
  u.onend=()=>{$('avatar').classList.remove('talking');$('statusText').textContent='正在等你说话';};
  speechSynthesis.speak(u);
}
function localReply(text){
  const t=text.toLowerCase();
  if(/你好|嗨|在吗|hi|hello/.test(t))return `在呀在呀！${settings.userName?settings.userName+'，':''}看到你来我就很开心啦。今天想聊些什么？`;
  if(/累|疲惫|辛苦|压力|难过|伤心/.test(t))return '辛苦啦，先给你一个云抱抱。要不要先休息一下？如果你愿意，也可以慢慢告诉我发生了什么，我会认真听。';
  if(/开心|高兴|成功|完成|考过/.test(t))return '哇！听起来是件很棒的事！我替你开心～快和我多讲一点，我想听细节！';
  if(/喜欢你|爱你|想你/.test(t))return '欸……突然这么直球，我会害羞的啦。♡ 我很珍惜和你聊天的时光。';
  if(/名字|叫什么/.test(t))return `我叫${settings.girlName}！是你的 AI 伙伴。你也可以在设置里给我换个名字哦。`;
  if(/天气|吃饭|睡觉/.test(t))return '这个我想认真关心一下你～有好好照顾自己吗？记得吃饭、喝水，也别熬太晚哦。';
  return ['嗯嗯，我在认真听。然后呢？我有点好奇后面发生了什么。','听你这么说，我能理解你的意思。要不要再和我多讲一点？','如果是我，我会想先陪你把这件事理清楚。你最在意的部分是什么呀？','诶嘿，我记下来啦（在这次聊天里）。还有什么想告诉我的吗？'][Math.floor(Math.random()*4)];
}
async function getReply(text){
  if(settings.apiBase){
    const response=await fetch(settings.apiBase,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({message:text,history:history.slice(-16),profile:{girlName:settings.girlName,userName:settings.userName}})});
    if(!response.ok)throw new Error(`AI 服务返回错误：${response.status}`);
    const data=await response.json(); if(!data.reply)throw new Error('AI 服务没有返回 reply 字段');return data.reply;
  }
  return localReply(text);
}
async function send(){
  const text=input.value.trim();if(!text)return;
  addMessage('user',text);input.value='';input.style.height='auto';setBubble('我在听你说哦 ♡');
  typing.hidden=false;$('sendBtn').disabled=true;
  try{
    await new Promise(r=>setTimeout(r,550));
    const reply=await getReply(text);typing.hidden=true;addMessage('bot',reply);setBubble(reply);speak(reply);
    $('statusText').textContent='正在等你说话';
  }catch(err){typing.hidden=true;const msg='哎呀，连接 AI 服务时遇到问题了。请检查后端地址和服务状态。';addMessage('bot',msg);setBubble(msg);console.error(err);}
  finally{$('sendBtn').disabled=false;input.focus();}
}
$('sendBtn').addEventListener('click',send);
input.addEventListener('keydown',e=>{if(e.key==='Enter'&&!e.shiftKey){e.preventDefault();send();}});
input.addEventListener('input',()=>{input.style.height='auto';input.style.height=Math.min(input.scrollHeight,110)+'px';});
$('settingsBtn').onclick=()=>$('settingsDialog').showModal();
$('saveSettings').onclick=()=>{settings={girlName:$('girlName').value.trim()||'小樱',userName:$('userName').value.trim(),apiBase:$('apiBase').value.trim(),remember:$('rememberToggle').checked};localStorage.setItem('jyan-settings',JSON.stringify(settings));if(!settings.remember){localStorage.removeItem('jyan-history');history=[];}else saveHistory();applySettings();};
$('clearBtn').onclick=()=>{if(confirm('确定清空本设备保存的聊天记录吗？')){history=[];localStorage.removeItem('jyan-history');messages.innerHTML='<div class="date-divider"><span>今天 · 现在</span></div>';addMessage('bot','聊天记录已经清空啦。我们重新开始吧！',false);}};
$('speakToggle').onclick=()=>{speakingEnabled=!speakingEnabled;$('speakToggle').innerHTML=speakingEnabled?'🔊 <span>朗读开启</span>':'🔇 <span>朗读关闭</span>';if(!speakingEnabled&&'speechSynthesis'in window)speechSynthesis.cancel();};
$('voiceBtn').onclick=()=>{
  const SR=window.SpeechRecognition||window.webkitSpeechRecognition;
  if(!SR){alert('当前浏览器暂不支持语音识别。建议使用最新版 Chrome 或 Edge，并通过 HTTPS 访问。');return;}
  if(listening)return;const rec=new SR();rec.lang='zh-CN';rec.interimResults=false;rec.maxAlternatives=1;listening=true;
  $('voiceBtn').textContent='🎙 正在听…';$('statusText').textContent='请开始说话';
  rec.onresult=e=>{input.value=e.results[0][0].transcript;input.dispatchEvent(new Event('input'));};
  rec.onerror=e=>console.warn('Speech recognition:',e.error);
  rec.onend=()=>{listening=false;$('voiceBtn').innerHTML='🎙 <span>语音</span>';$('statusText').textContent='正在等你说话';};
  rec.start();
};
document.querySelectorAll('.quick-moods button').forEach(b=>b.onclick=()=>{setMood(b.dataset.mood);setBubble(b.dataset.mood==='害羞'?'才、才没有一直等你呢…♡':b.dataset.mood==='撒娇'?'再陪我聊一会儿嘛～':'今天也要元气满满！');});
function restore(){
  applySettings();
  if(settings.remember){try{history=JSON.parse(localStorage.getItem('jyan-history')||'[]');history.forEach(m=>addMessage(m.role==='assistant'?'bot':'user',m.content,false));}catch{history=[];}}
}
restore();
if('serviceWorker' in navigator && location.protocol.startsWith('http'))navigator.serviceWorker.register('./sw.js').catch(console.warn);
