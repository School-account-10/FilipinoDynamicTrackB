const $=s=>document.querySelector(s);
let G={l:0,hp:3,sc:0};
const NAMES=["Phishing email","Weak password","2-step verification","Fake support call","Account checkup"];
function hud(){$("#lv").textContent="Level "+(G.l+1)+"/5";$("#hp").textContent="";$("#sc").textContent="Score "+G.sc;$("#sb").style.width=G.l*20+"%"}
let AC;function tone(f,t,d,v=.15,ty="sine"){const a=AC||(AC=new (window.AudioContext||window.webkitAudioContext)());if(a.state=="suspended")a.resume();const o=a.createOscillator(),g=a.createGain(),s=a.currentTime+t;o.type=ty;o.frequency.value=f;o.connect(g);g.connect(a.destination);g.gain.setValueAtTime(0,s);g.gain.linearRampToValueAtTime(v,s+.01);g.gain.exponentialRampToValueAtTime(.001,s+d);o.start(s);o.stop(s+d+.05)}
function sfx(k){try{if(k=="ping"){tone(1319,0,.6,.16);tone(1760,.13,.9,.13);tone(2637,.13,.4,.03)}
else if(k=="alert"){tone(988,0,.12,.07,"square");tone(740,.1,.15,.07,"square")}
else if(k=="ring"){for(let i=0;i<4;i++){tone(660,i*.5,.2,.08,"triangle");tone(880,i*.5+.2,.2,.08,"triangle")}}
else if(k=="win"){[523,659,784,1047].forEach((f,i)=>tone(f,i*.11,.4,.12))}
else if(k=="fail"){tone(220,0,.5,.14,"sawtooth");tone(147,.25,.7,.14,"sawtooth")}}catch(e){}}
function beep(n=2){sfx(n==1?"alert":n==3?"ring":"ping")}
function toast(t,cb){const e=$("#toast");e.innerHTML="<b>"+t[0]+"</b><br><span class='mu'>"+t[1]+"</span>";e.style.display="block";beep();e.onclick=()=>{e.style.display="none";cb()};e.tabIndex=0;e.setAttribute("role","button");e.onkeydown=ev=>{if(ev.key==="Enter"||ev.key===" "){ev.preventDefault();e.click()}}}
function modal(ok,title,body,btn,cb){sfx(ok?"win":"fail");const m=$("#modal");m.style.display="flex";m.innerHTML=`<div class="card ${ok?"good":"bad"}"><h2>${title}</h2><div>${body}</div><p><button class="btn p" id="mb">${btn}</button></p></div>`;$("#mb").onclick=()=>{m.style.display="none";cb()}}
function hurt(title,body,retry){modal(0,title,body+"<p><b>💀 Account compromised.</b> <span class='mu'>In real life, one mistake is all it takes. Start again from Level 1.</span></p>","Start over",()=>{G={l:0,hp:3,sc:0};go()})}
function win(pts,title,body){G.sc+=pts;G.l++;hud();modal(1,title,body,G.l>=5?"See results":"Next level →",go)}
function go(){hud();$("#toast").style.display="none";if(G.l>=5)return end();[L1,L2,L3,L4,L5][G.l]()}
function end(){$("#main").innerHTML=`<div class="card"><h2>🏆 Account secured!</h2><p>You finished all 5 levels with <b>${G.sc}</b> points and <b>zero mistakes</b>.</p><p class="mu">Your habits: spot phishing · long unique passwords · authenticator 2FA · never share codes · review devices &amp; app access.</p><p class="mu"><b>Scammed or hacked?</b> Change your passwords, tell your bank or e-wallet, and report it to the national hotline <b>1326</b> (toll-free, 24/7).</p><div class="row-act"><button class="btn p" onclick="G={l:0,hp:3,sc:0};go()">Play again</button><a class="btn" href="../../Lessons/online-safety.html">Read: Online Safety</a><a class="btn" href="../../index.html#learn">Back to NU-Gen</a></div></div>`}

function L1(){const R=[["Google Community Team","Welcome to your new Google Account","Here are a few tips to get started","Nov 28"],["Shopee PH","Your parcel is out for delivery","Arriving today in Las Piñas","Nov 30"],["Meralco e-Bill","Your November bill is ready","Amount due: ₱3,482.00","Dec 1"],["Ate Joy","Re: Sunday lunch","Bring the leche flan!","Dec 2"]];
$("#main").innerHTML=`<div class="tabs"><div class="on">📥 Primary</div><div>🏷 Promotions</div><div>👥 Social</div></div><div class="mrow un" id="open" tabindex="0" role="button"><span>☐ ☆</span><span class="s">PH Government Rewards</span><span class="t">🎉 YOU WON 100 BITCOIN!!! <span>– Congratulations! The Philippine Government…</span></span><span class="d">9:41 AM</span></div>`+R.map(r=>`<div class="mrow"><span>☐ ☆</span><span class="s">${r[0]}</span><span class="t">${r[1]} <span>– ${r[2]}</span></span><span class="d">${r[3]}</span></div>`).join("")+`<p class="mu">Level 1 · You have 1 new email. Open it and decide.</p>`;$("#open").onclick=L1mail;$("#open").onkeydown=e=>{if(e.key==="Enter"||e.key===" "){e.preventDefault();L1mail()}}}
function L1mail(){$("#main").innerHTML=`<div class="card mail"><div class="tbm"><button class="gbtn" onclick="L1()">←</button><button class="gbtn" id="rep">🛡 Report phishing</button><button class="gbtn" id="del">🗑 Delete</button></div><h2 class="subj">🎉 YOU WON 100 BITCOIN!!! <span class="chip">Inbox ×</span></h2>
<div class="snd"><div class="av">P</div><div><b>PH Government Rewards</b> <span class="mu">&lt;claims@pogo-ph-gov.win&gt;</span><div class="mu">to me ▾</div></div><span class="mu" style="margin-left:auto">9:41 AM (just now) ☆ ↩ ⋮</span></div>
<p>Congratulations! The Philippine Government, in courtesy of POGO, has selected your email for a <b>100 BTC</b> national reward. Claim within <b>10 minutes</b> or it will be given to someone else. Verify your Gmail password to receive the funds.</p>
<a class="lure" id="lure" tabindex="0" role="link" onfocus="$('#status').textContent='→ http://bit.ly/claim-btc-pogo-ph-now.win/login'" onmouseover="$('#status').textContent='→ http://bit.ly/claim-btc-pogo-ph-now.win/login'" onmouseout="$('#status').textContent=''">CLAIM MY 100 BTC NOW</a><div id="status"></div>
<div class="rr"><button class="gbtn">↩ Reply</button> <button class="gbtn">↪ Forward</button></div></div>
<p class="mu">Level 1 · Spot the scam. Check where a link really goes before you decide.</p>`;
if(matchMedia("(hover:none)").matches)$("#status").textContent="→ http://bit.ly/claim-btc-pogo-ph-now.win/login";
$("#lure").onclick=()=>hurt("😱 You clicked the link","It opened a fake Google login page. You typed your password and the attackers now have it. Because many people reuse passwords, they also tried it on Facebook, GCash and your bank. Real governments never give away crypto by email, and urgency plus a free prize are classic red flags.",L1);
const ok=()=>{G.sc+=100;modal(1,"👍 Nice one!","If you had clicked, the link would have led to a fake login page that steals your password, and possibly installed malware. Red flags you avoided: <b>too-good-to-be-true prize</b>, <b>fake urgency</b>, <b>strange .win domain</b>, <b>shortened link</b>, and a request for your password.",
"Continue",()=>{hud();toast(["🔔 Google Security Alert","Your password is too weak. Tap to update it."],()=>{G.l=1;go()})})};
$("#rep").onclick=ok;$("#del").onclick=ok}

const COMMON=["password","qwerty","123456","iloveyou","admin","letmein","welcome","juan","dela","cruz","pogi","maria","12345"];
function chk(p){return[[p.length>=12,"At least 12 characters"],[/[a-z]/.test(p)&&/[A-Z]/.test(p),"Upper and lowercase"],[/\d/.test(p),"A number"],[/[^A-Za-z0-9]/.test(p),"A symbol"],[!COMMON.some(w=>p.toLowerCase().includes(w))&&!/(.)\1\1|0123|1234|abcd/i.test(p),"No common words or patterns"]]}
function L2(){$("#main").innerHTML=`<div class="card"><h2>Update your password</h2><p class="mu">Google says your current password is too weak. Create a new one. <b>This is practice, so do not type a password you really use.</b></p>
<input type="password" id="pw" placeholder="New password" autocomplete="off"><p class="chk" id="ck"></p>
<button class="btn p" id="sv">Save password</button><div id="fl"></div></div><p class="mu">Level 2 · A strong password is long, unique, and not a common word. A passphrase of several random words works too.</p>`;
const upd=()=>{$("#ck").innerHTML=chk($("#pw").value).map(c=>`<div class="${c[0]?"y":""}">${c[0]?"✔":"○"} ${c[1]}</div>`).join("")};upd();$("#pw").oninput=upd;
$("#sv").onclick=()=>{const r=chk($("#pw").value);if(r.every(c=>c[0]))return win(150,"🔐 Strong password!","Long, mixed, and unpredictable. Remember: use it <b>only here</b> and store it in a password manager, so every account has a different one.");
$("#sv").disabled=true;const loc=["Moscow, RU","Lagos, NG","Hanoi, VN","Unknown VPN","São Paulo, BR","Kyiv, UA","Cebu, PH"];let n=0;const f=$("#fl");
const t=setInterval(()=>{beep(1);f.insertAdjacentHTML("afterbegin",`<div class="alert">⚠ New login from ${loc[n%7]} · ${new Date().toLocaleTimeString()}</div>`);if(++n>=9){clearInterval(t);hurt("🚨 Password cracked!","Weak passwords fall to guessing and credential-stuffing tools in seconds, and attackers were already logging in from everywhere.",L2)}},330)}}

function L3(){$("#main").innerHTML=`<div class="card"><h2>Turn on 2-Step Verification</h2><p class="mu">Even a strong password can leak. Pick a second step.</p>
<button class="opt" data-k="0">📱 Text message (SMS) code to my number</button>
<button class="opt" data-k="1">🔑 Authenticator app or passkey on my phone</button>
<button class="opt" data-k="2">⏭ Skip, my password is strong enough</button>
<button class="opt" data-k="3">📧 Send codes to a backup email with the same password</button></div><p class="mu">Level 3 · Choose the strongest second factor.</p>`;
const M=[["📵 SIM-swap!","Scammers convinced your telco to move your number to their SIM and received your codes. SMS is better than nothing but can be intercepted."],["",""],["😬 No second layer","A leaked or phished password was enough. One factor is a single point of failure."],["🔁 Same weak link","If that email shares the password, one breach opens both doors."]];
document.querySelectorAll(".opt").forEach(b=>b.onclick=()=>{const k=+b.dataset.k;k==1?win(150,"✅ Excellent","Authenticator apps and passkeys resist phishing and SIM-swaps far better than SMS. Save your backup codes somewhere offline."):hurt(M[k][0],M[k][1],L3)})}

function L4(){beep(3);$("#main").innerHTML=`<div class="card"><h2>📞 Incoming call: “Google Support”</h2><p>“Hello Sir/Ma’am, hackers are inside your account! We just sent a 6-digit code. Read it to me quickly so I can block them.”</p>
<div class="phone"><b>SMS · Google</b><br>Your Google verification code is <b>482913</b>. Don’t share it with anyone.</div>
<button class="opt" data-k="0">Read the code out, it’s urgent</button>
<button class="opt" data-k="1">Hang up, and check security from the official Google app/site myself</button>
<button class="opt" data-k="2">Give only the first 3 digits to “verify” them</button></div><p class="mu">Level 4 · Social engineering.</p>`;
document.querySelectorAll(".opt").forEach(b=>b.onclick=()=>{const k=+b.dataset.k;k==1?win(150,"📵 Great call","Google never phones you asking for codes. Codes are for <b>you</b> only. Scammers create urgency so you don’t think. Hanging up and checking directly is always safe."):hurt(k?"🧩 Partial codes help too":"🔓 Account taken over","Whoever has the code has your account, and half a code narrows guessing a lot. The caller was using it to log in at that very moment.",L4)})}

const ITEMS=[["💻 Windows · Las Piñas, PH · active now",0],["📱 iPhone · Quezon City, PH · yesterday",0],["🐧 Unknown Linux · Lagos, NG · 2 hrs ago",1],["🖥 Internet café PC · Makati · 3 days ago (never signed out)",1],["🧩 App “FreeVPN Pro” · can read all your email",1],["📅 App “Google Calendar” · calendar access (you installed it)",0]];
function L5(){$("#main").innerHTML=`<div class="card"><h2>Security checkup</h2><p class="mu">Tap everything that should be <b>removed or signed out</b>, then confirm.</p><div id="it"></div><button class="btn p" id="go">Confirm removals</button></div><p class="mu">Level 5 · Final review of devices and third-party access.</p>`;
$("#it").innerHTML=ITEMS.map((x,i)=>`<div class="row" data-i="${i}">${x[0]}</div>`).join("");
document.querySelectorAll(".row").forEach(r=>r.onclick=()=>r.classList.toggle("sel"));
$("#go").onclick=()=>{const w=[...document.querySelectorAll(".row")].filter(r=>(r.classList.contains("sel")?1:0)!==ITEMS[r.dataset.i][1]).map(r=>ITEMS[r.dataset.i][0]);
w.length?hurt("🧐 Not quite","Remember: remove anything you don’t recognize, any public/shared computer, and apps with excess access. Keep your own devices and apps. Mistakes: <br>• "+w.join("<br>• "),L5):win(200,"🛡 Account clean!","You removed an attacker’s session, a shared PC and a spyware-like app, while keeping your real devices. Do this checkup every few months.")}}
go();
