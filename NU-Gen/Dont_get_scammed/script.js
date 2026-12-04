const $=s=>document.querySelector(s);
let G={l:0,sc:0},AC;
function tone(f,t,d,v=.12,ty="sine"){const a=AC||(AC=new(window.AudioContext||window.webkitAudioContext)());if(a.state=="suspended")a.resume();const o=a.createOscillator(),g=a.createGain(),s=a.currentTime+t;o.type=ty;o.frequency.value=f;o.connect(g);g.connect(a.destination);g.gain.setValueAtTime(0,s);g.gain.linearRampToValueAtTime(v,s+.01);g.gain.exponentialRampToValueAtTime(.001,s+d);o.start(s);o.stop(s+d+.05)}
function sfx(k){try{if(k=="ping"){tone(1319,0,.5,.14);tone(1760,.13,.7,.1)}else if(k=="win")[523,659,784,1047].forEach((f,i)=>tone(f,i*.11,.4));else{tone(220,0,.5,.14,"sawtooth");tone(147,.25,.7,.14,"sawtooth")}}catch(e){}}
function hud(){$("#lv").textContent="Level "+(Math.min(G.l,3)+1)+"/4";$("#sc").textContent="Score "+G.sc;$("#sb").style.width=G.l*25+"%"}
function toast(t,cb){const e=$("#toast");e.innerHTML="<b>"+t[0]+"</b><br><span class='mu'>"+t[1]+"</span>";e.style.display="block";sfx("ping");e.onclick=()=>{e.style.display="none";cb()}}
function modal(ok,title,body,btn,cb){sfx(ok?"win":"fail");const m=$("#modal");m.style.display="flex";m.innerHTML=`<div class="card ${ok?"good":"bad"}"><h2>${title}</h2><div>${body}</div><p><button class="btn" id="mb">${btn}</button></p></div>`;$("#mb").onclick=()=>{m.style.display="none";cb()}}
function hurt(title,body){modal(0,title,body+"<p><b>💸 You got scammed.</b> <span class='mu'>In real life the money rarely comes back. Start again from Level 1.</span></p>","Start over",()=>{G={l:0,sc:0};go()})}
const T=[["🔔 New message","Someone is interested in your phone listing."],["💬 Messenger · Anna 💕","She sent you something exciting. Tap to read."],["📧 New email","Congratulations, you got a job offer! Tap to read."]];
function win(p,title,body){G.sc+=p;G.l++;hud();modal(1,title,body,G.l>=4?"See results":"Continue",()=>G.l>=4?go():(hud(),toast(T[G.l-1],go)))}
function go(){hud();$("#toast").style.display="none";if(G.l>=4)return end();LV[G.l]()}
function end(){$("#main").innerHTML=`<div class="card box"><h2>🏆 Scam-proof!</h2><p>You finished all 4 levels with <b>${G.sc}</b> points and <b>zero lost pesos</b>.</p><p class="mu">Your habits: never tap unexpected links · verify payments in your own app · guaranteed returns are a scam · real jobs never charge fees.</p><button class="btn" onclick="G={l:0,sc:0};go()">Play again</button></div>`}

function inbox(c){$("#main").innerHTML=`<div class="tabs"><div class="on">📥 Primary</div><div>🏷 Promotions</div><div>👥 Social</div></div><div class="mrow un" id="open"><span>☐ ☆</span><span class="s">${c.from}</span><span class="t">${c.subj} <span>– ${c.snip}</span></span><span class="d">9:41 AM</span></div>`+c.fill.map(r=>`<div class="mrow"><span>☐ ☆</span><span class="s">${r[0]}</span><span class="t">${r[1]} <span>– ${r[2]}</span></span><span class="d">${r[3]}</span></div>`).join("")+`<p class="mu">Level ${G.l+1} · You have 1 new email. Open it and decide.</p>`;$("#open").onclick=()=>mail(c)}
function mail(c){const tools=c.chk?"":`<button class="gbtn" id="rep">🛡 Report spam</button><button class="gbtn" id="del">🗑 Delete</button>`;
$("#main").innerHTML=`<div class="card mail"><div class="tbm"><button class="gbtn" id="bk">←</button>${tools}</div><h2 class="subj">${c.subj} <span class="chip">Inbox ×</span></h2>
<div class="snd"><div class="av">${c.from[0]}</div><div><b>${c.from}</b> <span class="mu">&lt;${c.addr}&gt;</span><div class="mu">to me ▾</div></div><span class="mu" style="margin-left:auto">9:41 AM (just now) ☆ ↩ ⋮</span></div>
${c.body}${c.lure?`<a class="lure" id="lure" onmouseover="$('#st').textContent='→ ${c.url}'" onmouseout="$('#st').textContent=''">${c.lure}</a><div id="st"></div>`:""}<div id="ex"></div></div><p class="mu">${c.hint}</p>`;
$("#bk").onclick=()=>inbox(c);
if(c.lure)$("#lure").onclick=()=>hurt(c.lureT,c.lureB);
const ok=()=>win(c.pts,c.okT,c.okB);
if(!c.chk){$("#rep").onclick=ok;$("#del").onclick=ok}
if(c.opts){$("#ex").innerHTML=c.opts.map((o,i)=>`<button class="opt" data-i="${i}">${o[0]}</button>`).join("");
document.querySelectorAll(".opt").forEach(b=>b.onclick=()=>{const o=c.opts[+b.dataset.i];o[1]?ok():hurt(o[2],o[3])})}
if(c.chk){$("#ex").innerHTML=`<p class="mu">Tap every <b>red flag</b>, then confirm.</p><div id="it">`+c.chk.map((x,i)=>`<div class="row" data-i="${i}">${x[0]}</div>`).join("")+`</div><p><button class="btn" id="go">Confirm red flags</button></p>`;
document.querySelectorAll(".row").forEach(r=>r.onclick=()=>r.classList.toggle("sel"));
$("#go").onclick=()=>{const w=[...document.querySelectorAll(".row")].filter(r=>(r.classList.contains("sel")?1:0)!==c.chk[r.dataset.i][1]).map(r=>c.chk[r.dataset.i][0]);
w.length?hurt("🧐 Not quite","Real employers never charge fees, use proper company emails, hold real interviews and pay for real work. Mistakes:<br>• "+w.join("<br>• ")):ok()}}}

const L1=()=>inbox({from:"J&T Express PH",addr:"noreply@jnt-ph-redelivery.top",subj:"📦 Parcel on hold: pay ₱49 delivery fee",snip:"Pay within 2 hours or it will be returned",pts:100,
fill:[["Meralco e-Bill","Your November bill is ready","Amount due: ₱3,482.00","Dec 1"],["Ate Joy","Re: Sunday lunch","Bring the leche flan!","Dec 2"],["Google Community Team","Welcome to your new Google Account","Here are a few tips","Nov 28"],["Shopee PH","Your order has shipped","Arriving this week","Nov 30"]],
body:`<p>Dear customer, your parcel could not be delivered because of an <b>unpaid ₱49 delivery fee</b>. Pay within <b>2 hours</b> or it will be returned to sender. Confirm your card details and the OTP we text you.</p>`,
lure:"PAY ₱49 NOW",url:"http://jnt-ph-redelivery.top/pay",lureT:"😱 You clicked the link",lureB:"It opened a fake payment page. You typed your card number and OTP, and ₱18,000 was charged in minutes. Scammers use tiny fees to steal card details, and urgency to stop you from thinking.",
okT:"👍 Nice one!",okB:"Red flags you avoided: <b>a parcel you never expected</b>, <b>tiny fee + 2-hour deadline</b>, <b>strange .top domain</b>, and a request for your <b>card and OTP</b>. Check the official courier app yourself instead.",hint:"Level 1 · Spot the scam. Hover over links before you decide."});

const L2=()=>inbox({from:"Mark R.",addr:"mark.r.buyer88@gmail.com",subj:"Re: iPhone 13 for sale – payment sent 🙏",snip:"I sent ₱15,000 by mistake",pts:150,
fill:[["Marketplace","3 new messages on your listing","Is this still available?","Dec 3"],["GCash","Your cash-in was successful","₱500.00 added","Dec 2"],["Ate Joy","Re: Sunday lunch","Bring the leche flan!","Dec 2"],["Lazada","Your voucher expires soon","Use it by Dec 5","Dec 1"]],
body:`<p>Hi! I’ll take the phone for ₱12,000. I sent <b>₱15,000</b> by GCash by mistake 🙏 <i>[screenshot attached]</i></p><p>Please send back the <b>₱3,000 difference</b> ASAP, I need it for my sick mom. My courier will pick up the phone today.</p>`,
opts:[["Send back ₱3,000, he looks honest",0,"💸 No money ever arrived","The screenshot was edited. Your GCash balance never increased, so you lost ₱3,000 and the phone."],["Check my own GCash app first. No payment shows, so no deal and no refund",1],["Ask for his number and send the ₱3,000 there",0,"💸 Same scam, new route","Changing the channel doesn’t prove the payment. You still sent real money against fake proof."]],
okT:"✅ Perfect",okB:"Screenshots are easy to fake. Only <b>your own app or bank balance</b> proves payment. Overpayment-and-refund is a classic scam, and pressure plus a sob story is a red flag.",hint:"Level 2 · Meet in public and confirm payment in your own app before handing over anything."});

const L3=()=>inbox({from:"Anna 💕",addr:"anna.lovely.88@outlook.com",subj:"Hey babe, you have to see this 🚀",snip:"I made ₱40,000 in 3 days",pts:150,
fill:[["BDO Alerts","Your statement is ready","View in the BDO app","Dec 3"],["Ate Joy","Re: Sunday lunch","Bring the leche flan!","Dec 2"],["Spotify","Your weekly mix","New songs for you","Dec 1"],["Grab","Your receipt","Trip to Alabang","Nov 30"]],
body:`<p>My uncle trades crypto and I made <b>₱40,000 in 3 days</b>! It’s <b>guaranteed 30% weekly, no risk</b>. Start with just ₱5,000 on this app. Spots close tonight.</p><p>Trust me babe, I wouldn’t lie to you. The dashboard shows your profits growing 📈 (We met online two weeks ago, remember?)</p>`,
opts:[["Invest ₱5,000 to try it small",0,"📉 Investment & romance scam","The dashboard showed fake profits. When you tried to withdraw, they demanded “taxes” and “fees”. Small first deposits lead to bigger ones, then everything is gone."],["Refuse. Guaranteed returns are impossible. Check if the company is SEC-registered",1],["Ask her to screenshot her withdrawal",0,"🖼 Faked again","Screenshots can be fabricated, and she is part of the scam. Engaging longer only tells them you’re interested."]],
okT:"🛑 Great call",okB:"<b>Guaranteed high returns</b>, a <b>deadline</b> and an online-only “friend” pushing you are classic scam signs. Real investments always carry risk. Nobody who loves you needs you to send money.",hint:"Level 3 · Romance and investment scams."});

const L4=()=>inbox({from:"HR Recruitment",addr:"hr.careers.ph@gmail.com",subj:"Job offer: Online Assistant ₱5,000/day",snip:"Work from home, start tomorrow",pts:200,chk:[["💰 “Pay ₱2,500 training fee before you start”",1],["📧 Recruiter uses a @gmail.com address, not a company one",1],["💬 “Only Telegram interviews, no video call”",1],["🏠 “Earn ₱5,000 a day liking videos at home”",1],["📄 Job post lists company name, address and duties",0],["🏢 Interview at the office address on the company’s own website",0],["📜 Contract with SSS, PhilHealth and Pag-IBIG contributions",0]],
fill:[["LinkedIn","5 new jobs for you","Customer Service Rep","Dec 3"],["JobStreet","Your application was viewed","Thank you for applying","Dec 2"],["Ate Joy","Re: Sunday lunch","Bring the leche flan!","Dec 2"],["Indeed","Jobs near Las Piñas","Apply today","Dec 1"]],
body:`<p>Congratulations! You are hired as an Online Assistant. Pay a one-time training fee, then reply on Telegram to start. Below are details you found while researching.</p>`,
okT:"🛡 Job scam spotted!",okB:"You flagged the fee, the free email, the chat-only interview and the too-good pay, while keeping the signs of a legitimate employer. Always research a company before you apply.",hint:"Level 4 · Final level: fake job offers."});
const LV=[L1,L2,L3,L4];
go();
