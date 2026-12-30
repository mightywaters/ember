"use strict";
/* =========================================================
   Settings for the person who runs Ember
   SUGGEST_URL: a Formspree form address (https://formspree.io/f/xxxxxxx).
   When set, links people add can be sent to you as suggestions,
   and you get an email for each one. Leave empty to send nothing.
   ========================================================= */
const SUGGEST_URL="";
/* SITE: Ember's public address, used in every shared link */
const SITE="https://mightywaters.github.io/ember/";
/* =========================================================
   Ember: keep your faith fire lit
   ========================================================= */
const $=s=>document.querySelector(s);
const $$=s=>[...document.querySelectorAll(s)];
const esc=s=>String(s).replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
const HABITS=[
["bible","Bible reading","Your list"],["study","Bible study","Your list"],["pray","Prayer","Your list"],["fast","Fasting","Your list"],["tithe","Tithing","Your list"],["devo","Devotionals","Your list"],["sun","Sunday service","Your list"],["mid","Mid-week service","Your list"],["lead","Leading a small group","Your list"],["vol","Volunteering","Your list"],["miss","Missions trip","Your list"],["testi","Giving testimony","Your list"],["wn","Witnessing: neighbors","Your list"],["wf","Witnessing: friends","Your list"],["ws","Witnessing: strangers","Your list"],
["journal","Gratitude journaling","Suggested"],["memo","Scripture memory","Suggested"],["worship","Worship time","Suggested"],["kind","Act of kindness","Suggested"],["acct","Accountability check-in","Suggested"],["sabbath","Sabbath rest","Suggested"],["host","Hospitality: meal with someone","Suggested"],["forgive","Forgiveness or reconciliation","Suggested"]];

/* ---------- Saved state ---------- */
let S;try{S=JSON.parse(localStorage.getItem("ember"))}catch(e){}
S=Object.assign({on:["bible","pray","devo","sun"],log:{},tithe:"",links:[],denom:"Nondenominational / Evangelical",tr:"web",book:"John",ch:1,
earn:{},x:{},c:{},spent:0,fz:0,frozen:[],shieldWk:"",ms:[],goal:100,verses:[],rolled:{},read:{},boost:0,sabDay:0,best:0,jarFull:[],q:null},S||{});
const save=()=>{try{localStorage.setItem("ember",JSON.stringify(S))}catch(e){}};
const day=(o=0)=>{const d=new Date();d.setDate(d.getDate()+o);return d.toLocaleDateString("en-CA")};
const done=(id,d=day())=>(S.log[d]||[]).includes(id);
const name=id=>(HABITS.find(h=>h[0]==id)||[,id])[1];
const RM=matchMedia("(prefers-reduced-motion: reduce)");
const fmt=n=>Math.round(n).toLocaleString();
/* keep per-day scratch data to today only */
for(const k of ["rolled","read"]){const t=S[k][day()];S[k]={};if(t)S[k][day()]=t}

/* ---------- Flame shapes ---------- */
const FP="M256 70C300 150 390 190 390 310C390 395 330 450 256 450C182 450 122 395 122 310C122 250 160 215 190 180C195 220 215 235 230 235C215 170 235 120 256 70Z";
const CP="M256 235C285 280 320 300 320 350C320 392 292 420 256 420C220 420 192 392 192 350C192 310 225 290 256 235Z";
const MINI="M12 1C14 6 20 9 20 17C20 23 16 27 12 27C8 27 4 23 4 17C4 13 6 11 8 9C8 12 10 13 11 13C10 9 11 5 12 1Z";
const SHIELD="M12 2l8 3v6c0 5-3.4 9-8 11-4.6-2-8-6-8-11V5z";
const glyph=(c="currentColor")=>`<svg viewBox="0 0 24 28" aria-hidden="true"><path d="${MINI}" fill="${c}"/></svg>`;
const shield=(on=true)=>`<svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><path d="${SHIELD}" fill="${on?"#8FC9FF":"none"}" stroke="${on?"#8FC9FF":"currentColor"}" stroke-width="2" stroke-linejoin="round" opacity="${on?1:.45}"/></svg>`;

/* ---------- Streaks, fuel, protection ---------- */
const FUEL={sun:3,lead:2,miss:4,forgive:2};          /* how much each practice grows the flame */
const fuel=id=>FUEL[id]||1;
const lit=(d,ids)=>ids.some(i=>done(i,d));
/* ---------- Schedules: how often each practice happens ----------
   f: daily | weekly | biweekly | monthly | anytime
   d: day of week (0 = Sunday) for weekly/biweekly, day of month for monthly
   a: a Monday in an "on" week, for every-other-week practices */
const DOW=["Sunday","Monday","Tuesday","Wednesday","Thursday","Friday","Saturday"];
const SCHED={sun:{f:"weekly",d:0},mid:{f:"weekly",d:3},lead:{f:"weekly",d:2},tithe:{f:"weekly",d:0},sabbath:{f:"weekly",d:0},
acct:{f:"anytime"},host:{f:"anytime"},forgive:{f:"anytime"},miss:{f:"anytime"}};
const FREQ=[["daily","Every day"],["weekly","Once a week"],["biweekly","Every other week"],["monthly","Once a month"],["anytime","Whenever it happens"]];
if(!S.sched)S.sched={};
const sch=id=>Object.assign({f:"daily"},SCHED[id],S.sched[id]);
const DT=d=>new Date(d+"T12:00");
const ds=t=>t.toLocaleDateString("en-CA");
const addD=(d,n)=>{const t=DT(d);t.setDate(t.getDate()+n);return ds(t)};
const monday=d=>addD(d,-((DT(d).getDay()+6)%7));
const wkIdx=(s,d)=>Math.round((DT(monday(d))-DT(s.a||"2026-01-05"))/6048e5);
function pkey(id,d){const s=sch(id);switch(s.f){case"weekly":return monday(d);case"biweekly":return"b"+Math.floor(wkIdx(s,d)/2);case"monthly":return d.slice(0,7);default:return d}}
const periodic=id=>["weekly","biweekly","monthly"].includes(sch(id).f);
function isDue(id,d){const s=sch(id),t=DT(d);switch(s.f){case"daily":return true;case"weekly":return t.getDay()==s.d;
case"biweekly":return t.getDay()==s.d&&((wkIdx(s,d)%2)+2)%2==0;
case"monthly":{const last=new Date(t.getFullYear(),t.getMonth()+1,0).getDate();return t.getDate()==Math.min(s.d||1,last)}
default:return false}}
/* lit earlier in the same week or month (so it isn't owed again) */
function doneEarlier(id,d){if(!periodic(id))return false;const k=pkey(id,d);let x=addD(d,-1);for(let i=0;i<31&&pkey(id,x)==k;i++,x=addD(x,-1))if(done(id,x))return true;return false}
/* the practices that count on a given day */
const expected=(d=day())=>S.on.filter(id=>isDue(id,d)&&!doneEarlier(id,d));
/* flame size: lit fuel / expected fuel. Off-schedule practices add bonus heat. */
const heat=(ids,d=day())=>{const t=expected(d).filter(i=>ids.includes(i)).reduce((a,i)=>a+fuel(i),0),n=ids.filter(i=>done(i,d)).reduce((a,i)=>a+fuel(i),0);return Math.min(1,t?n/t:n?1:0)};
const isSab=d=>S.on.includes("sabbath")&&sch("sabbath").f=="weekly"&&DT(d).getDay()==sch("sabbath").d;
const UNIT={weekly:"week",biweekly:"two weeks",monthly:"month"};
/* streak in weeks or months for scheduled practices; the current period never breaks it */
function pstreak(id){let d=day(),c=0;for(let i=0;i<120;i++){const k=pkey(id,d);let has=false,x=d;for(let j=0;j<31&&pkey(id,x)==k;j++,x=addD(x,-1))if(done(id,x))has=true;if(has)c++;else if(i)break;d=x}return c}
function dueText(id){for(let i=0;i<70;i++){const d=day(i);if(isDue(id,d)){if(!i)return"Due today";if(i==1)return"Due tomorrow";const t=DT(d);return i<7?`Due ${DOW[t.getDay()]}`:`Due ${t.toLocaleDateString(undefined,{weekday:"short",month:"short",day:"numeric"})}`}}return""}
function yearCount(id){const y=String(new Date().getFullYear());return Object.entries(S.log).filter(([d,a])=>d.startsWith(y)&&a.includes(id)).length}
function metaFor(id){const s=sch(id);
if(s.f=="daily"){const n=streak([id]);return n?`${n}-day streak`:"Ready to light"}
if(s.f=="anytime"){if(done(id))return"Lit today. Bonus heat!";const n=yearCount(id);return n?`Lit ${n} time${n>1?"s":""} this year`:"Whenever it happens"}
const n=pstreak(id),u=s.f=="monthly"?"month":s.f=="weekly"?"week":"time";
if(done(id))return n>1?`${n} ${u}s in a row`:"Lit today";
if(doneEarlier(id,day()))return`Lit this ${UNIT[s.f]}`+(n>1?`. ${n} ${u}s in a row`:"");
return dueText(id)+(n?`. ${n} ${u}${n>1?"s":""} in a row`:"")}
const safe=d=>S.frozen.includes(d)||isSab(d);   /* frozen or Sabbath days never break a streak */
function streakInfo(ids){if(!ids.length)return{c:0};let o=lit(day(),ids)?0:1,c=0,start=null,g=0;
while(g++<4000){const d=day(-o);if(lit(d,ids)){c++;start=d}else if(!safe(d))break;o++}return{c,start}}
const streak=ids=>streakInfo(ids).c;
const TIERS=[[100,"Beacon"],[30,"Bonfire"],[14,"Blaze"],[7,"Steady flame"],[3,"Kindling"],[1,"Spark"]];
function tier(st){const i=TIERS.findIndex(t=>st>=t[0]);return i<0?{n:0}:{n:6-i,name:TIERS[i][1],next:TIERS[i-1]}}

/* =========================================================
   Ember economy
   ========================================================= */
const sum=o=>Object.values(o||{}).reduce((a,b)=>a+b,0);
const balance=()=>Object.values(S.earn).reduce((a,e)=>a+sum(e),0)-S.spent;
const monthKey=(d=day())=>d.slice(0,7);
const monthEarned=(m=monthKey())=>Object.entries(S.earn).filter(([d])=>d.startsWith(m)).reduce((a,[,e])=>a+sum(e),0);
const JAR=2500,JAR_BONUS=250,FREEZE_COST=200,FREEZE_MAX=2;
const TMULT=[1,1,1.1,1.2,1.3,1.5,2];   /* streak level multipliers: none, Spark, Kindling, Steady flame, Blaze, Bonfire, Beacon */
const XTRA={ /* going further: embers each, and a daily cap */
ch:{t:"Read another Bible chapter",e:6,cap:10},pray:{t:"Pray 5 more minutes",e:8,cap:12},kind:{t:"Another act of kindness",e:8,cap:10},
memo:{t:"Practice a kept verse",e:6,cap:10},pod:{t:"Listen to a podcast or radio, or watch a movie or show",e:6,cap:5},devo:{t:"Read another devotional",e:6,cap:5}};
const xc=(k,d=day())=>((S.x[d]||{})[k]||0);
const xTotal=(d=day())=>sum(S.x[d]);
const cnt=(k,d=day())=>((S.c[d]||{})[k]||0);
const bump=k=>{const C=S.c[day()]||(S.c[day()]={});C[k]=(C[k]||0)+1;save()};
const boosted=()=>S.boost>Date.now();
function mult(){return Math.round((1+Math.min(1,xTotal()*.1))*TMULT[tier(streak(S.on)).n]*(boosted()?2:1)*100)/100}
function earn(key,base,useMult=true){const E=S.earn[day()]||(S.earn[day()]={});if(key in E)return 0;const a=Math.max(1,Math.round(base*(useMult?mult():1)));E[key]=a;save();return a}
function unearn(key){const E=S.earn[day()];if(E&&key in E){delete E[key];save()}}
/* embers that count toward the daily goal: everything except goal, quest, milestone and jar rewards */
const goalEmbers=()=>Object.entries(S.earn[day()]||{}).filter(([k])=>!/^(q:|goal|m:|jar|share|pg:)/.test(k)).reduce((a,[,v])=>a+v,0);

/* light or unlight a practice */
function toggle(id){const d=day(),a=S.log[d]||(S.log[d]=[]);const i=a.indexOf(id);
if(i<0){a.push(id);save();const g=earn("lit:"+id,10*fuel(id));return{g,b:surprise(id)}}
a.splice(i,1);unearn("lit:"+id);save();return null}
const mark=id=>done(id)?null:toggle(id);
function extra(k){const X=S.x[day()]||(S.x[day()]={});if((X[k]||0)>=XTRA[k].cap)return 0;X[k]=(X[k]||0)+1;save();return earn(`x:${k}:${X[k]}`,XTRA[k].e)}
/* do a practice: lights it first, then counts extras */
function doMore(id,k){if(id&&S.on.includes(id)&&!done(id))return toggle(id);const g=extra(k);return g?{g}:null}

/* surprise bonuses: rolled once per practice per day */
const GUSTS=["A gust of wind fanned your flame.","You found a glowing coal.","A stray spark caught.","Fresh kindling!","Someone threw another log on your fire."];
function surprise(id){const r=S.rolled[day()]||(S.rolled[day()]=[]);if(r.includes(id))return null;r.push(id);save();const x=Math.random();
if(x<.04){S.boost=Date.now()+15*6e4;save();return"Wildfire! Double embers for the next 15 minutes."}
if(x<.15){const n=15+Math.floor(Math.random()*26);earn("b:"+Date.now(),n,false);return`${GUSTS[Math.floor(Math.random()*GUSTS.length)]} +${n} embers`}
return null}

/* daily goals: three a day, picked once and kept */
const litN=()=>expected().filter(i=>done(i)).length;
const litAny=()=>S.on.filter(i=>done(i)).length;
const allLit=()=>{const e=expected();return e.length>0&&e.every(i=>done(i))};
const QUESTS=[
{id:"light2",t:"Light 2 practices",ok:()=>S.on.length>=2,n:2,v:litAny,r:20},
{id:"all",t:"Light everything due today",ok:()=>expected().length>=2,n:1,v:()=>+allLit(),r:40},
{id:"ch2",t:"Read 2 Bible chapters",ok:()=>S.on.includes("bible"),n:2,v:()=>+done("bible")+xc("ch"),r:25},
{id:"pray",t:"Pray 5 extra minutes",ok:()=>S.on.includes("pray"),n:1,v:()=>xc("pray")+cnt("prayed"),r:25},
{id:"kind",t:"Do an extra act of kindness",ok:()=>S.on.includes("kind"),n:1,v:()=>xc("kind"),r:20},
{id:"pod",t:"Enjoy a podcast, Christian radio, a movie or a show",ok:()=>true,n:1,v:()=>xc("pod"),r:20},
{id:"devo",t:"Read a devotional",ok:()=>S.on.includes("devo"),n:1,v:()=>+done("devo"),r:20},
{id:"more3",t:"Go further 3 times",ok:()=>true,n:3,v:()=>xTotal(),r:30}];
const hash=s=>{let h=2166136261;for(const c of s)h=Math.imul(h^c.charCodeAt(0),16777619);return h>>>0};
function todayQuests(){if(!S.q||S.q.d!==day()){const pool=QUESTS.filter(q=>q.ok()).sort((a,b)=>hash(day()+a.id)-hash(day()+b.id));S.q={d:day(),ids:pool.slice(0,3).map(q=>q.id)};save()}
return S.q.ids.map(id=>QUESTS.find(q=>q.id==id)).filter(Boolean)}
const claimed=k=>k in (S.earn[day()]||{});

/* streak milestones: [days, embers, gives a streak freeze] */
const MILES=[[3,30],[7,70,1],[14,140],[30,300,1],[50,500],[100,1000,1],[365,3650,1]];

/* check and pay out every reward that has been reached */
function rewards(){const out=[];
for(const q of todayQuests())if(q.v()>=q.n&&!claimed("q:"+q.id)){earn("q:"+q.id,q.r,false);out.push(`Goal complete: ${q.t}. +${q.r} embers`)}
if(goalEmbers()>=S.goal&&!claimed("goal")){earn("goal",20,false);out.push("Daily ember goal met! +20 embers")}
const {c:st,start}=streakInfo(S.on);if(st>S.best)S.best=st;
for(const [m,r,f] of MILES)if(st>=m&&!S.ms.includes(start+":"+m)){S.ms.push(start+":"+m);earn(`m:${m}:${start}`,r,false);let gift="";if(f&&S.fz<FREEZE_MAX){S.fz++;gift=" and a streak freeze"}out.push(`${m}-day streak! +${r} embers${gift}`)}
const mk=monthKey();if(monthEarned()>=JAR&&!S.jarFull.includes(mk)){S.jarFull.push(mk);earn("jar",JAR_BONUS,false);out.push(`Your jar is full! +${JAR_BONUS} embers`)}
save();out.forEach(m=>toast(m));chip();try{checkGoals();checkAch()}catch(e){}return out.length}

/* weekly free freeze, and freezes used automatically for missed days */
function weekKey(){const d=new Date();d.setDate(d.getDate()-((d.getDay()+6)%7));return d.toLocaleDateString("en-CA")}
function guard(){const notes=[];
if(S.shieldWk!==weekKey()){const first=!S.shieldWk;S.shieldWk=weekKey();if(S.fz<FREEZE_MAX){S.fz++;notes.push(first?"You start with a streak freeze. It protects your streak if you miss a day.":"Shield your flame: a free streak freeze arrived for this week.")}}
let o=1;const gap=[];while(o<60){const d=day(-o);if(lit(d,S.on)||safe(d))break;gap.push(d);o++}
if(gap.length&&o<60){const before=day(-o);const had=lit(before,S.on)||S.frozen.includes(before);
if(had&&S.fz>=gap.length){S.fz-=gap.length;S.frozen.push(...gap);notes.push(gap.length>1?`${gap.length} streak freezes kept your streak safe.`:"A streak freeze kept your streak safe yesterday.")}}
save();notes.forEach(m=>toast(m))}

/* ---------- Feedback: toast, floating numbers, embers ---------- */
const TQ=[];let tBusy=false,tT1=0,tT2=0;
/* now=true replaces whatever is showing, for instant feedback */
function toast(m,now,act){const it=act?{m,act}:m;if(now){TQ.length=0;clearTimeout(tT1);clearTimeout(tT2);TQ.push(it);nextToast();return}TQ.push(it);if(!tBusy)nextToast()}
function nextToast(){const t=$("#toast"),it=TQ.shift();if(!it){tBusy=false;t.classList.remove("on","act");return}tBusy=true;const m=typeof it=="string"?it:it.m;
t.innerHTML=`<span>${esc(m)}</span>`;t.classList.toggle("act",!!it.act);
if(it.act){const b=document.createElement("button");b.textContent=it.act.label;b.onclick=()=>{it.act.fn();clearTimeout(tT1);t.classList.remove("on","act");tT2=setTimeout(nextToast,200)};t.appendChild(b)}
t.classList.add("on");tT1=setTimeout(()=>{t.classList.remove("on","act");tT2=setTimeout(nextToast,200)},it.act?4500:TQ.length>1?1500:2600)}
function plus(el,n){if(!n||!el)return;const r=el.getBoundingClientRect(),e=document.createElement("span");e.className="plus";e.textContent="+"+n;e.style.left=r.left+r.width/2+"px";e.style.top=r.top+"px";document.body.appendChild(e);
if(RM.matches||!e.animate){setTimeout(()=>e.remove(),900);return}e.animate([{transform:"translate(-50%,0)",opacity:1},{transform:"translate(-50%,-46px)",opacity:0}],{duration:1100,easing:"cubic-bezier(.2,.7,.4,1)"}).onfinish=()=>e.remove()}
function burst(el,N=12,H=90){if(!el||RM.matches||!el.animate)return;const r=el.getBoundingClientRect(),x=r.left+r.width/2,y=r.top+r.height/2;
for(let i=0;i<N;i++){const e=document.createElement("i");e.className="emb";e.style.left=x+"px";e.style.top=y+"px";document.body.appendChild(e);
const dx=(Math.random()-.5)*(N>12?200:70),dy=-60-Math.random()*H,sc=.4+Math.random()*.9;
e.animate([{transform:`translate(0,0) scale(${sc})`,opacity:1},{transform:`translate(${dx}px,${dy}px) scale(0)`,opacity:0}],{duration:700+Math.random()*500,easing:"cubic-bezier(.2,.7,.4,1)"}).onfinish=()=>e.remove()}}
/* show the result of earning: embers, +number, surprise, rewards */
function fx(el,res,n=12){if(!res)return;burst(el,n);emojiBurst(el);plus(el,res.g);if(res.b)toast(res.b);rewards();chip()}
function chip(){const b=$("#bal");b.innerHTML=`${glyph()}<span>${fmt(balance())}</span>`;b.setAttribute("aria-label",`Ember jar: ${fmt(balance())} embers`);
if(!RM.matches&&b.animate)b.animate([{transform:"scale(1)"},{transform:"scale(1.12)"},{transform:"scale(1)"}],{duration:350})}
$("#bal").onclick=()=>go("jar");

/* =========================================================
   Today
   ========================================================= */
function flame(){return `<div class="fl"><svg viewBox="0 0 200 240" aria-hidden="true"><defs>
<radialGradient id="gl" cx="50%" cy="50%" r="50%"><stop offset="0" stop-color="#FF8A3D" stop-opacity=".6"/><stop offset=".55" stop-color="#F5B042" stop-opacity=".14"/><stop offset="1" stop-color="#F5B042" stop-opacity="0"/></radialGradient>
<linearGradient id="fo" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stop-color="#FF7A2E"/><stop offset=".55" stop-color="#F5B042"/><stop offset="1" stop-color="#FFD98A"/></linearGradient></defs>
<circle class="glow" cx="100" cy="150" r="110" fill="url(#gl)"/>
<ellipse cx="100" cy="228" rx="38" ry="5" fill="#000" opacity=".3"/>
<g class="body"><g transform="translate(-40.8 -22.5) scale(.55)"><path class="outer" d="${FP}" fill="url(#fo)"/><path class="core" d="${CP}" fill="#FFF3DC"/></g></g></svg></div>`}
const mini=f=>`<svg viewBox="0 0 24 28" aria-hidden="true"><path d="${MINI}" transform="translate(12 27) scale(${(.4+.6*f).toFixed(2)}) translate(-12 -27)" fill="${f?"#F5B042":"#4A3866"}" opacity="${f?(.5+.5*f).toFixed(2):1}"/></svg>`;
const row=(id,o)=>`<button class="hr" data-t="${id}" ${o?'data-o="1"':""} aria-pressed="false"><span class="ring">${glyph()}</span><span class="t"><b>${esc(name(id))}</b><span class="mut" data-s></span></span><span class="gain" data-g></span></button>`;
const rowW=(id,o)=>id=="tithe"?`<div class="hrw">${row(id,o)}<button class="btn ghost sm givebtn" data-give aria-label="Give to your home church">Give</button></div>`:row(id,o);
/* ---------- Giving: opens the church's own giving page; payment details never touch Ember ---------- */
function giveSetup(){const D=$("#dlg");D.innerHTML=`<h2 class="serif">Give to your home church</h2><p class="mut">Paste your church's online giving page. It opens in your browser, so payment details never touch Ember.</p>
<input id="givel" type="url" inputmode="url" placeholder="https://yourchurch.org/give" value="${esc(S.tithe||"")}" aria-label="Giving link"><p id="givem" class="mut" aria-live="polite"></p>
<div class="row"><button class="btn" id="gives">Save and give</button><button class="btn ghost" id="givec">Cancel</button></div>${S.tithe?`<p><button class="btn ghost sm" id="giver">Remove link</button></p>`:""}`;D.showModal();
$("#givec").onclick=()=>D.close();if($("#giver"))$("#giver").onclick=()=>{S.tithe="";save();D.close();toast("Giving link removed.")};
$("#gives").onclick=()=>{let u=$("#givel").value.trim();if(u&&!/^https?:\/\//i.test(u))u="https://"+u;
try{if(!u||!new URL(u).hostname.includes("."))throw 0}catch(e){$("#givem").textContent="Enter your church's giving page, like https://yourchurch.org/give";$("#givel").focus();return}
S.tithe=u;save();D.close();giveNow()}}
function giveNow(el){if(!S.tithe)return giveSetup();window.open(S.tithe,"_blank","noopener");
const tOn=S.on.includes("tithe"),already=done("tithe")||doneEarlier("tithe",day());const res=tOn&&!already?mark("tithe"):null;
toast(!tOn?"Giving page opened.":already?`Giving page opened. Tithing is already lit this ${UNIT[sch("tithe").f]||"day"}.`:"Giving page opened. Tithing is lit.",true,{label:"Change link",fn:giveSetup});
if(res){if(el)fx(el,res);if(tab=="today")refresh()}}
document.addEventListener("click",e=>{const b=e.target.closest("[data-give]");if(b){e.preventDefault();giveNow(b)}});
function today(){
const on=S.on,ex=expected(),rest=on.filter(i=>!ex.includes(i));
$("#main").innerHTML=`<section class="hero2"><p class="dt">${new Date().toLocaleDateString(undefined,{weekday:"long",month:"long",day:"numeric"})}</p>${whoHTML()}${flame()}<h2 class="big" id="hh"></h2><p class="hs" id="hs"></p><p class="tier" id="tier" hidden></p><div class="wk" id="wk" role="img"></div></section>
<div class="sheet">${!on.length?`<div class="empty"><p>Pick the practices that keep your fire going this season.</p><button class="btn" onclick="cust()">Choose practices</button></div>`
:ex.length?ex.map(id=>rowW(id)).join(""):`<div class="empty"><p>Nothing is due today. Anything you light below is bonus heat.</p></div>`}</div>
${votdHTML()}
${fruitHTML()}${pgoalsToday()}
${rest.length?`<div class="card list"><h3>Also on your list</h3><p class="mut" style="margin:0 2px 4px">Weekly, monthly and whenever-it-happens practices. Lighting one counts for its week or month and adds bonus heat today.</p>${rest.map(id=>rowW(id,1)).join("")}</div>`:""}
<div id="goals"></div><div id="further"></div>
<div class="card invite"><h3>Share Ember</h3><p class="mut" style="margin:4px 0 12px">Know someone who'd love this app? Send them the link by text, email, Snapchat or any app.</p>
<a class="lpv" href="${esc(appUrl())}" target="_blank" rel="noopener">${appShot()}<span class="lpt"><b>Ember: keep your faith fire lit</b><span>Light a flame for each daily practice, like Bible reading, prayer and church. Your flame grows, streaks build and embers fill your jar. Free, with nothing to download.</span><u>${esc(appUrl().replace(/^https?:\/\//,""))}</u></span></a>
<button class="btn wide" data-share-app>${SHARE_ICON}<span>Share Ember</span></button></div>`;
$$(".hr").forEach(b=>b.onclick=()=>{const id=b.dataset.t;
if(!done(id)&&doneEarlier(id,day())){toast(`${name(id)} is already lit this ${UNIT[sch(id).f]}. ${dueText(id).replace("Due","Next one is due")}.`);return}
const t0=tier(streak(S.on)).n,a0=allLit();const res=toggle(id);paint();chip();
if(!res){paintGoals();return}
fx(b.querySelector(".ring"),res,12*fuel(id));
if(!a0&&allLit())burst($(".fl svg"),34,170);else if(tier(streak(S.on)).n>t0)burst($(".fl svg"),22,130);
paint();paintGoals()});
bindFlame();paint(true);paintGoals();bindVotd();bindFruit();if($("#who"))$("#who").onclick=()=>go("jar","ach")}
/* tap the big flame: normal flicker, then slow, then still, then normal again */
const FLICK=["dancing","slow","still"],FLICK_MSG=["Your flame is dancing again.","Flame slowed down.","Flame is still. Tap again to let it dance."];
function bindFlame(){const f=$(".fl");if(!f)return;const set=()=>{f.dataset.flick=S.flick||0;f.setAttribute("aria-label",`Your flame, flickering: ${FLICK[S.flick||0]}. Tap to change.`)};
f.setAttribute("role","button");f.tabIndex=0;set();
const step=()=>{S.flick=((S.flick||0)+1)%3;save();set();toast(FLICK_MSG[S.flick],true)};
f.onclick=step;f.onkeydown=e=>{if(e.key=="Enter"||e.key==" "){e.preventDefault();step()}}}
function paint(first){
const on=S.on,ex=expected(),m=ex.length,n=litN(),p=heat(on),st=streak(on),fl=$(".fl");if(!fl)return;
if(first&&!RM.matches){fl.style.setProperty("--p",0);fl.toggleAttribute("data-zero",true);requestAnimationFrame(()=>requestAnimationFrame(()=>{fl.style.setProperty("--p",p);fl.toggleAttribute("data-zero",!p)}))}
else{fl.style.setProperty("--p",p);fl.toggleAttribute("data-zero",!p)}
const left=m-n,late=new Date().getHours()>=18,warm=[1,2,3,4,5,6,7].some(o=>lit(day(-o),on)),T=tier(st),any=litAny();
fl.style.setProperty("--t",T.n);
$("#hh").textContent=!on.length?"Nothing to light yet":!m?(any?"Bonus heat":"A quiet day"):n==m?"Burning bright":n?`${n} of ${m} lit`:"Light the first one";
$("#hs").textContent=!on.length?"Your fire starts with one practice"
:!m?(st?`${st}-day streak. `:"")+(any?"Everything you lit today is extra.":"Nothing is due today. Light anything to keep your streak.")
:n==m?(st>1?`${st}-day streak. Everything due today is lit.`:"Everything due today is lit")
:st&&!any?`${st}-day streak. `+(isSab(day())?"It's your Sabbath, so your streak is safe today.":late?"Light one before midnight to keep it.":"Light one to keep it going.")
:st?`${st}-day streak`+(late?`. The night's still young: ${left} left to light.`:"")
:warm?"The embers are still warm. Rekindle today."
:"Tap a practice below to light it";
const tv=$("#tier");tv.hidden=!T.n;if(T.n)tv.innerHTML=`<b>${T.name}</b>`+(T.next?`<span>${T.next[0]-st} more day${T.next[0]-st>1?"s":""} to ${T.next[1]}</span>`:`<span>As bright as it gets</span>`);
const W=[6,5,4,3,2,1,0].map(o=>{const d=new Date();d.setDate(d.getDate()-o);const k=day(-o),e=expected(k),c=e.filter(i=>done(i,k)).length;return{o,f:heat(on,k),c,m:e.length,full:e.length&&c==e.length,ice:S.frozen.includes(k),l:d.toLocaleDateString(undefined,{weekday:"narrow"}),w:d.toLocaleDateString(undefined,{weekday:"long"})}});
$("#wk").setAttribute("aria-label","Last 7 days: "+W.map(x=>`${x.w} ${x.ice?"protected by a streak freeze":x.c+" of "+x.m}`).join(", "));
$("#wk").innerHTML=W.map(x=>`<div class="${x.o?"":"now"} ${x.full?"full":""}">${x.ice&&!x.f?`<span class="icon-ice">${shield()}</span>`:mini(x.f)}<span>${x.l}</span></div>`).join("");
$$(".hr").forEach(b=>{const id=b.dataset.t,blocked=!done(id)&&doneEarlier(id,day());b.setAttribute("aria-pressed",done(id));b.classList.toggle("held",blocked);b.querySelector("[data-s]").textContent=metaFor(id);
const g=(S.earn[day()]||{})["lit:"+id];b.querySelector("[data-g]").innerHTML=g?`+${g}`:blocked?"":`<span class="mut">${Math.round(10*fuel(id)*mult())}</span>`})}

/* goals and going further (shared by Today and Jar) */
function goalsHTML(){const e=goalEmbers(),pct=Math.min(100,e/S.goal*100),qs=todayQuests();
return `<div class="card"><div class="gh"><h3>Today's goals</h3><span class="pill" title="Today's ember multiplier">${mult()}× embers${boosted()?" (Wildfire)":""}</span></div>
<div class="eg"><div class="row" style="justify-content:space-between"><span>Daily ember goal</span><b>${fmt(Math.min(e,S.goal))} / ${fmt(S.goal)}</b></div><div class="bar" role="progressbar" aria-label="Daily ember goal" aria-valuemin="0" aria-valuemax="${S.goal}" aria-valuenow="${Math.min(e,S.goal)}"><i style="width:${pct}%"></i></div></div>
${qs.map(q=>{const v=Math.min(q.v(),q.n),ok=claimed("q:"+q.id);return `<div class="qr ${ok?"ok":""}"><span class="qc" aria-hidden="true">${ok?glyph():""}</span><span class="t">${q.t}${q.n>1?` <span class="mut">${v}/${q.n}</span>`:""}</span><span class="rw">${ok?"Done":"+"+q.r}</span></div>`}).join("")}
<p class="mut" style="margin:10px 0 0">New goals every day at midnight.</p></div>`}
function furtherHTML(){const R=[];const on=i=>S.on.includes(i);
if(on("pray"))R.push(["pray","Pray 5 more minutes","Starts a 5-minute prayer timer"]);
if(on("kind"))R.push(["kind","Log another act of kindness","Every kindness counts"]);
if(on("bible"))R.push(["ch","Read another Bible chapter","Opens the Bible tab"]);
if(on("devo"))R.push(["devo","Read another devotional","Opens Devos"]);

R.push(["radio","Tune in to Christian radio","Opens the Radio tab"]);R.push(["pod","Listen to a podcast episode","Opens the Podcasts tab"]);R.push(["watch","Watch a Christian movie or show","Opens the Watch tab"]);
return `<div class="card list"><h3>Go further</h3><p class="mut" style="margin:0 2px 4px">Each extra earns embers and raises today's multiplier by 0.1×, up to 2×.</p>
${R.map(([k,t,s])=>`<button class="pl" data-x="${k}"><span class="t"><b>${t}</b><span class="mut">${s}</span></span><span class="pill">+${Math.round((XTRA[k]||XTRA.pod).e*mult())}</span></button>`).join("")}</div>`}
function paintGoals(){const g=$("#goals");if(g)g.innerHTML=goalsHTML();const f=$("#further");if(f){f.innerHTML=furtherHTML();bindFurther()}}
function bindFurther(){$$("[data-x]").forEach(b=>b.onclick=()=>{const k=b.dataset.x;
if(k=="pray")return prayTimer();
if(k=="kind"){const r=doMore("kind","kind");if(!r)return toast("That's the most kindness Ember can count today. Keep going anyway.");fx(b.querySelector(".pill"),r);refresh();return}
if(k=="ch")return go("bible","read");if(k=="devo")return go("devos");
if(k=="pod")return go("podcasts");if(k=="radio")return go("radio");if(k=="watch")return go("watch")})}
function refresh(){if(tab=="today"){paint();paintGoals()}else if(tab=="jar")jar();chip()}

/* prayer timer */
let ptI=null;
function prayTimer(){const D=$("#dlg");clearInterval(ptI);let end=0;
D.innerHTML=`<h2 class="serif">Five more minutes</h2><p class="mut">Set your phone down and pray. Ember will let you know when time's up.</p><p class="clock" id="clk" aria-live="off">5:00</p><div class="row"><button class="btn" id="pst">Start</button><button class="btn ghost" id="pcx">Close</button></div>`;
D.showModal();
$("#pcx").onclick=()=>{clearInterval(ptI);D.close()};
$("#pst").onclick=()=>{end=Date.now()+5*6e4;$("#pst").disabled=true;$("#pst").textContent="Praying…";
ptI=setInterval(()=>{const l=Math.max(0,end-Date.now()),sec=Math.ceil(l/1e3);$("#clk").textContent=`${Math.floor(sec/60)}:${String(sec%60).padStart(2,"0")}`;
if(!l){clearInterval(ptI);$("#clk").textContent="Amen";const b=$("#pst");b.disabled=false;b.textContent="Finish";b.onclick=()=>{bump("prayed");const r=doMore("pray","pray");D.close();if(r)fx($("#bal"),r);else{rewards();toast("Prayer time logged.")}refresh()}}},250)}}

/* =========================================================
   Jar: the reward hub
   ========================================================= */
function rng(a){return()=>{a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
function jarSVG(fill){const R=rng(7),dots=[];for(let r=0;r<10;r++)for(let c=0;c<6;c++)dots.push([46+c*13.6+(R()-.5)*7+(r%2?6:0),182-r*12.2+(R()-.5)*5,3.4+R()*2.6]);
const k=Math.round(Math.min(1,fill)*dots.length);
return `<svg class="jar" viewBox="0 0 170 210" role="img" aria-label="Jar ${Math.round(Math.min(1,fill)*100)} percent full"><defs><radialGradient id="eg"><stop offset="0" stop-color="#FFE3A3"/><stop offset=".5" stop-color="#F5B042"/><stop offset="1" stop-color="#FF7A2E"/></radialGradient>
<clipPath id="jc"><path d="M46 42h78v10c18 8 26 22 26 40v88c0 14-10 22-24 22H44c-14 0-24-8-24-22V92c0-18 8-32 26-40z"/></clipPath></defs>
<rect x="40" y="18" width="90" height="22" rx="6" fill="#4A3866"/><rect x="40" y="18" width="90" height="7" rx="3.5" fill="#5D4880"/>
<g clip-path="url(#jc)"><rect x="0" y="0" width="170" height="210" fill="#ffffff08"/>${dots.slice(0,k).map(([x,y,r],i)=>`<circle class="jd" style="--d:${i*12}ms" cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${r.toFixed(1)}" fill="url(#eg)"/>`).join("")}</g>
<path d="M46 42h78v10c18 8 26 22 26 40v88c0 14-10 22-24 22H44c-14 0-24-8-24-22V92c0-18 8-32 26-40z" fill="none" stroke="#FFF3DC" stroke-opacity=".5" stroke-width="3"/>
<path d="M34 100v70" stroke="#FFF3DC" stroke-opacity=".25" stroke-width="5" stroke-linecap="round"/></svg>`}
function yearHTML(){const y=new Date().getFullYear(),now=new Date(),M=[];let litDays=0;
for(let m=0;m<=now.getMonth();m++){const dim=new Date(y,m+1,0).getDate(),cells=[];
for(let d=1;d<=dim;d++){const dt=new Date(y,m,d);if(dt>now)break;const k=dt.toLocaleDateString("en-CA"),f=heat(S.on,k),ice=S.frozen.includes(k)&&!f;if(f)litDays++;
cells.push(`<i class="${f?"on":""} ${f==1?"full":""} ${ice?"ice":""}" style="--f:${f.toFixed(2)}" title="${dt.toLocaleDateString(undefined,{month:"short",day:"numeric"})}"></i>`)}
M.push(`<div class="ym"><span>${new Date(y,m,1).toLocaleDateString(undefined,{month:"short"})}</span>${cells.join("")}</div>`)}
return `<div class="card"><h3>Year of fire</h3><p class="mut">${litDays} day${litDays==1?"":"s"} lit in ${y}. Brighter dots mean more of your practices lit that day.</p><div class="yr" role="img" aria-label="${litDays} days lit this year">${M.join("")}</div></div>`}
function jar(section){
const bal=balance(),me=monthEarned(),st=streakInfo(S.on).c,T=tier(st),mn=new Date().toLocaleDateString(undefined,{month:"long"});
$("#main").innerHTML=`<section class="band jarband">${jarSVG(me/JAR)}<h2>${fmt(bal)}</h2><p class="jl">embers in your jar</p>
<div class="chips"><span class="pill dark">${mult()}× today</span><span class="pill dark">${shield()} ${S.fz} freeze${S.fz==1?"":"s"}</span></div>
<p>${me>=JAR?`Your ${mn} jar is full. You earned the ${JAR_BONUS}-ember bonus.`:`${mn}: ${fmt(me)} of ${fmt(JAR)}. Fill the jar this month for ${JAR_BONUS} bonus embers.`}</p></section>
<div class="card"><h3>Daily ember goal</h3><p class="mut">Every pace is faithful. A gentle pace is not a lesser one, so choose what fits your season. Reaching it each day earns 20 bonus embers.</p>
<div class="seg" role="radiogroup" aria-label="Daily ember goal">${[[50,"Ember"],[100,"Candle"],[150,"Lamp"],[250,"Lighthouse"]].map(([v,l])=>`<button role="radio" aria-checked="${S.goal==v}" data-goal="${v}"><b>${l}</b><span>${v}</span></button>`).join("")}</div></div>
${goalsHTML()}
<div class="card"><h3>Your streak</h3>
<div class="sk"><span class="skn">${st}</span><span><b>${st==1?"day":"days"}${T.n?`, ${T.name}`:""}</b><span class="mut">Best: ${S.best} day${S.best==1?"":"s"}. Streak level multiplier: ${TMULT[T.n]}×</span></span></div>
<div class="fz"><span class="fzi">${[0,1].map(i=>shield(i<S.fz)).join("")}</span><span class="t"><b>Streak freezes: ${S.fz} of ${FREEZE_MAX}</b><span class="mut">Used automatically when you miss a day.</span></span></div>
<div class="row" style="flex-wrap:wrap"><button class="btn" id="buy" ${S.fz>=FREEZE_MAX||bal<FREEZE_COST?"disabled":""}>Buy a freeze for ${FREEZE_COST} embers</button><button class="btn ghost" id="share">Share your flame</button></div>
<p class="mut" id="buym" aria-live="polite">${S.fz>=FREEZE_MAX?"You're holding the most freezes you can.":bal<FREEZE_COST?`${fmt(FREEZE_COST-bal)} more embers to buy one.`:""}</p>
<p class="mut" style="margin:0"><b>Shield your flame:</b> a free freeze arrives every Monday.${S.on.includes("sabbath")?` <b>Sabbath rest</b> is on, so ${DOW[sch("sabbath").d]}s never break your streak.`:""}</p></div>
${shopHTML()}
<div class="card list"><h3>Streak milestones</h3>${MILES.map(([m,r,f])=>{const got=S.best>=m;return `<div class="qr ${got?"ok":""}"><span class="qc" aria-hidden="true">${got?glyph():""}</span><span class="t">${m}-day streak <span class="mut">${f?"+ a free freeze":""}</span></span><span class="rw">${got?"Reached":"+"+fmt(r)}</span></div>`}).join("")}</div>
${achHTML()}
${yearHTML()}
<div class="card list"><details><summary>How embers work</summary><ul>
<li>Lighting a practice earns 10 embers times its fuel. Sunday service earns 30, Missions trip 40.</li>
<li>Going further (extra chapters, prayer time, kindness, verses, podcasts, devotionals) earns 6 to 8 embers each and raises today's multiplier by 0.1×, up to 2×.</li>
<li>Streak levels multiply everything: Kindling 1.1×, Steady flame 1.2×, Blaze 1.3×, Bonfire 1.5×, Beacon 2×.</li>
<li>Surprises: sometimes lighting a practice finds bonus embers, or starts a Wildfire with double embers for 15 minutes.</li>
<li>Daily goals, your ember goal, streak milestones and a full jar all pay bonus embers.</li>
<li>Unlighting a practice takes its embers back out.</li></ul></details></div>`;
$$("[data-goal]").forEach(b=>b.onclick=()=>{S.goal=+b.dataset.goal;save();rewards();jar()});
$("#buy").onclick=()=>{if(S.fz>=FREEZE_MAX||balance()<FREEZE_COST)return;S.spent+=FREEZE_COST;S.fz++;save();toast("Streak freeze ready. Your flame is shielded.");chip();jar()};
$("#share").onclick=shareFlame;bindShop();if(section){const e=document.getElementById(section);if(e)e.scrollIntoView({block:"start"})}}

/* Kindle a friend: a shareable image of your flame */
async function shareFlame(){const st=streak(S.on),T=tier(st),c=document.createElement("canvas");c.width=1080;c.height=1350;const x=c.getContext("2d");
try{await document.fonts.load('600 120px "Fraunces"')}catch(e){}
x.fillStyle="#1A0E2B";x.fillRect(0,0,1080,1350);
const g=x.createRadialGradient(540,600,20,540,600,520);g.addColorStop(0,"rgba(255,138,61,.55)");g.addColorStop(1,"rgba(255,138,61,0)");x.fillStyle=g;x.fillRect(0,0,1080,1350);
x.save();x.translate(540-256*1.25,170);x.scale(1.25,1.25);const fg=x.createLinearGradient(0,450,0,70);fg.addColorStop(0,"#FF7A2E");fg.addColorStop(.55,"#F5B042");fg.addColorStop(1,"#FFD98A");x.fillStyle=fg;x.fill(new Path2D(FP));x.fillStyle="#FFF3DC";x.fill(new Path2D(CP));x.restore();
x.textAlign="center";x.fillStyle="#FFF3DC";x.font='600 132px "Fraunces", Georgia, serif';x.fillText(st?`${st} day${st==1?"":"s"}`:"Just lit",540,920);
x.fillStyle="#FFD98A";x.font='600 56px "Fraunces", Georgia, serif';x.fillText(T.n?T.name:"A new spark",540,1010);
const invite=new URL("install.html",SITE);if(st){invite.searchParams.set("d",st);invite.searchParams.set("t",T.name)}
x.fillStyle="#B7A6CC";x.font="40px system-ui, sans-serif";x.fillText("Keeping my faith fire lit with Ember",540,1150);
x.fillStyle="#F5B042";x.font="600 34px system-ui, sans-serif";x.fillText("Tap the link to get Ember free",540,1230);
const msg=(st?`I've kept my faith fire lit for ${st} day${st==1?"":"s"} (${T.name}). Want to keep yours lit with me?`:"I'm starting to keep my faith fire lit. Want to join me?")+` Get Ember free: ${invite.href}`;
const blob=await new Promise(r=>c.toBlob(r,"image/png"));
try{const f=new File([blob],"ember-flame.png",{type:"image/png"});if(navigator.canShare&&navigator.canShare({files:[f]})){await navigator.share({files:[f],text:msg,url:invite.href,title:"Ember"});return}if(navigator.share){await navigator.share({text:msg,url:invite.href,title:"Ember"});return}}catch(e){if(e&&e.name=="AbortError")return}
const url=c.toDataURL("image/png"),D=$("#dlg");
D.innerHTML=`<h2 class="serif">Share your flame</h2><a href="${esc(invite.href)}" target="_blank" rel="noopener" title="Open the Ember install page"><img src="${url}" alt="Your Ember flame. Opens the Ember install page." style="width:100%;border-radius:14px;margin:10px 0"></a><p class="mut">${esc(msg)}</p><div class="row" style="flex-wrap:wrap"><button class="btn" id="cpy">Copy message</button><a class="btn ghost" href="${url}" download="ember-flame.png">Save image</a><button class="btn ghost" id="shx">Close</button></div><p class="mut" id="cpm" aria-live="polite"></p>`;
D.showModal();$("#shx").onclick=()=>D.close();$("#cpy").onclick=async()=>{try{await navigator.clipboard.writeText(msg);$("#cpm").textContent="Copied, link included. Paste it with the image."}catch(e){$("#cpm").textContent="Couldn't copy here. Press and hold the message to copy it."}}}

/* =========================================================
   Share Ember: send the app link any way you like
   ========================================================= */
const SHARE_ICON='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 15V3.5M7.5 8 12 3.5 16.5 8"/><path d="M5 12v6.5A2.5 2.5 0 0 0 7.5 21h9a2.5 2.5 0 0 0 2.5-2.5V12"/></svg>';
/* a small picture of the app, for the share card */
const appShot=()=>`<svg class="shotmini" viewBox="0 0 120 200" role="img" aria-label="The Ember app: a glowing flame above a list of daily practices"><defs><linearGradient id="sf" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stop-color="#FF7A2E"/><stop offset=".6" stop-color="#F5B042"/><stop offset="1" stop-color="#FFD98A"/></linearGradient><radialGradient id="sg"><stop offset="0" stop-color="#FF8A3D" stop-opacity=".55"/><stop offset="1" stop-color="#FF8A3D" stop-opacity="0"/></radialGradient></defs>
<rect x="1" y="1" width="118" height="198" rx="18" fill="#2B1745"/><rect x="6" y="6" width="108" height="188" rx="14" fill="#F5F2F9"/><path d="M6 20a14 14 0 0 1 14-14h80a14 14 0 0 1 14 14v84H6z" fill="#1A0E2B"/>
<circle cx="60" cy="58" r="34" fill="url(#sg)"/><path d="M60 26c5 9 15 14 15 29a15 15 0 0 1-30 0c0-8 5-12 8-16 .6 4 2.4 5.8 4.6 5.8-1.6-6.8 0-12.8 2.4-18.8z" fill="url(#sf)"/><path d="M60 50c3 4 7 7 7 12a7 7 0 0 1-14 0c0-4 3-7 7-12z" fill="#FFF3DC"/>
<text x="60" y="92" text-anchor="middle" font-family="Georgia,serif" font-size="11" font-weight="700" fill="#FFF3DC">3 of 4 lit</text>
${[0,1,2,3].map(i=>`<circle cx="22" cy="${120+i*19}" r="6.5" fill="${i<3?"#F5B042":"none"}" stroke="${i<3?"#F5B042":"#DDD3E8"}" stroke-width="1.6"/><rect x="34" y="${117+i*19}" width="${[52,40,46,58][i]}" height="6" rx="3" fill="#DDD3E8"/>`).join("")}</svg>`;
const appUrl=()=>new URL("install.html",SITE).href;
/* every way to send Ember: [name, kind, link or app address, icon path]
   kind "link" opens a share page or app with the message filled in;
   kind "copy" copies the message, then opens the phone's share menu or the app, for apps with no share link */
function shareWays(url,title,text,msg){const e=encodeURIComponent;return [
["Text message","link",`sms:?&body=${e(msg)}`,"M4 5h16v11H8l-4 4z"],
["Email","link",`mailto:?subject=${e(title)}&body=${e(msg)}`,"M3.5 6h17v12h-17zM3.5 6l8.5 7 8.5-7"],
["WhatsApp","link",`https://wa.me/?text=${e(msg)}`,"M12 3.5a8.5 8.5 0 0 0-7.3 12.8L3.5 20.5l4.3-1.1A8.5 8.5 0 1 0 12 3.5z"],
["Messenger","link",`fb-messenger://share/?link=${e(url)}`,"M12 3.5c-4.7 0-8.5 3.4-8.5 7.8 0 2.4 1.1 4.6 3 6v3.2l3-1.6c.8.2 1.6.3 2.5.3 4.7 0 8.5-3.4 8.5-7.9S16.7 3.5 12 3.5zM7.5 13.5l3-3 2.5 2 3.5-3"],
["Telegram","link",`https://t.me/share/url?url=${e(url)}&text=${e(text)}`,"M21 4 3 11l6.5 2.2L12 20l3-4.5 4.5 3.5zM9.5 13.2 21 4"],
["Signal","copy","sgnl://","M12 3.5a8.5 8.5 0 0 0-7.3 12.8L3.5 20.5l4.3-1.1A8.5 8.5 0 1 0 12 3.5zM8.5 12h.01M12 12h.01M15.5 12h.01"],
["WeChat","copy","weixin://","M9.5 4.5C5.4 4.5 2.5 7 2.5 10c0 1.7.9 3.2 2.4 4.2l-.5 2.3 2.7-1.3c.8.2 1.6.3 2.4.3M15 9.5c3.3 0 6 2.1 6 4.7 0 1.4-.7 2.6-1.9 3.5l.4 1.9-2.2-1.1c-.7.2-1.5.3-2.3.3-3.3 0-6-2.1-6-4.6s2.7-4.7 6-4.7z"],
["LINE","link",`https://lineit.line.me/share/ui?url=${e(url)}`,"M4 5h16v10H11l-4 4v-4H4zM8 9v3M11 9v3M14 9v3h2"],
["Viber","link",`viber://forward?text=${e(msg)}`,"M7 3.5l3 3.5-2 2c1 2.3 3.2 4.5 5.5 5.5l2-2 3.5 3-2 3C10.5 18.5 5.5 13.5 4 6.5z"],
["KakaoTalk","copy","kakaotalk://","M12 5c-4.7 0-8.5 2.9-8.5 6.5 0 2.3 1.5 4.3 3.9 5.4L6.5 20l3.6-2.4c.6.1 1.3.1 1.9.1 4.7 0 8.5-2.9 8.5-6.5S16.7 5 12 5z"],
["Snapchat","link",`https://www.snapchat.com/share?link=${e(url)}`,"M12 3.5c3 0 5 2.3 5 5v2.5l2 1-2 1.5c-.5 2-2 3-5 3s-4.5-1-5-3L5 12l2-1V8.5c0-2.7 2-5 5-5z"],
["Instagram","copy","instagram://","M8 4h8a4 4 0 0 1 4 4v8a4 4 0 0 1-4 4H8a4 4 0 0 1-4-4V8a4 4 0 0 1 4-4zM12 9a3 3 0 1 0 0 6 3 3 0 0 0 0-6zM16.5 7.5h.01"],
["Facebook","link",`https://www.facebook.com/sharer/sharer.php?u=${e(url)}`,"M14 8h3V4.5h-3a4 4 0 0 0-4 4V11H7.5v3.5H10V21h3.5v-6.5H16l.5-3.5h-3V9a1 1 0 0 1 1-1z"],
["Threads","link",`https://www.threads.net/share?url=${e(url)}`,"M16 12a4 4 0 1 1-4-4 4 4 0 0 1 4 4v1.5a2 2 0 0 0 4 0V12a8 8 0 1 0-3 6.2"],
["X","link",`https://twitter.com/intent/tweet?text=${e(text)}&url=${e(url)}`,"M5 4l14 16M19 4 5 20"],
["LinkedIn","link",`https://www.linkedin.com/sharing/share-offsite/?url=${e(url)}`,"M4 4h16v16H4zM8 10.5V16M8 7.5h.01M12 16v-3.5a2 2 0 0 1 4 0V16M12 10.5V16"]]}
const SHARE_EMBERS=100,sharedToday=()=>"share" in (S.earn[day()]||{});
function shareReward(){const a=earn("share",SHARE_EMBERS,false);const m=$("#shm");
if(a){chip();rewards();toast(`+${a} embers for sharing Ember. Thank you for spreading the fire.`);if(m)m.textContent=`+${a} embers added to your jar.`;const n=$("#shr");if(n)n.textContent="You've earned today's sharing embers. Thank you!";if(tab=="jar")go("jar")}}
function shareApp(){const url=appUrl(),
title="Ember: keep your faith fire lit",
text="I've been using Ember to keep my faith fire lit: Bible reading, prayer, devotionals and more. It's free. Get it here:",
msg=`${text} ${url}`,ways=shareWays(url,title,text,msg);
const D=$("#dlg");
D.innerHTML=`<h2 class="serif">Share Ember</h2><p class="mut">Send a friend the link. It opens a page that shows them how to put Ember on their phone.</p>
<p class="shr" id="shr">${sharedToday()?"You've earned today's sharing embers. Thank you!":`Share Ember to earn ${SHARE_EMBERS} embers, once a day.`}</p>
${navigator.share?`<button class="btn wide" id="shn">${SHARE_ICON}<span>Light someone's fire</span></button>`:""}
<div class="ways">${ways.map(([n,k,h,d])=>`<a class="way" href="${esc(h)}" data-kind="${k}" data-app="${n}" ${h.startsWith("http")?'target="_blank" rel="noopener"':""}><svg viewBox="0 0 24 24" aria-hidden="true"><path d="${d}"/></svg><span>${n}</span></a>`).join("")}</div>
<div class="linkrow"><input id="shl" value="${esc(url)}" readonly aria-label="Ember link"><button class="btn ghost" id="shc">Copy link</button></div>
<p class="mut" id="shm" aria-live="polite" style="min-height:1.4em;margin:6px 0 0"></p><p><button class="btn ghost" id="shx">Close</button></p>`;
D.showModal();
if(navigator.share)$("#shn").onclick=async()=>{try{await navigator.share({title,text,url});shareReward()}catch(err){}};
const copy=async()=>{try{await navigator.clipboard.writeText(msg);return true}catch(err){return false}};
$("#shc").onclick=async()=>{if(await copy()){$("#shm").textContent="Copied the message and link. Paste it anywhere.";shareReward()}else{$("#shl").select();$("#shm").textContent="Press and hold the link to copy it."}};
$$('[data-kind="link"]').forEach(a=>a.addEventListener("click",()=>setTimeout(shareReward,50)));
$("#shx").onclick=()=>D.close();
/* apps with no share link: copy the message, then let the phone's share menu or the app take over */
$$('[data-kind="copy"]').forEach(a=>a.onclick=async ev=>{ev.preventDefault();const n=a.dataset.app,ok=await copy();
if(navigator.share&&n!="WeChat"){$("#shm").textContent=`Message copied. Choose ${n} in the menu, or paste it there.`;try{await navigator.share({title,text,url});shareReward()}catch(err){}return}
$("#shm").textContent=ok?`Message copied. In ${n}, open a chat and paste it.`:`Copy the link below, then paste it into ${n}.`;
if(ok)shareReward();setTimeout(()=>{location.href=a.getAttribute("href")},ok?700:0)})}
/* ---------- Anonymous counts (GoatCounter): totals only, never what anyone practices ---------- */
const gc=name=>{try{const f=()=>{if(window.goatcounter&&window.goatcounter.count)window.goatcounter.count({path:name,title:name,event:true})};
if(window.goatcounter&&window.goatcounter.count)f();else addEventListener("load",()=>setTimeout(f,800),{once:true})}catch(e){}};
addEventListener("appinstalled",()=>gc("installed"));
try{if((matchMedia("(display-mode: standalone)").matches||navigator.standalone)&&!localStorage.getItem("ember-gc-home")){localStorage.setItem("ember-gc-home","1");gc("first-open-from-home-screen")}}catch(e){}
document.addEventListener("click",e=>{if(e.target.closest("[data-share-app]")){gc("share-ember");shareApp()}});

/* =========================================================
   Customize
   ========================================================= */
/* ---------- Customize: you, your practices, and the order they show on Today ---------- */
const PCAT=[["Word and prayer",["bible","study","pray","devo","memo","journal","worship","fast"]],["Church",["sun","mid","lead","acct"]],["Serving and giving",["tithe","vol","kind","host","miss"]],["Sharing your faith",["testi","wn","wf","ws"]],["Heart and rest",["sabbath","forgive"]]];
function cust(){const thisOn=id=>{const s=sch(id);return s.f!="biweekly"||((wkIdx(s,day())%2)+2)%2==0};
const known=PCAT.flatMap(c=>c[1]),cats=[...PCAT,["More",HABITS.map(h=>h[0]).filter(i=>!known.includes(i))]].filter(c=>c[1].length);
const pRow=id=>{const n=name(id),s=sch(id),c=S.on.includes(id);
return `<div class="cu" data-cu="${esc(n.toLowerCase())}"><label class="tog"><input type="checkbox" value="${id}" ${c?"checked":""}>${n}${FUEL[id]?` <span class="mut">${FUEL[id]}× fuel</span>`:""}</label>
<div class="sch" data-for="${id}" ${c?"":"hidden"}><select data-f aria-label="How often: ${esc(n)}">${FREQ.map(([v,l])=>`<option value="${v}" ${s.f==v?"selected":""}>${l}</option>`).join("")}</select>
<select data-d aria-label="Which day: ${esc(n)}">${DOW.map((l,i)=>`<option value="${i}" ${(s.d??0)==i?"selected":""}>${l}s</option>`).join("")}</select>
<label class="dm">Day <input data-m type="number" min="1" max="28" value="${s.f=="monthly"?s.d||1:1}" aria-label="Day of the month: ${esc(n)}"></label>
<select data-a aria-label="Which weeks: ${esc(n)}"><option value="this" ${thisOn(id)?"selected":""}>Starting this week</option><option value="next" ${thisOn(id)?"":"selected"}>Starting next week</option></select></div></div>`};
const own=S.owned.filter(x=>EM[x]);
$("#dlg").innerHTML=`<h2 class="serif">Make Ember yours</h2>
<div class="cseg" role="tablist" aria-label="Customize sections">${[["you","You"],["prac","Practices"],["order","Order"]].map(([k,l],i)=>`<button role="tab" data-cs="${k}" aria-selected="${i==0}">${l}</button>`).join("")}</div>
<div data-cp="you"><label class="fl2">Your name <span class="mut">(shown only on your phone)</span><input id="cn" value="${esc(S.name||"")}" maxlength="30" placeholder="First name" autocomplete="given-name"></label>
<h3 class="sub">Your badge</h3>${own.length?`<div class="egrid">${[["","✖️","No badge"],...own.map(x=>[x,EM[x][1],EM[x][2]])].map(([id,e,n])=>`<button class="emo ${(S.badge||"")==id?"bdg":""}" data-cb="${id}" aria-pressed="${(S.badge||"")==id}" aria-label="${esc(n)}"><span class="ec">${e}</span></button>`).join("")}</div>`:`<p class="mut">Buy Bible emojis in the Jar, then wear one here.</p><button class="btn ghost sm" id="cshop">See the emoji collection</button>`}
<label class="tog" style="margin-top:12px"><input type="checkbox" id="cburst" ${S.burst?"checked":""}>Celebrate with my emojis when I light a practice</label>
<h3 class="sub">Daily ember goal</h3><div class="seg" role="radiogroup" aria-label="Daily ember goal">${[[50,"Ember"],[100,"Candle"],[150,"Lamp"],[250,"Lighthouse"]].map(([v,l])=>`<button role="radio" aria-checked="${S.goal==v}" data-cg="${v}"><b>${l}</b><span>${v}</span></button>`).join("")}</div></div>
<div data-cp="prac" hidden><p class="mut">Switch on what fits this season and set how often each happens. Weekly and monthly practices count on their day. Whenever-it-happens practices are always a bonus.</p>
<input id="cq" type="search" placeholder="Find a practice" aria-label="Find a practice" autocomplete="off">
${cats.map(([g,ids])=>`<div class="cgrp"><h3 class="sub">${g}</h3>${ids.map(pRow).join("")}</div>`).join("")}</div>
<div data-cp="order" hidden><p class="mut">Choose the order your practices appear on Today.</p><div id="cord"></div></div>
<div class="row" style="margin-top:16px"><button class="btn" id="ok">Save</button><button class="btn ghost" id="cx">Cancel</button></div>
<p class="mut" style="font-size:13px">Privacy: everything you do in Ember stays on this phone. Ember counts anonymous visits, like how many people open each tab, with no names or personal details.</p>`;
$("#dlg").showModal();let order=[...S.on],bdg=S.badge||"",goal=S.goal;
const vis=box=>{const f=box.querySelector("[data-f]").value;box.querySelector("[data-d]").hidden=!["weekly","biweekly"].includes(f);box.querySelector(".dm").hidden=f!="monthly";box.querySelector("[data-a]").hidden=f!="biweekly"};
$$("#dlg .sch").forEach(box=>{vis(box);box.querySelector("[data-f]").onchange=()=>vis(box)});
const paintOrd=()=>{$("#cord").innerHTML=order.length?order.map((id,i)=>`<div class="ord"><span>${esc(name(id))}</span><button class="nb" data-up="${i}" aria-label="Move ${esc(name(id))} up" ${i==0?"disabled":""}>↑</button><button class="nb" data-dn="${i}" aria-label="Move ${esc(name(id))} down" ${i==order.length-1?"disabled":""}>↓</button></div>`).join(""):`<p class="mut">Switch on some practices first.</p>`;
$$("[data-up]").forEach(b=>b.onclick=()=>{const i=+b.dataset.up;[order[i-1],order[i]]=[order[i],order[i-1]];paintOrd();$(`[data-up="${i-1}"]`)?.focus()});
$$("[data-dn]").forEach(b=>b.onclick=()=>{const i=+b.dataset.dn;[order[i+1],order[i]]=[order[i],order[i+1]];paintOrd();$(`[data-dn="${i+1}"]`)?.focus()})};
$$("#dlg .tog input[value]").forEach(i=>i.onchange=()=>{$(`#dlg .sch[data-for="${i.value}"]`).hidden=!i.checked;if(i.checked&&!order.includes(i.value))order.push(i.value);if(!i.checked)order=order.filter(x=>x!=i.value);paintOrd()});
paintOrd();
$$("[data-cs]").forEach(b=>b.onclick=()=>{$$("[data-cs]").forEach(x=>x.setAttribute("aria-selected",x==b));$$("[data-cp]").forEach(p=>p.hidden=p.dataset.cp!=b.dataset.cs)});
$("#cq").oninput=e=>{const q=e.target.value.trim().toLowerCase();$$("#dlg .cu").forEach(c=>c.hidden=q&&!c.dataset.cu.includes(q));$$("#dlg .cgrp").forEach(g=>g.hidden=![...g.querySelectorAll(".cu")].some(c=>!c.hidden))};
$$("[data-cb]").forEach(b=>b.onclick=()=>{bdg=b.dataset.cb;$$("[data-cb]").forEach(x=>{x.classList.toggle("bdg",x==b);x.setAttribute("aria-pressed",x==b)})});
$$("[data-cg]").forEach(b=>b.onclick=()=>{goal=+b.dataset.cg;$$("[data-cg]").forEach(x=>x.setAttribute("aria-checked",x==b))});
if($("#cshop"))$("#cshop").onclick=()=>{$("#dlg").close();go("jar");setTimeout(()=>{const e=$("#shop");if(e)e.scrollIntoView({block:"start"})},50)};
$("#cx").onclick=()=>$("#dlg").close();
$("#ok").onclick=()=>{const on=$$("#dlg .tog input[value]:checked").map(i=>i.value);S.on=[...order.filter(x=>on.includes(x)),...on.filter(x=>!order.includes(x))];
for(const box of $$("#dlg .sch")){const id=box.dataset.for;if(!S.on.includes(id))continue;const f=box.querySelector("[data-f]").value,o={f};
if(f=="weekly"||f=="biweekly")o.d=+box.querySelector("[data-d]").value;
if(f=="monthly")o.d=Math.min(28,Math.max(1,+box.querySelector("[data-m]").value||1));
if(f=="biweekly"){const m=monday(day());o.a=box.querySelector("[data-a]").value=="this"?m:addD(m,7)}
S.sched[id]=o}
if(sch("sabbath").f=="weekly")S.sabDay=sch("sabbath").d;
S.name=$("#cn").value.trim();S.badge=bdg;S.burst=$("#cburst").checked;S.goal=goal;
S.q=null;save();$("#dlg").close();rewards();go(tab)}}
$("#cust").onclick=cust;

/* =========================================================
   Bible
   ========================================================= */
const BOOKS="Genesis,Exodus,Leviticus,Numbers,Deuteronomy,Joshua,Judges,Ruth,1 Samuel,2 Samuel,1 Kings,2 Kings,1 Chronicles,2 Chronicles,Ezra,Nehemiah,Esther,Job,Psalms,Proverbs,Ecclesiastes,Song of Solomon,Isaiah,Jeremiah,Lamentations,Ezekiel,Daniel,Hosea,Joel,Amos,Obadiah,Jonah,Micah,Nahum,Habakkuk,Zephaniah,Haggai,Zechariah,Malachi,Matthew,Mark,Luke,John,Acts,Romans,1 Corinthians,2 Corinthians,Galatians,Ephesians,Philippians,Colossians,1 Thessalonians,2 Thessalonians,1 Timothy,2 Timothy,Titus,Philemon,Hebrews,James,1 Peter,2 Peter,1 John,2 John,3 John,Jude,Revelation".split(",");
/* free versions Ember can show (public domain, via bible-api.com): [code, name, language] */
const TRS=[["web","World English Bible","English"],["kjv","King James Version","English"],["asv","American Standard Version (1901)","English"],["bsb","Berean Standard Bible","English"],["bbe","Bible in Basic English","English"],["darby","Darby Bible","English"],["dra","Douay-Rheims 1899 American Edition","English"],["webbe","World English Bible, British Edition","English"],["oeb-us","Open English Bible, US Edition","English"],["oeb-cw","Open English Bible, Commonwealth Edition","English"],
["rv1909","Reina Valera 1909","Spanish"],["bes","La Biblia en Español Sencillo","Spanish"],["pddpt","Palabra de Dios para ti","Spanish"],["vbl","Versión Biblia Libre","Spanish"],
["cherokee","Cherokee New Testament","Other languages"],["cuv-simp","Chinese Union Version (Simplified)","Other languages"],["cuv","Chinese Union Version (Traditional)","Other languages"],["bkr","Bible kralická (Czech)","Other languages"],["danish","Danish Bible","Other languages"],["statenvertaling","Statenvertaling (Dutch)","Other languages"],["biblia","Finnish Bible","Other languages"],["luther1912","Luther Bible 1912 (German)","Other languages"],["leningrad","Hebrew Leningrad Codex","Other languages"],["karoli","Károli Bible (Hungarian)","Other languages"],["riveduta","Riveduta 1924 (Italian)","Other languages"],["bungo","Japanese Bungo (Classical)","Other languages"],["kougo","Japanese Kougo (Colloquial)","Other languages"],["korean","Korean Revised Version","Other languages"],["clementine","Clementine Latin Vulgate","Other languages"],["norwegian","Norwegian Bible","Other languages"],["gdanska","Gdańska Bible (Polish)","Other languages"],["rccv","Romanian Corrected Cornilescu","Other languages"],["synodal","Russian Synodal Translation","Other languages"],["swahili","Swahili Bible","Other languages"],["swedish","Swedish Bible","Other languages"],["tagalog","Ang Dating Biblia (Tagalog)","Other languages"],["cadman","Cadman Bible 1934 (Vietnamese)","Other languages"]];
const TR=Object.fromEntries(TRS.map(t=>[t[0],t[1]]));
/* copyrighted versions open on Bible Gateway: [code, name] */
const BGV=[["NKJV","New King James Version"],["NIV","New International Version"],["AMP","Amplified Bible"],["AMPC","Amplified Bible, Classic Edition"],["ESV","English Standard Version"],["NLT","New Living Translation"],["CSB","Christian Standard Bible"],["NASB","New American Standard Bible"],["NASB1995","New American Standard Bible 1995"],["LSB","Legacy Standard Bible"],["MSG","The Message"],["TPT","The Passion Translation"],["NRSVUE","New Revised Standard Version, Updated Edition"],["RSV","Revised Standard Version"],["NET","New English Translation"],["CEB","Common English Bible"],["CEV","Contemporary English Version"],["GNT","Good News Translation"],["NCV","New Century Version"],["NIRV","New International Reader's Version"],["ERV","Easy-to-Read Version"],["ICB","International Children's Bible"],["TLB","The Living Bible"],["NLV","New Life Version"],["MEV","Modern English Version"],["KJ21","21st Century King James Version"],["AKJV","Authorized (King James) Version"],["EXB","Expanded Bible"],["VOICE","The Voice"],["PHILLIPS","J.B. Phillips New Testament"],["CJB","Complete Jewish Bible"],["TLV","Tree of Life Version"],["NOG","Names of God Bible"],["LEB","Lexham English Bible"],["ISV","International Standard Version"],["NCB","New Catholic Bible"],["NABRE","New American Bible, Revised Edition"],["RSVCE","Revised Standard Version Catholic Edition"],["NRSVCE","New Revised Standard Version Catholic Edition"],["RVR1960","Reina-Valera 1960 (Spanish)"],["NVI","Nueva Versión Internacional (Spanish)"],["NTV","Nueva Traducción Viviente (Spanish)"],["LBLA","La Biblia de las Américas (Spanish)"]];
const bgUrl=code=>`https://www.biblegateway.com/passage/?search=${encodeURIComponent(S.book+" "+S.ch)}&version=${code}`;
const CHL=`<svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><path d="M15 5l-7 7 7 7" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg>`,CHR=CHL.replace("M15 5l-7 7 7 7","M9 5l7 7-7 7");
const EXT=`<svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><path d="M14 5h5v5M19 5l-8 8M17 14v4a1 1 0 0 1-1 1H6a1 1 0 0 1-1-1V8a1 1 0 0 1 1-1h4" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
/* reading button: light it, then add more readings, then counted */
const XK={bible:"ch",devo:"devo"};
const counted=ref=>(S.read[day()]||[]).includes(ref);
function lbState(id,ref){if(!done(id))return["Light today's reading",false];if(!counted(ref))return[id=="bible"?"Add this chapter to your jar":"Add this reading to your jar",true];return["Counted today",true]}
const lb=(id,ref)=>{const [t]=lbState(id,ref);return `<span class="ring">${glyph()}</span>${t}`};
const isKept=r=>S.verses.some(v=>v.r==r);
async function fetchPassage(ref,tr,el,markId,head=true){
el.innerHTML=`<p class="mut">Turning pages to ${esc(ref)}…</p>`;let r;
try{r=await fetch(`https://bible-api.com/${encodeURIComponent(ref)}?translation=${tr}`)}catch(e){el.innerHTML=`<p class="err">Couldn't load ${esc(ref)}. Check your connection, then try again.</p>`;return null}
if(!r.ok){el.innerHTML=`<p class="err">Couldn't find ${esc(ref)}. Try another chapter.</p>`;return "nf"}
try{const j=await r.json(),R=j.reference;
const vr=v=>`${v.book_name} ${v.chapter}:${v.verse}`;
el.innerHTML=`${head?`<h3>${esc(R)}</h3><p class="mut tn">${esc(j.translation_name||TR[tr])}</p>`:""}<div class="verses">${j.verses.map((v,i)=>`<p><sup>${v.verse}</sup>${esc(v.text.trim())}</p>`).join("")}</div>${markId?`<button class="lightbtn" id="mk" aria-pressed="${done(markId)}">${lb(markId,R)}</button>`:""}`;
if(markId)$("#mk").onclick=e=>{const b=e.currentTarget;let res=null;const rd=S.read[day()]||(S.read[day()]=[]);
if(!done(markId)){res=toggle(markId);rd.push(R)}else if(!counted(R)){const g=extra(XK[markId]);rd.push(R);res=g?{g}:null;if(!g)toast("You've hit today's limit for extra readings. Keep reading anyway.")}
save();b.setAttribute("aria-pressed","true");b.innerHTML=lb(markId,R);if(res)fx(b.querySelector(".ring"),res)};return j}
catch(e){el.innerHTML=`<p class="err">Couldn't read ${esc(ref)}. Try again.</p>`;return null}}
function trOptions(){const favs=TRS.filter(t=>isFav("tr:"+t[0])),o=t=>`<option value="${t[0]}" ${t[0]==S.tr?"selected":""}>${esc(t[1])}</option>`;
return (favs.length?`<optgroup label="Your favorites">${favs.map(o).join("")}</optgroup>`:"")+["English","Spanish","Other languages"].map(g=>`<optgroup label="${g}">${TRS.filter(t=>t[2]==g).map(o).join("")}</optgroup>`).join("")}
function bgChips(){const f=BGV.filter(v=>isFav("bg:"+v[0]));return f.length?f.map(([c,n])=>`<a class="chip" href="${bgUrl(c)}" target="_blank" rel="noopener" data-earn="ch" title="${esc(n)}">${c}</a>`).join(""):`<p class="mut" style="margin:0">Tap the ember beside any version below to pin it here.</p>`}
function otherVersions(){return `<h3>Other versions</h3><p class="mut" style="margin:0 2px 8px">NKJV, NIV, Amplified and other modern versions are copyrighted, so they open this chapter on Bible Gateway. Reading there still lights your Bible reading.</p>
<div class="chips2" data-strip="bgchips">${bgChips()}</div>
<details><summary>All ${BGV.length} versions</summary><div data-list="bg">${listHTML("bg")}</div></details>`}
/* free commentaries on Bible Hub: [code, name, description, New Testament only] */
const COMM=[["mhcw","Matthew Henry (complete)","Warm, practical, the best-loved classic"],["mhc","Matthew Henry (concise)","The short version of Henry"],["barnes","Barnes' Notes","Clear verse-by-verse notes"],["clarke","Adam Clarke","Wesleyan, rich in background"],["gill","John Gill","Detailed Baptist exposition"],["jfb","Jamieson-Fausset-Brown","Concise and careful"],["poole","Matthew Poole","Puritan verse-by-verse notes"],["calvin","John Calvin","The Reformer's own commentaries"],["ellicott","Ellicott's Commentary","For English readers"],["pulpit","Pulpit Commentary","Exposition plus sermon outlines"],["benson","Benson Commentary","Methodist, devotional"],["wes","Wesley's Notes","John Wesley's brief notes"],["cambridge","Cambridge Bible","Scholarly, for schools and colleges"],["expositors","Expositor's Bible","Preached exposition"],["maclaren","MacLaren's Expositions","Sermons by Alexander MacLaren"],["meyer","Meyer's NT Commentary","German scholarly classic"],["gsb","Geneva Study Bible","Notes from the 1599 Geneva Bible"],["bengel","Bengel's Gnomon","Short, pointed insights",1],["vws","Vincent's Word Studies","Greek word meanings",1],["egt","Expositor's Greek Testament","For readers of Greek",1]];
const BOOKSLUG={"Song of Solomon":"songs"};
const bhSlug=b=>BOOKSLUG[b]||b.toLowerCase().replace(/ /g,"_");
const ewSlug=b=>b=="Psalms"?"psalm":b.toLowerCase().replace(/ /g,"-");
const isNT=()=>BOOKS.indexOf(S.book)>=39;
function commChips(){const f=LISTS.cm().filter(isFav);return f.length?f.map(k=>{const it=ITEMS[k],L=typeof it.links=="function"?it.links():it.links;return `<a class="chip" href="${L[0][1]}" target="_blank" rel="noopener" data-earn="study">${esc(it.n)}</a>`}).join(""):`<p class="mut" style="margin:0">Tap the ember beside any commentary below to pin it here.</p>`}
function commentaries(){return `<h3>Commentaries on ${esc(S.book)} ${S.ch}</h3><p class="mut" style="margin:0 2px 8px">Free commentaries open this chapter on Bible Hub or Enduring Word. Reading one lights Bible study for today.</p>
<div class="chips2" data-strip="cmchips">${commChips()}</div>
<details><summary>All ${LISTS.cm().length} commentaries</summary><div data-list="cm">${listHTML("cm")}</div></details>${addForm("cm","commentary")}`}
const BSEG=[["read","Read"],["study","Study"],["pastor","Pastor's Corner"]];
function bible(seg){if(seg&&BSEG.some(x=>x[0]==seg))S.bseg=seg;const g=BSEG.some(x=>x[0]==S.bseg)?S.bseg:"read";
const segs=`<div class="seg" role="tablist" aria-label="Bible tab sections">${BSEG.map(([k,l])=>`<button role="tab" data-seg="${k}" aria-selected="${k==g}">${l}</button>`).join("")}</div>`;
const nav=`<div class="bt"><button class="nb" id="pv" aria-label="Previous chapter">${CHL}</button><h2 id="ref" aria-live="polite">${esc(S.book)} ${S.ch}</h2><button class="nb" id="nx" aria-label="Next chapter">${CHR}</button></div>
<div class="ctl"><select id="bk" aria-label="Book">${BOOKS.map(b=>`<option ${b==S.book?"selected":""}>${b}</option>`).join("")}</select><input id="ch" type="number" min="1" inputmode="numeric" value="${S.ch}" aria-label="Chapter">
${g=="read"?`<div class="trrow"><select id="tr" aria-label="Translation">${trOptions()}</select><span id="trf">${favBtn("tr:"+S.tr,TR[S.tr])}</span></div>`:""}</div>`;
let body="";
if(g=="read")body=`<div class="card" id="txt"></div><div class="card list" id="ov">${otherVersions()}</div>
<div class="card deeper"><h3>Go deeper</h3><p class="mut" id="dpt">Commentaries, Greek and Hebrew, maps and dictionaries for ${esc(S.book)} ${S.ch} are in Study.</p><button class="btn" data-goseg="study">Study this chapter</button></div>`;
if(g=="study")body=`<div class="card list" id="cmc">${commentaries()}</div>
<div class="card list"><h3>Greek and Hebrew</h3><p class="mut" style="margin:0 2px 8px">Look at the original words behind the chapter you picked.</p>${resList("Greek and Hebrew")}</div>
<div class="card list"><h3>Commentary libraries</h3><p class="mut" style="margin:0 2px 8px">Whole sites full of free commentaries and study helps.</p>${resList("Commentary libraries")}</div>
<div class="card list"><h3>Maps and dictionaries</h3>${resList("Reference")}</div>`;
if(g=="pastor")body=`<div class="card list"><h3>Sermon prep</h3><p class="mut" style="margin:0 2px 8px">Commentaries and Greek and Hebrew tools are in Study.</p>${resList("Sermon prep")}${resGuides("Sermon prep")}</div>
<div class="card list"><h3>Pastoral care</h3>${resGuides("Pastoral care")}</div>
<div class="card list"><h3>Your own care</h3>${resGuides("Your own care")}</div>`;
$("#main").innerHTML=`<section class="band bband">${segs}${g=="pastor"?`<h2>Pastor's Corner</h2><p>Tools and guides for preaching, teaching and caring for your people.</p>`:nav}</section>${body}`;
$$("[data-seg]").forEach(b=>b.onclick=()=>{if(b.dataset.seg!==g){bible(b.dataset.seg);save()}});
$$("[data-goseg]").forEach(b=>b.onclick=()=>{bible(b.dataset.goseg);save();$("#main").scrollTop=0});
if(g=="pastor")return;
const load=async dir=>{S.book=$("#bk").value;S.ch=Math.max(1,+$("#ch").value||1);$("#ch").value=S.ch;if($("#tr"))S.tr=$("#tr").value;save();$("#ref").textContent=`${S.book} ${S.ch}`;
if(g=="study"){$("#cmc").innerHTML=commentaries();renderLists();return}
$("#trf").innerHTML=favBtn("tr:"+S.tr,TR[S.tr]);$("#dpt").textContent=`Commentaries, Greek and Hebrew, maps and dictionaries for ${S.book} ${S.ch} are in Study.`;
const box=$("#txt");let j=await fetchPassage(`${S.book} ${S.ch}`,S.tr,box,"bible",false);if(!box.isConnected)return; /* left the page while it loaded */
if(j==="nf"&&dir>0){const i=BOOKS.indexOf(S.book);if(i<65){S.book=BOOKS[i+1];S.ch=1;$("#bk").value=S.book;$("#ch").value=1;save();$("#ref").textContent=`${S.book} 1`;j=await fetchPassage(`${S.book} 1`,S.tr,box,"bible",false);if(!box.isConnected)return}}
if(j&&j!=="nf")$("#ref").textContent=j.reference;$("#ov").innerHTML=otherVersions()};
$("#bk").onchange=()=>{$("#ch").value=1;load(0)};$("#ch").onchange=()=>load(0);if($("#tr"))$("#tr").onchange=()=>load(0);
$("#pv").onclick=()=>{$("#ch").value=Math.max(1,$("#ch").value-1);load(-1)};$("#nx").onclick=()=>{$("#ch").value=+$("#ch").value+1;load(1)};load(0)}

/* =========================================================
   Devotionals
   ========================================================= */
const doy=Math.floor((new Date()-new Date(new Date().getFullYear(),0,0))/864e5),dom=new Date().getDate();
const PLANS=[
["Proverbs: wisdom for the day","One chapter a day, restarting each month.",`Proverbs ${dom}`],
["Psalms: pray the prayers","Cycle through all 150 psalms over the year.",`Psalm ${doy%150+1}`],
["Gospel of John","Meet Jesus, one chapter at a time.",`John ${doy%21+1}`],
["Gospel of Mark","The shortest gospel, full of action.",`Mark ${doy%16+1}`],
["Sermon on the Mount","Matthew 5 to 7, a core text for living it out.",`Matthew ${5+doy%3}`],
["Romans: the gospel explained","A chapter a day through Paul's big argument.",`Romans ${doy%16+1}`],
["Acts: the early church","How the first believers lived and shared their faith.",`Acts ${doy%28+1}`],
["Genesis: beginnings","Creation, the fall, and God's promise to Abraham.",`Genesis ${doy%50+1}`],
["Psalms of Ascent","Songs pilgrims sang on the road to Jerusalem.",`Psalm ${120+doy%15}`],
["Isaiah: comfort my people","Hope and promise from Isaiah 40 to 66.",`Isaiah ${40+doy%27}`],
["Ephesians: who you are in Christ","Six chapters on grace, identity and the church.",`Ephesians ${doy%6+1}`],
["Philippians: joy","Paul's letter of joy, written from prison.",`Philippians ${doy%4+1}`],
["James: faith that works","Practical wisdom for everyday faith.",`James ${doy%5+1}`],
["1 John: walking in love","Assurance, light and love.",`1 John ${doy%5+1}`]];
/* free devotional websites: [id, name, description, url, group] */
const DEVLINKS=[
["odb","Our Daily Bread","A short reading, scripture and reflection each day","https://www.odb.org/","Daily devotionals"],
["utmost","My Utmost for His Highest","Oswald Chambers' classic, one entry a day","https://utmost.org/","Daily devotionals"],
["solidjoys","Solid Joys","John Piper's short daily devotional from Desiring God","https://www.desiringgod.org/solidjoys","Daily devotionals"],
["heartlight","Heartlight","Eleven free daily devotionals","https://heartlight.org/devotionals","Daily devotionals"],
["intouch","In Touch Daily Devotions","Charles Stanley and In Touch Ministries","https://www.intouch.org/","Daily devotionals"],
["upperroom","The Upper Room","A daily devotional written by readers around the world","https://www.upperroom.org/","Daily devotionals"],
["p31","Proverbs 31 Ministries","Encouragement for Today, written for women","https://proverbs31.org/read/devotions","Daily devotionals"],
["crosswalk","Crosswalk devotionals","Dozens of free daily devotionals","https://www.crosswalk.com/devotionals/","Daily devotionals"],
["bgdev","Bible Gateway devotionals","Daily devotionals from many authors","https://www.biblegateway.com/devotionals/","Daily devotionals"],
["youversion","YouVersion reading plans","Thousands of free plans on every topic","https://www.bible.com/reading-plans","Plans and apps on the web"],
["studylight","StudyLight devotionals","37 free devotionals, classic and modern","https://www.studylight.org/devotionals/","Plans and apps on the web"],
["morneve","Spurgeon's Morning and Evening","Charles Spurgeon's classic, twice a day","https://www.ccel.org/ccel/spurgeon/morneve","Classics"],
["ccel","Christian Classics Ethereal Library","Centuries of Christian writing, free to read","https://ccel.org","Classics"],
["pray","Pray as You Go","Daily guided prayer with music and scripture","https://pray-as-you-go.org/","Catholic and liturgical"],
["usccb","Daily Mass readings","Today's readings from the USCCB","https://bible.usccb.org/","Catholic and liturgical"]];
const Q=["What does this passage say about who God is?","What is one thing to believe, change, or do today?","Who could you pray for or encourage because of this?"];
async function openPlan(i){const p=PLANS[i],el=$("#dv");if(!el)return;$$("[data-act^='plan:']").forEach(x=>x.toggleAttribute("aria-current",x.dataset.act=="plan:"+i));el.hidden=false;el.scrollIntoView({behavior:RM.matches?"auto":"smooth",block:"start"});
const j=await fetchPassage(p[2],S.tr,el,"devo");if(j&&j!=="nf")el.insertAdjacentHTML("beforeend",`<h3 class="sub serif">Let it simmer</h3><ol>${Q.map(q=>`<li>${q}</li>`).join("")}</ol>`)}
/* free Christian books: [author, short note, [[slug, title, link], ...]] */
const CC="https://ccel.org/ccel/",GB="https://www.gutenberg.org/ebooks/";
const LIB=[
["C. H. Spurgeon","The Prince of Preachers",[["sp-grace","All of Grace",CC+"spurgeon/grace/grace"],["sp-morneve","Morning and Evening",CC+"spurgeon/morneve/morneve"],["sp-check","Faith's Checkbook",CC+"spurgeon/checkbook/checkbook"],["sp-till","Till He Come",CC+"spurgeon/till_he_come/till_he_come"],["sp-treasury","The Treasury of David (Psalms)",CC+"spurgeon/treasury-series/treasury-series"],["sp-sermons","Spurgeon's Sermons (63 volumes)",CC+"spurgeon/sermons-series/sermons-series"],["sp-catechism","A Puritan Catechism",CC+"spurgeon/catechism/catechism"]]],
["Andrew Murray","South African pastor, teacher on prayer and surrender",[["am-surrender","Absolute Surrender",CC+"murray/surrender/surrender"],["am-prayer","With Christ in the School of Prayer",CC+"murray/prayer/prayer"],["am-waiting","Waiting on God",CC+"murray/waiting/waiting"],["am-vine","The True Vine",CC+"murray/true_vine/true_vine"],["am-indwelling","The Master's Indwelling",CC+"murray/indwelling/indwelling"],["am-obedience","The School of Obedience",CC+"murray/obedience/obedience"],["am-covenants","The Two Covenants",CC+"murray/covenants/covenants"],["am-deeper","The Deeper Christian Life",CC+"murray/deeper/deeper"],["am-working","Working for God",CC+"murray/working/working"],["am-newlife","The New Life",CC+"murray/new_life/new_life"],["am-table","The Lord's Table",CC+"murray/lords_table/lords_table"]]],
["A. W. Tozer","Pastor and writer on knowing God",[["tz-pursuit","The Pursuit of God",GB+"25141"]]],
["Oswald Chambers","Bible teacher, chaplain in World War I",[["oc-utmost","My Utmost for His Highest (today's reading)","https://utmost.org/"]]],
["E. M. Bounds","Civil War chaplain, the classic voice on prayer",[["eb-power","Power Through Prayer",CC+"bounds/power/power"],["eb-necessity","The Necessity of Prayer",CC+"bounds/necessity/necessity"],["eb-essentials","The Essentials of Prayer",CC+"bounds/essentials/essentials"],["eb-purpose","Purpose in Prayer",CC+"bounds/purpose/purpose"],["eb-reality","The Reality of Prayer",CC+"bounds/reality/reality"],["eb-weapon","The Weapon of Prayer",CC+"bounds/weapon/weapon"],["eb-men","Prayer and Praying Men",CC+"bounds/prayingmen/prayingmen"]]],
["F. B. Meyer","Baptist pastor and evangelist",[["fm-guidance","The Secret of Guidance",CC+"meyer/guidance/guidance"],["fm-holiest","The Way into the Holiest",CC+"meyer/into_holiest/into_holiest"],["fm-homily","Our Daily Homily",CC+"meyer/homily-series/homily-series"]]],
["Amy Carmichael","Missionary to India for 55 years",[["ac-things","Things as They Are",GB+"29426"],["ac-lotus","Lotus Buds",GB+"29427"]]],
["J. C. Ryle","Bishop of Liverpool",[["jr-holiness","Holiness",CC+"ryle/holiness/holiness"],["jr-matthew","Expository Thoughts on Matthew",CC+"ryle/matthew/matthew"],["jr-upper","The Upper Room",CC+"ryle/upper_room/upper_room"]]],
["Martyn Lloyd-Jones","Westminster Chapel, London. His books are copyrighted, but his sermons are free",[["ml-sermons","All 1,600 sermons (free audio)","https://www.mljtrust.org/sermons/"],["ml-romans","Sermons on Romans (366 sermons)","https://www.mljtrust.org/sermons/book-of-romans/"]]],
["John Bunyan","Tinker, preacher and prisoner for the gospel",[["jb-pilgrim","The Pilgrim's Progress",CC+"bunyan/pilgrim/pilgrim"],["jb-grace","Grace Abounding to the Chief of Sinners",CC+"bunyan/grace/grace"],["jb-holywar","The Holy War",CC+"bunyan/holy_war/holy_war"],["jb-badman","The Life and Death of Mr. Badman",CC+"bunyan/badman/badman"]]],
["John Owen","Puritan theologian",[["jo-mort","The Mortification of Sin",CC+"owen/mort/mort"],["jo-temptation","Of Temptation",CC+"owen/temptation/temptation"],["jo-communion","Communion with God",CC+"owen/communion/communion"],["jo-glory","The Glory of Christ",CC+"owen/glory/glory"],["jo-sin","Indwelling Sin in Believers",CC+"owen/indwellingsin/indwellingsin"],["jo-minded","Spiritually Minded",CC+"owen/spirituallyminded/spirituallyminded"],["jo-death","The Death of Death in the Death of Christ",CC+"owen/deathofdeath/deathofdeath"]]],
["John Flavel","Puritan pastor of Dartmouth",[["jf-heart","Keeping the Heart (A Saint Indeed)",CC+"flavel/saintindeed/saintindeed"],["jf-lovely","Christ Altogether Lovely",CC+"flavel/lovely/lovely"],["jf-grace","The Method of Grace",CC+"flavel/grace/grace"],["jf-fountain","The Fountain of Life",CC+"flavel/fountain/fountain"]]],
["Leonard Ravenhill","Evangelist of revival. His books are copyrighted, but his sermons are free",[["lr-sermons","Leonard Ravenhill sermons (free audio)","https://sermonindex.net/speakers/leonard-ravenhill"]]],
["Brother Lawrence","17th-century monk",[["bl-practice","The Practice of the Presence of God",CC+"lawrence/practice/practice"]]],
["Thomas à Kempis","15th-century devotional writer",[["tk-imitation","The Imitation of Christ",CC+"kempis/imitation/imitation"]]],
["Hannah Whitall Smith","Writer on trust and rest in God",[["hs-secret","The Christian's Secret of a Happy Life",CC+"smith_hw/secret/secret"],["hs-comfort","The God of All Comfort",CC+"smith_hw/comfort/comfort"]]]];
const aSlug=a=>a.toLowerCase().replace(/[^a-z]+/g,"-");
function devTabs(){return `<div class="seg2" role="tablist" aria-label="Devotionals or library"><button role="tab" data-rt="dev" aria-selected="${(S.rt||"dev")=="dev"}">Devotionals</button><button role="tab" data-rt="books" aria-selected="${S.rt=="books"}">Library</button></div>`}
function devos(){if(S.rt=="books")return books();const G2=[...new Set(DEVLINKS.map(d=>d[4]))];
$("#main").innerHTML=`<section class="band"><h2>Devotionals</h2><p>Reading plans you can read right here, plus free devotionals from around the web. Tap the ember to move a favorite to the top.</p>${devTabs()}</section>
<div class="card list"><h3>Your favorites</h3><div data-strip="plan:,dev:">${stripHTML(["plan:","dev:"])}</div></div>
${G2.map(g=>`<div class="card list"><h3>${g}</h3><div data-list="dev-${aSlug(g)}">${listHTML("dev-"+aSlug(g))}</div></div>`).join("")}
<div class="card list"><h3>Your devotionals</h3><div data-list="dev-custom">${listHTML("dev-custom")}</div>${addForm("dev","devotional")}</div>
<div class="card list"><h3>Reading plans</h3><p class="mut" style="margin:0 2px 4px">Read right here in Ember. Each gives you a chapter for today, chosen by the date. Read more than one to add embers.</p><div data-list="plans">${listHTML("plans")}</div></div>
<div class="card" id="dv" hidden></div>
<p class="mut" style="margin:0 4px 14px">Devotional sites open in your browser. Opening one lights Devotionals for today.</p>`;bindSeg()}
function books(){$("#main").innerHTML=libraryHTML();bindSeg();bindLib()}
function bindSeg(){$$("[data-rt]").forEach(b=>b.onclick=()=>{S.rt=b.dataset.rt;save();devos();$("#main").scrollTop=0})}

/* =========================================================
   Church
   ========================================================= */
const MO="(?:jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)[a-z]*\\.?\\s+\\d{1,2}",WD="(?:mon|tue|wed|thu|fri|sat|sun)[a-z]*",TM="\\d{1,2}(?::\\d{2})?\\s?(?:am|pm|a\\.m\\.|p\\.m\\.)";
const RX=new RegExp(`(${MO}(?:st|nd|rd|th)?|\\b\\d{1,2}/\\d{1,2}(?:/\\d{2,4})?\\b|\\b${WD}\\b|${TM})`,"gi");
/* =========================================================
   Grow
   ========================================================= */
const G=[
["Serve on Sunday",["Ask your church where help is needed most: greeting, kids, setup, tech, music or prayer.","Start with one team and one Sunday a month.","Arrive early, learn the routine, and ask questions.","Remember the goal: helping people meet God, not just finishing tasks.","Thank the people you serve beside, and invite a friend to join you."],"Church life"],
["Welcome newcomers",["Watch for new faces before and after the service.","Introduce yourself and learn their name. Use it again before they leave.","Show them where to go: kids' check-in, restrooms, coffee and seating.","Sit with them if they're alone, and introduce them to one or two others.","Follow up during the week, or invite them to lunch or a small group."],"Church life"],
["Prepare for baptism",["Read what Jesus and the apostles say: Matthew 28:19, Acts 2:38 and Romans 6:3-4.","Talk with your pastor about what baptism means in your church.","Write or practice a short testimony of how you came to faith.","Invite family and friends to celebrate with you.","Plan your next step afterward, like joining a small group or serving."],"Church life"],
["Choose a church after a move",["Pray, and list what matters most: teaching, worship, community and kids' ministry.","Read each church's beliefs and listen to a few sermons online.","Visit each church at least twice, and try a small group or class.","Ask how new people get connected and how you could serve.","Commit to one church instead of visiting forever. Belonging takes time."],"Church life"],
["Faith at work",["Do excellent, honest work as if for the Lord (Colossians 3:23).","Be kind and fair, especially to people others overlook.","Pray for your coworkers, your boss and the decisions in front of you.","Keep your word, own your mistakes, and avoid gossip.","Let your faith come up naturally, and be ready to share why you have hope."],"Life stages"],
["Singleness and dating",["Your worth comes from God, not your relationship status.","Use this season to grow, serve and build deep friendships.","Date with purpose: look for shared faith, character and values.","Set clear physical and emotional boundaries before you need them.","Involve trusted friends or mentors, and don't rush."],"Life stages"],
["Raise teens",["Listen more than you lecture, and ask open questions.","Keep regular one-on-one time, like a drive, a meal or a walk.","Live your faith honestly, including how you handle failure.","Give growing freedom with clear expectations.","Connect them with a youth group and other trusted adults who share your faith."],"Life stages"],
["Care for aging parents",["Talk early about their wishes for health care, money and where they'll live.","Share the load with siblings, and ask for help when you need it.","Honor them by including them in decisions as much as possible.","Visit often, listen to their stories, and pray with them.","Care for yourself too. Rest and support help you love them well."],"Life stages"],
["Pray for your city",["Pray for leaders by name: mayor, council, police, teachers and pastors.","Walk or drive your neighborhood and pray for what you see.","Pray for schools, hospitals, businesses and people in need.","Ask God to show you one way to serve your city this month.","Gather a few friends to pray together once a month."],"Outreach"],
["Support missionaries",["Pick one or two missionaries to know well, perhaps from your church.","Pray for them by name each week, and ask for specific requests.","Give regularly, even a small monthly amount.","Write to them. Encouragement matters far from home.","Learn about the culture and people they serve."],"Outreach"],
["Prepare for a short-term mission trip",["Go with a trusted church or organization that serves long-term partners.","Learn about the culture, the people and the work before you go.","Raise prayer support as well as financial support.","Go to serve and learn, not to fix. Be flexible and humble.","Debrief when you return, and keep praying for the people you met."],"Outreach"],
["Help a friend with addiction",["Pray, and approach your friend with love, not shame.","Speak honestly about what you've seen, at a calm and sober moment.","Encourage professional help and a recovery group, like Celebrate Recovery.","In the US, the free SAMHSA National Helpline is open 24/7 at 1-800-662-4357.","Set healthy boundaries, don't cover for them, and find support for yourself."],"Hard places"],
["Care for someone with depression",["Listen without trying to fix them, and don't minimize their pain.","Stay in touch with short texts, visits and invitations, even if they say no.","Encourage them to see a doctor or counselor. Depression is treatable.","Pray for them and with them, if they're open to it.","If they talk about suicide, take it seriously. In the US, call or text 988 together, or call 911 in an emergency."],"Hard places"],
["Keep a prayer list",["Write down people and needs, with the date you started praying.","Divide it by day so it doesn't get too long, like family on Monday and church on Tuesday.","Pray specifically, and ask people how you can pray for them.","Mark answers with the date. They'll build your faith.","Retire requests that are resolved, and keep the list fresh."],"Habits"],
["Take a social media fast",["Choose a length: a day a week, a weekend, or a full week.","Delete or hide the apps for that time, and tell a friend.","Plan what you'll do instead: read, pray, call someone or get outside.","Notice what you miss and what you don't.","Come back with limits, like screen-time settings or no phone at meals."],"Habits"],
["Read through the Bible in a year",["Pick a plan. Ember's reading plans are on the Devos tab.","Set a daily time and place, like with morning coffee.","Read about 15 minutes a day, or listen to an audio Bible on your commute.","If you fall behind, skip ahead to today's reading instead of quitting.","Read with a friend or group to stay encouraged."],"Habits"],
["How to pray",["Try ACTS: adoration (praise God for who he is), confession, thanksgiving, then supplication (asking).","Pray the way you talk to a close friend. Plain words are welcome.","Use a short list of people and needs so your mind doesn't wander.","Pray a psalm out loud when you don't have words of your own.","End by listening for a minute in silence, then write down anything that stays with you."],"Your own faith"],
["Study a Bible passage",["Pick a short passage, like a paragraph or a single story.","Observe: what does it say? Note who, what, where, repeated words and commands.","Interpret: what did it mean to the first readers? Read the verses around it.","Apply: what will you believe, change or do because of it this week?","Write one sentence that sums it up, and share it with someone."],"Your own faith"],
["Memorize Scripture",["Choose one verse that speaks to your life right now.","Read it out loud five times, then write it from memory.","Learn it in phrases and add a phrase each day.","Keep it where you'll see it: your lock screen, mirror or car.","Review old verses once a week so they stay."],"Your own faith"],
["Fasting",["Fasting is giving up food, or something else, for a time to focus on God.","Start small: skip one meal and spend that time praying.","Have a clear purpose, like seeking guidance or praying for someone.","Drink water. If you're pregnant, diabetic or have a health condition, talk to your doctor first, or fast from something other than food.","Keep it between you and God, as Jesus taught in Matthew 6:16-18."],"Your own faith"],
["Journaling",["Keep it simple: a notebook or notes app and five minutes.","Write the date, a verse you read and what stood out to you.","Write a short prayer, and note what you're grateful for.","Record prayers and mark them when you see an answer.","Read back through it every few months to see God's faithfulness."],"Your own faith"],
["Handling doubt",["Doubt is common. Thomas, David and John the Baptist all wrestled with questions.","Name your question clearly instead of letting it stay a vague worry.","Bring it to God honestly. Many psalms do exactly that.","Talk to a pastor or mature friend, and read a trusted book on your question.","Keep practicing your faith while you look for answers. Doubt and faith can live together."],"Your own faith"],
["Sabbath rest",["Pick one day, or part of one, to stop work and rest with God.","Prepare the day before so chores and errands don't spill over.","Do what restores you: worship, a walk, a long meal, a nap.","Put away work email and shopping, and step back from screens if you can.","Treat rest as a gift, not a rule. Jesus said the Sabbath was made for people."],"Your own faith"],
["Family devotions",["Keep it short: 10 to 15 minutes, at a meal or bedtime.","Read a short passage or a story from a children's Bible.","Ask one question: what does this teach us about God?","Let everyone share one thing to pray about, and pray together.","Aim for most days, not perfection. Missing a night is fine."],"Home and family"],
["Pray with your spouse",["Start with a few minutes, a few nights a week.","Share one high, one low and one request from your day.","Take turns praying. Short, simple prayers are fine.","Pray for each other by name, and for your family.","If it feels awkward, read a psalm together and pray through it."],"Home and family"],
["Read the Bible with kids",["Use a children's Bible with pictures for young kids.","Read with expression and let them act out the story.","Ask what happened, who God is in the story, and how we can live it.","Let older kids read aloud and lead sometimes.","Keep a routine, like bedtime, so it becomes part of the day."],"Home and family"],
["Budget and give",["List your monthly income and every expense, even small ones.","Decide what you'll give first, before you spend on other things.","Give regularly to your church and to people in need.","Build a small emergency fund and pay down debt step by step.","Review your budget together each month if you're married. See 2 Corinthians 9:7."],"Home and family"],
["Find your gifts",["Read Romans 12, 1 Corinthians 12 and 1 Peter 4:10-11.","Notice what you enjoy and what others thank you for.","Try serving in a few areas at church, like kids, music, hospitality or prayer.","Ask a pastor or friend what gifts they see in you.","Use what you find to serve others, not to rank yourself."],"Serving others"],
["Mentor someone",["Pray for one person to walk with, often someone a step behind you in faith.","Meet every week or two, over coffee or a walk.","Read a book of the Bible together and talk about it.","Ask good questions and share your own struggles honestly.","Encourage them to mentor someone else one day."],"Serving others"],
["Hospitality",["Start simple: invite someone over for soup or coffee.","Focus on the person, not a perfect house or meal.","Invite people who are new, lonely or different from you.","Ask questions and listen well.","Offer to pray with them before they leave, if it fits."],"Serving others"],
["Visit the sick",["Call ahead or check visiting hours, and keep visits short.","Wash your hands, and stay home if you're sick yourself.","Listen more than you talk. Don't share stories of other people's illnesses.","Ask if you may pray with them, and read a short psalm.","Offer practical help, like meals, rides or care for pets."],"Serving others"],
["Comfort someone who's grieving",["Show up. Your presence matters more than perfect words.","Say \"I'm so sorry\" and use the name of the person who died.","Avoid clichés like \"Everything happens for a reason.\"","Bring practical help, like meals, errands or childcare.","Check in again weeks and months later, and remember anniversaries."],"Serving others"],
["Forgive someone",["Forgiveness is a choice to release a debt, as God has released ours (Ephesians 4:32).","Be honest about the hurt. Forgiving doesn't mean it didn't matter.","Pray for the person, even if your feelings lag behind.","Forgiving is not the same as trusting again. You can forgive and still keep safe boundaries.","Expect to forgive again when the memory returns. It's often a process."],"Serving others"],
["Lead a small group",["Start with a clear purpose: study, prayer, or community. Say it out loud in week one.","Prepare 3 to 5 open questions, not a lecture. Aim to talk about a third of the time.","Begin with a simple icebreaker and end with prayer requests, then follow up during the week.","Create safety: confidentiality, no fixing or interrupting, and never force anyone to share.","Pray for each member by name and invite others to lead sections so the group grows leaders."],"Leading and sharing"],
["Public speaking",["Build around one main idea you can say in a sentence.","Open with a story or question, give two or three points, close with one clear action.","Speak slower than feels natural and pause between points. Silence is fine.","Practice out loud three times, once standing, and time yourself.","Look at friendly faces, breathe, and remember you are serving, not performing."],"Leading and sharing"],
["Share your testimony",["Keep it to 3 minutes: life before, how you met Jesus, life since.","Be specific and honest. Skip church jargon a friend wouldn't understand.","Focus on what Jesus did, not on how bad or good you were.","Close with one sentence that invites a question or a next step.","Write it down and rehearse it with a friend so it feels natural."],"Leading and sharing"],
["Witnessing: neighbors, friends, strangers",["Pray first, then look for natural openings: needs, questions, and stories.","Neighbors: build trust through meals, help, and consistency. Friends: be honest about your faith without pressure.","Strangers: be kind, ask permission to share, and listen more than you talk.","Ask questions like \"What do you think happens after we die?\" and really listen.","Share your story, offer a Bible or invite them to church, and accept a no with grace."],"Leading and sharing"],
["Share your faith online",["Post what's real: a verse that helped, a prayer answered, a lesson learned.","Be kind in comments, especially when you disagree.","Share helpful things, like a sermon, a song or a devotional.","Move deep conversations to a private message or a coffee.","Ask yourself before posting: does this point people to Jesus?"],"Leading and sharing"]];

const POD={
"Nondenominational / Evangelical":["The Bible Project","Ask Pastor John","The Craig Groeschel Leadership Podcast"],
"Baptist":["Ask Pastor John","The Briefing with Albert Mohler","The Gospel Coalition Podcast"],
"Reformed / Presbyterian":["Renewing Your Mind","The Gospel Coalition Podcast","Ask Pastor John"],
"Catholic":["Pray as You Go","The Bishop Barron Podcast","Catholic Answers Live"],
"Methodist / Wesleyan":["Seedbed Daily Text","The Bible Project","Pray as You Go"],
"Pentecostal / Charismatic":["Elevation with Steven Furtick","The Craig Groeschel Leadership Podcast","The Bible Project"],
"Lutheran":["Issues, Etc.","The Lutheran Hour","The Bible Project"],
"Orthodox":["Ancient Faith Today","Lord Have Mercy","Ancient Faith Radio"],
"Anglican / Episcopal":["Mere Fidelity","Ask NT Wright Anything","The Bible Project"]};
/* Featured podcasts with direct links: [name, who, Apple Podcasts, Spotify] */
const FEAT=[
["HTB Church","Holy Trinity Brompton, London","https://podcasts.apple.com/podcast/id1351338998","https://open.spotify.com/show/6TQUDmNb3SxZ4IwN45NYNw"],
["The Crazy Love Podcast","Francis Chan and friends, Crazy Love Ministries","https://podcasts.apple.com/podcast/id1007053996","https://open.spotify.com/show/34HxTaXogxr7FHDdkebrM9"]];
function memoryHTML(){return `<div class="card list" id="memory"><h3>Memory verses</h3>${S.verses.length?`<p class="mut" style="margin:0 2px 4px">Fill in the blanks from memory. Each verse you know earns embers.</p>`+S.verses.map((v,i)=>`<button class="pl" data-mv="${i}"><span class="t"><b>${esc(v.r)}</b><span class="mut clamp">${esc(v.t)}</span></span><span class="pill">Practice</span></button>`).join(""):`<p class="mut" style="margin:0 2px 14px">Tap any verse in the Bible or Devos tab to keep it here for practice.</p>`}</div>`}
function quiz(i){const v=S.verses[i];if(!v)return;const D=$("#dlg"),w=v.t.split(" "),R=Math.random()<.5?0:1;let k=0;
const html=w.map(x=>{const core=x.replace(/[^A-Za-z']/g,"");if(core.length>3&&(k++%2==R))return `<span class="blank" style="width:${Math.max(3,core.length)*.62}em" aria-label="blank"></span>${esc(x.slice(x.indexOf(core)+core.length))}`;return esc(x)}).join(" ");
D.innerHTML=`<h2 class="serif">${esc(v.r)}</h2><p class="mut">Say the verse out loud, filling in the blanks. Then check yourself.</p><p class="quiz" id="qz">${html}</p>
<div class="row" style="flex-wrap:wrap" id="qa"><button class="btn" id="qs">Show the verse</button><button class="btn ghost" id="qx">Close</button></div><p><button class="btn ghost sm" id="qr">Remove this verse</button></p>`;
D.showModal();
$("#qx").onclick=()=>D.close();
$("#qr").onclick=()=>{S.verses.splice(i,1);save();D.close();toast(`Removed ${v.r}.`);grow()};
$("#qs").onclick=()=>{$("#qz").textContent=v.t;bump("mq");$("#qa").innerHTML=`<button class="btn" id="qy">I knew it</button><button class="btn ghost" id="qn">Still learning</button>`;
$("#qy").onclick=()=>{const r=doMore("memo","memo");D.close();if(r)fx($("#bal"),r);else rewards();toast(r?"Hidden in your heart.":"Nice work. That's the most practice Ember can count today.")};
$("#qn").onclick=()=>{D.close();rewards();toast("Keep at it. Practice counts toward today's goal.")}}}
const GSEG=[["guides","Guides"],["journal","Journal"],["goals","Goals"]];
function grow(section){if(section=="pods")return go("podcasts");if(GSEG.some(x=>x[0]==section))S.gseg=section;const g=GSEG.some(x=>x[0]==S.gseg)?S.gseg:"guides";
const segs=`<div class="seg" role="tablist" aria-label="Grow sections">${GSEG.map(([k,l])=>`<button role="tab" data-gseg="${k}" aria-selected="${k==g}">${l}</button>`).join("")}</div>`;
const head={guides:["Grow","Practical guides for growing in faith, serving others and sharing what you believe."],journal:["Journal","Write to God and remember what he's doing. Tap a day to read or write."],goals:["Goals","Set a faith goal, and Ember tracks your progress as you go."]}[g];
$("#main").innerHTML=`<section class="band bband">${segs}<h2>${head[0]}</h2><p>${head[1]}</p></section>`+
(g=="guides"?`<div class="card list"><h3>Guides</h3>${["Your own faith","Home and family","Serving others","Church life","Life stages","Outreach","Hard places","Habits","Leading and sharing"].map(h=>`<h4 class="gh">${h}</h4>`+G.filter(x=>x[2]==h).sort((a,b)=>a[0].localeCompare(b[0])).map(x=>`<details><summary>${x[0]}</summary><ul>${x[1].map(y=>`<li>${y}</li>`).join("")}</ul></details>`).join("")).join("")}</div>`
:g=="journal"?journalHTML():goalsPageHTML());
$$("[data-gseg]").forEach(b=>b.onclick=()=>{if(b.dataset.gseg!==g){grow(b.dataset.gseg);save();$("#main").scrollTop=0}});
if(g=="journal")paintJournal();if(g=="goals")bindGoals()}
/* =========================================================
   Podcasts
   ========================================================= */
/* podcasts by topic: [topic, note, [[name, host or description], ...]] */
const PODCATS=[
["Read the Bible daily","Listen through Scripture a little each day.",[["The Bible in a Year (with Fr. Mike Schmitz)","The whole Bible in 365 episodes"],["The Bible Recap","Tara-Leigh Cobble's short daily recap"],["1 Year Daily Audio Bible","Brian Hardin reads through the Bible in a year"],["Daily Bible Reading Podcast","The NLT in 365 twenty-minute episodes"],["Commuter Bible","Scripture for your commute (CSB)"],["The New Testament in a Year","A chapter each weekday"],["Reading Through the Bible Together","The Bible in a year, Monday to Friday"],["Five Minute Bible","Kendall Lankford's daily guide"],["She Reads Truth Podcast","Reading God's Word together"],["Your Daily Bible Verse","One verse, explored each day"]]],
["Bible teaching","Verse-by-verse teaching from trusted teachers.",[["BibleProject","Tim Mackie and Jon Collins"],["Truth For Life","Alistair Begg"],["Thru the Bible","J. Vernon McGee"],["Grace to You","John MacArthur"],["Insight for Living","Chuck Swindoll"],["Turning Point with Dr. David Jeremiah","David Jeremiah"],["Love Worth Finding","Adrian Rogers"],["Derek Prince Ministries","Derek Prince"],["The Naked Bible Podcast","Michael S. Heiser"],["Knowing Faith","Jen Wilkin, JT English and Kyle Worley"],["Women of the Word","Jen Wilkin"],["The Narrow Path","Steve Gregg"]]],
["Sermons","Sunday messages from well-known pastors.",[["Your Move with Andy Stanley","Andy Stanley"],["Life.Church with Craig Groeschel","Craig Groeschel"],["Gospel in Life","Timothy Keller"],["Pastor Rick's Daily Hope","Rick Warren"]]],
["Prayer and quiet time","Guided prayer and devotions.",[["Pray as You Go","Daily guided prayer with Scripture and music"],["Lectio 365","Daily prayer from 24-7 Prayer"],["Pray the Word with David Platt","Praying through Scripture"],["Jesus Calling Podcast","Stories of faith"],["The Daily Grace Podcast","The Daily Grace Co."],["Everyday Prayers for Million Praying Moms","Short daily prayers"]]],
["Theology and culture","Thinking biblically about faith and today's world.",[["Ask Pastor John","John Piper answers listener questions"],["Renewing Your Mind","R.C. Sproul and Ligonier"],["The Briefing with Albert Mohler","Daily news from a Christian worldview"],["Thinking in Public","Albert Mohler"],["Mere Fidelity","Conversations on theology and culture"],["The Holy Post","Phil Vischer and Skye Jethani"],["Theology in the Raw","Preston Sprinkle"],["BreakPoint","The Colson Center"]]],
["Apologetics","Answers to hard questions about faith.",[["Unbelievable?","Christians and skeptics in conversation"],["Cross Examined","Frank Turek"],["Stand to Reason","Greg Koukl and Amy Hall"],["Reasonable Faith","William Lane Craig"],["Cold Case Christianity","J. Warner Wallace"],["The Apologetics Podcast","Timothy Paul Jones and Garrick Bailey"],["Apologia Radio","Jeff Durbin"]]],
["For women","Encouragement and Bible teaching for women.",[["Therapy and Theology","Lysa TerKeurst and Proverbs 31 Ministries"],["The Happy Hour with Jamie Ivey","Conversations on faith and life"],["That Sounds Fun","Annie F. Downs"],["Made For This","Jennie Allen"],["Revive Our Hearts","Nancy DeMoss Wolgemuth"],["Don't Mom Alone","Heather MacFadyen"],["By Faith","Christine Hoover"],["Faith Over Fear","Encouragement for anxious hearts"],["Love God Greatly","Women's Bible study"]]],
["For men","Faith, family and leadership for men.",[["Legacy Dads","For Christian fathers"],["Unashamed with the Robertson Family","Faith and family from the Robertsons"]]],
["Marriage and family","Help for marriages and parents.",[["Focus on the Family Broadcast","Focus on the Family"],["Focus on Parenting","Focus on the Family"],["FamilyLife Today","Marriage and family"],["Let's Parent on Purpose","Jay Holland"],["Crazy Little Thing Called Marriage","Marriage encouragement"],["Risen Motherhood","Gospel hope for moms"]]],
["For kids","Faith-filled listening for children.",[["Adventures in Odyssey","Audio drama from Focus on the Family"]]],
["Catholic","From the Catholic tradition.",[["Catechism in a Year","Fr. Mike Schmitz"],["The Jeff Cavins Show","Catholic Bible study"],["Pints with Aquinas","Matt Fradd"],["The Word on Fire Show","Bishop Robert Barron"]]],
["Orthodox","From the Orthodox tradition.",[["Ancient Faith Today","Ancient Faith Ministries"],["Lord Have Mercy","Ancient Faith Ministries"]]]];
const podLinks=n=>{const q=encodeURIComponent(n.replace(/\s*\(.*?\)\s*/g," ").trim());return [["Apple",`https://podcasts.apple.com/us/search?term=${q}`],["Spotify",`https://open.spotify.com/search/${q}/podcasts`]]};
function podcasts(){
$("#main").innerHTML=`<section class="band"><h2>Podcasts</h2><p>Bible reading, teaching, prayer, apologetics and more. Each opens in Apple Podcasts or Spotify. Tap the ember to move a favorite to the top.</p></section>
<div class="card list"><h3>Your favorites</h3><div data-strip="pod:">${stripHTML(["pod:"])}</div></div>
<div class="card list"><h3>Featured</h3><div data-list="podfeat">${listHTML("podfeat")}</div></div>
${PODCATS.map(([t,note])=>`<div class="card list"><h3>${t}</h3><p class="mut" style="margin:0 2px 4px">${note}</p><div data-list="pc-${aSlug(t)}">${listHTML("pc-"+aSlug(t))}</div></div>`).join("")}
<div class="card list"><h3>From your tradition</h3><label class="mut" for="dn" style="margin:0 2px">Your tradition</label><select id="dn">${Object.keys(POD).map(k=>`<option ${k==S.denom?"selected":""}>${k}</option>`).join("")}</select><div id="po" data-list="podtrad"></div></div>
<div class="card list"><h3>Your podcasts</h3><div data-list="pod-custom">${listHTML("pod-custom")}</div>${addForm("pod","podcast")}</div>
<p class="mut" style="margin:0 4px 14px">Listening adds embers, up to 5 a day across podcasts, radio and Watch. Compare what you hear with what your own pastor teaches.</p>`;
const pods=()=>{$("#po").innerHTML=listHTML("podtrad")};
$("#dn").onchange=e=>{S.denom=e.target.value;save();pods()};pods()}

/* =========================================================
   Radio
   ========================================================= */
/* [id, name, description, official site, group] */
const RADIO=[
["klove","K-LOVE","America's largest Christian music network","https://www.klove.com/","Contemporary Christian"],
["air1","Air1","Worship music around the clock","https://www.air1.com/","Worship and praise"],
["wayfm","WAY-FM","Christian hits for families","https://www.wayfm.com/","Contemporary Christian"],
["joyfm","The Joy FM","Florida's Christian music station","https://www.thejoyfm.com/","Contemporary Christian"],
["ksbj","KSBJ 89.3","Houston, Texas","https://www.ksbj.org/","Contemporary Christian"],
["wgts","WGTS 91.9","Washington, D.C.","https://www.wgts919.com/","Contemporary Christian"],
["z88","Z88.3","Orlando, Florida","https://www.z88.fm/","Contemporary Christian"],
["flr","Family Life Radio","Christian music and encouragement","https://www.myflr.org/","Contemporary Christian"],
["praise","Premier Praise","Worship music from the UK","https://premierchristianradio.com/how-to-listen/","Worship and praise"],
["livingworship","Living Worship Radio","24/7 worship from Orlando, Florida","https://livingworship.radio/","Worship and praise"],
["worshiplive","Worship Live 24/7","Nonstop praise and worship","https://www.worshiplive.com/","Worship and praise"],
["hymnsradio","Hymns Radio","24/7 hymns rich in Biblical truth","https://tunein.com/radio/Hymns-Radio-s163092/","Hymns"],
["radiohymns","Radio Hymns","Traditional songs and hymns of the faith, 24/7","https://tunein.com/radio/RADIO-HYMNS-s264516/","Hymns"],
["hymnsfav","Hymns and Favorites","Classic songs of the church","https://tunein.com/radio/Hymns-and-Favorites-s135542/","Hymns"],
["abidingsacred","Abiding Radio Sacred","Reverent, traditional Christian vocals","https://tunein.com/radio/Abiding-Radio---Sacred-s133124/","Hymns"],
["calmhymns","Calm Radio Hymns","Favorite hymns by Christian artists","https://tunein.com/radio/HYMNS-s321225/","Hymns"],
["abiding","Abiding Radio Instrumental","Instrumental hymns of the faith","https://tunein.com/radio/Abiding-Radio---Instrumental-s109565/","Old hymns"],
["abidingall","Abiding Radio (all channels)","Includes Bluegrass Hymns and Kids channels","https://www.abidingradio.com/","Old hymns"],
["bbn","Bible Broadcasting Network","Hymns, Bible teaching and sacred music","https://www.bbnradio.org/","Old hymns"],
["hymnbook","Through the Hymnbook","Hymns, gospel songs and the stories behind them","https://tunein.com/radio/Through-The-Hymnbook-p58339/","Old hymns"],
["hymnstolive","Hymns to Live By","Traditional hymns and \"The Story Behind the Hymn\"","https://tunein.com/radio/Hymns-To-Live-By-p193828/","Old hymns"],
["modernhymns","Modern Hymns playlist","100 modern hymns, free on Amazon Music","https://music.amazon.com/playlists/B078NJTSJC","Modern hymns"],
["moody","Moody Radio","Bible teaching, talk and music","https://www.moodyradio.org/","Teaching and talk"],
["afr","American Family Radio","Talk, teaching and inspirational music","https://www.afr.net/","Teaching and talk"],
["premier","Premier Christian Radio","News, teaching and music from London","https://premierchristianradio.com/how-to-listen/","Teaching and talk"],
["holyculture","Holy Culture Radio","Christian hip-hop and R&P","https://holyculture.net/","Gospel and hip-hop"],
["pgospel","Premier Gospel","Gospel music from the UK","https://premierchristianradio.com/how-to-listen/","Gospel and hip-hop"],
["radiou","RadioU","Christian rock, alternative and hip-hop","https://radiou.com/","Rock and alternative"],
["crnet","ChristianRock.Net","Internet-only Christian rock","https://www.christianrock.net/","Rock and alternative"],
["relevant","Relevant Radio","Catholic talk and prayer","https://relevantradio.com/","Catholic"],
["ewtn","EWTN Radio","Global Catholic radio","https://www.ewtn.com/radio","Catholic"],
["avemaria","Ave Maria Radio","Catholic talk radio","https://avemariaradio.net/","Catholic"],
["radiomaria","Radio Maria USA","Catholic prayer and teaching","https://www.radiomaria.us/","Catholic"],
["afrorth","Ancient Faith Radio","Orthodox Christian music and talk","https://www.ancientfaith.com/","Orthodox"],
["nuevavida","Radio Nueva Vida","Música cristiana y enseñanza bíblica","https://www.radionuevavida.com/","En español"],
["ucb","UCB","Christian radio across the UK","https://www.ucb.co.uk/","Around the world"],
["crossrhythms","Cross Rhythms","Christian music from the UK","https://www.crossrhythms.co.uk/","Around the world"],
["hope","Hope 103.2","Sydney, Australia","https://hope1032.com.au/","Around the world"],
["vision","Vision Christian Radio","Australia-wide","https://vision.org.au/","Around the world"],
["lifefm","Life FM","New Zealand","https://www.lifefm.co.nz/","Around the world"],
["chvn","CHVN","Winnipeg, Canada","https://www.chvnradio.com/","Around the world"],
["kloveXmas","K-LOVE Christmas","Christian Christmas hits, all year round","https://tunein.com/radio/K-LOVE-Christmas-s258421/","Christmas pop and rock"],
["cbnxmas","CBN Christmas Radio","Christmas favorites from MercyMe, Natalie Grant and more","https://tunein.com/radio/CBN-Christmas-Radio-s151255/","Christmas pop and rock"],
["evergreen","Evergreen","Commercial-free Christmas music, 24/7, all year","https://kvne.com/christmas-music","Christmas pop and rock"],
["gloriousxmas","Calm Radio Glorious Christmas","Christmas songs from Christian artists","https://tunein.com/radio/GLORIOUS-CHRISTMAS-s321231/","Christmas pop and rock"],
["crxmas","Cross Rhythms Christmas","Christmas specials from TobyMac, Crowder, Lauren Daigle and more (UK)","https://crossrhythms.co.uk/christmas","Christmas pop and rock"],
["bigrxmas","Big R Radio Christmas Rock","Christmas hits and Christian rock","https://streema.com/radios/Big_R_Radio_Christmas_Rock","Christmas pop and rock"],
["shinexmas","Shine 104.9 Christmas","Commercial-free, announcer-free Christmas channel","https://www.shine1049.org/event/christmas-programming-update","Christmas pop and rock"],
["lightxmas","TheLight Christmas","Christian Christmas music from Melbourne, Australia","https://thelight.com.au/stations","Christmas pop and rock"],
["worshiproad","Worship Road Radio","Christmas worship 24/7, December 1 to Christmas Day","https://worshiproad.com/","Christmas worship and carols"],
["moodyxmas","Moody Radio Music of Christmas","Carols and sacred Christmas music, Thanksgiving to early January","https://www.moodyradio.org/stations/music-of-christmas","Christmas worship and carols"],
["rejoicexmas","Rejoice Radio Christmas","Festive carols and Christmas songs","https://www.rejoice.org/Streams","Christmas worship and carols"],
["relevantxmas","Relevant Radio Christmas","Catholic: sacred carols and Christ-centered classics","https://relevantradio.com/2025/12/your-perfect-christmas-music-mix/","Christmas worship and carols"],
["abidingxmas","Abiding Radio Seasonal","Sacred Christmas hymns and instrumentals in season","https://tunein.com/radio/Abiding-Radio---Seasonal-s89820/","Christmas instrumental and classical"],
["peacefulxmas","Peaceful Currents Christmas","All-instrumental, relaxing Christmas music","https://tunein.com/radio/Peaceful-Currents-Christmas-s104394/","Christmas instrumental and classical"],
["ycholiday","YourClassical Holiday Stream","Classical Christmas: choirs, carols and orchestras","https://www.yourclassical.org/playlist/holiday-stream","Christmas instrumental and classical"],
["xmasinst","Christmas Instrumentals playlist","Carols and hymns without words, free on Amazon Music","https://music.amazon.com/playlists/B016EDLC5I","Christmas instrumental and classical"],
["gospelxmas","Calm Radio Gospel Christmas","Gospel voices singing the Christmas songs you love","https://tunein.com/radio/GOSPEL-CHRISTMAS-s321230/","Christmas gospel and country"],
["181gospelxmas","181.FM Christmas Gospel","Gospel Christmas music in season","https://www.181.fm/","Christmas gospel and country"],
["cbncountryxmas","CBN Cross Country Christmas","Country, bluegrass and Southern gospel Christmas","https://www.cbn.com/radio","Christmas gospel and country"],
["kings","A Festival of Nine Lessons and Carols","Live from King's College, Cambridge, on Christmas Eve","https://www.kings.cam.ac.uk/chapel/festival-nine-lessons-and-carols","Christmas Eve"],
["xmasmore","More Christian Christmas stations","Browse religious Christmas music on TuneIn","https://tunein.com/radio/Stream-Religious-Christmas-Music-g4141/","Christmas Eve"]];
/* artist radio inside streaming apps: [artist, description] */
const ARTISTS=[["Hillsong UNITED","Youthful worship from Sydney, Australia"],["Hillsong Worship","Worship anthems from Hillsong Church"],["Hillsong Young & Free","Upbeat worship from Hillsong's youth"],["Bethel Music","Worship collective from Redding, California"],["Bethel Live","Bethel Music's live worship recordings"],["Jesus Culture","Worship born out of a youth revival"],["Elevation Worship","Worship from Elevation Church"],["Maverick City Music","Gospel-infused worship collective"],["Passion","Worship from the Passion student gatherings"],["Planetshakers","High-energy worship from Melbourne"],["Brandon Lake","Worship leader and songwriter"],["Forrest Frank","Feel-good Christian pop"]];
/* modern hymn writers and singers: [artist, description] */
const MHYMN=[["Keith & Kristyn Getty","\"In Christ Alone\" and new hymns for the church"],["CityAlight","Simple, rich hymns from Sydney"],["Sovereign Grace Music","Old hymns and new, sung by the church"],["Shane & Shane","Psalms and hymns in a modern style"],["Matt Boswell","Modern hymn writer and pastor"],["Matt Papa","Modern hymn writer"],["Fernando Ortega","Quiet arrangements of classic hymns"],["Anchor Hymns","Hymns for the gathered church"],["High Street Hymns","Old hymns with new tunes"],["Stillcreek","Singable, Bible-rooted songs"]];
const aKey=n=>"radio:a-"+n.toLowerCase().replace(/[^a-z0-9]+/g,"-");
const HNOTE={"Christmas pop and rock":"Some of these play Christmas music all year. Others switch over from late November to early January.","Christmas Eve":"The King's College service airs at 3 p.m. in England, which is 10 a.m. Eastern. It's broadcast on BBC Radio 4 and many public radio stations.","Hymns":"Round-the-clock hymn stations. Each opens on TuneIn, which plays free in your browser.","Old hymns":"Traditional, instrumental and bluegrass hymns, plus programs on the stories behind them.","Modern hymns":"New hymns written for today's church. The artist buttons open Spotify or YouTube Music, where you tap Radio for nonstop hymns."};
const xmasSeason=()=>{const d=new Date(),m=d.getMonth();return m==10&&d.getDate()>=15||m==11||m==0&&d.getDate()<=6};
function radio(){const all=[...new Set(RADIO.map(r=>r[4]))],isX=g=>g.startsWith("Christmas"),XS=xmasSeason(),G3=XS?[...all.filter(isX),...all.filter(g=>!isX(g))]:[...all.filter(g=>!isX(g)),...all.filter(isX)];
$("#main").innerHTML=`<section class="band"><h2>Christian radio</h2><p>${RADIO.length} stations and ${ARTISTS.length+MHYMN.length} artist radios, from worship and hymns to hip-hop, Catholic and Orthodox. Each opens the station's own site to listen live.${XS?" It's Christmastime, so Christmas stations come first.":""}</p></section>
<div class="card list"><h3>Your favorites</h3><div data-strip="radio:">${stripHTML(["radio:"])}</div></div>
${G3.map(g=>`<div class="card list"><h3>${g}</h3>${HNOTE[g]?`<p class="mut" style="margin:0 2px 4px">${HNOTE[g]}</p>`:""}<div data-list="radio-${aSlug(g)}">${listHTML("radio-"+aSlug(g))}</div></div>`+(g=="Worship and praise"?`<div class="card list"><h3>Worship artist radio</h3><p class="mut" style="margin:0 2px 4px">Each opens the artist in Spotify or YouTube Music. Tap the artist's Radio there for nonstop music from them and similar artists.</p><div data-list="artists">${listHTML("artists")}</div></div>`:"")).join("")}
<div class="card list"><h3>Your stations</h3><div data-list="radio-custom">${listHTML("radio-custom")}</div>${addForm("radio","radio station")}</div>
<div class="card list"><a class="lk" href="https://tunein.com/search/?query=christian%20radio" target="_blank" rel="noopener"><span class="t"><b>Find more on TuneIn</b><span class="mut">Thousands of Christian stations worldwide</span></span>${EXT}</a></div>
<p class="mut" style="margin:0 4px 14px">Listening adds embers, up to 5 a day across radio, podcasts and Watch.</p>`}

/* =========================================================
   Watch: free Christmas movies, Christian movies and TV shows
   ========================================================= */
/* [id, title, description, official free link, section, group]. Checked December 2026. */
const WATCH=[
["threekings","The Chosen: The Three Kings","The Christmas episode of The Chosen, 1 hr","https://watch.thechosen.tv/video/cmxhsdlbk0eb3na4li5qkhkhd","xmas","The Christmas story"],
["nativity23","The Nativity Story (2023)","A short telling of the birth of Jesus, 45 min","https://tubitv.com/movies/100015401/the-nativity-story","xmas","The Christmas story"],
["nativity52","Nativity (1952)","A vintage telling of the first Christmas, 1 hr","https://tubitv.com/movies/569306/nativity","xmas","The Christmas story"],
["starbeth","The Star of Bethlehem (1956)","A 12-minute classic short","https://tubitv.com/movies/697575/the-star-of-bethlehem","xmas","The Christmas story"],
["josephmary","Joseph & Mary (2016)","The couple God chose to raise His Son, 1 hr 23 min","https://tubitv.com/movies/578266/joseph-mary","xmas","The Christmas story"],
["blacknativity","Black Nativity (2013)","A musical drama from the Langston Hughes play, 1 hr 33 min","https://tubitv.com/movies/625745/black-nativity","xmas","The Christmas story"],
["xmassnow","A Christmas Snow","An inspirational Christmas movie, 1 hr 25 min","https://www.youtube.com/watch?v=RdU54U31hVo","xmas","Christmas movies with faith"],
["leastxmas","The Least of These: A Christmas Story (2018)","Christmas drama, 1 hr 42 min","https://tubitv.com/movies/464341/the-least-of-these-a-christmas-story","xmas","Christmas movies with faith"],
["xmasprayer","A Christmas Prayer (2022)","Christmas drama, 1 hr 24 min","https://tubitv.com/movies/100030349/a-christmas-prayer","xmas","Christmas movies with faith"],
["perfectgift","The Perfect Gift (2009)","Christmas drama, 1 hr 29 min","https://tubitv.com/movies/465478/the-perfect-gift","xmas","Christmas movies with faith"],
["believe16","Believe (2016)","Christmas drama, 2 hr","https://tubitv.com/movies/530321/believe","xmas","Christmas movies with faith"],
["lilies","Christmas Lilies of the Field (1979)","A TV classic, 1 hr 38 min","https://tubitv.com/movies/457325/christmas-lilies-of-the-field","xmas","Christmas movies with faith"],
["tubixmas","Tubi: Holiday Faith","The full shelf of faith-filled holiday movies","https://tubitv.com/category/holiday_faith","xmas","More Christmas to watch"],
["jfxmas","Jesus Film: Christmas","Free Christmas films and clips, no account","https://www.jesusfilm.org/watch/christmas.html","xmas","More Christmas to watch"],
["jesus","JESUS","The film from Jesus Film Project, free with no account","https://www.jesusfilm.org/watch/jesus.html","movies","The life of Jesus"],
["gjohn","Life of Jesus (Gospel of John)","The Gospel of John as a feature film","https://www.jesusfilm.org/watch/life-of-jesus-gospel-of-john.html","movies","The life of Jesus"],
["magdalena","Magdalena","The story of Jesus through the eyes of Mary Magdalene","https://www.jesusfilm.org/watch/magdalena.html","movies","The life of Jesus"],
["greatest","The Greatest Story Ever Told (1965)","The Hollywood epic, 3 hr 20 min","https://tubitv.com/movies/304802/the-greatest-story-ever-told","movies","The life of Jesus"],
["kingofkings","The King of Kings (1927)","Cecil B. DeMille's silent classic, 2 hr 38 min","https://tubitv.com/movies/711084/the-king-of-kings","movies","The life of Jesus"],
["benhur59","Ben-Hur (1959)","The chariot-race classic with Charlton Heston, 3 hr 43 min","https://tubitv.com/movies/100028628/ben-hur","movies","Bible epics"],
["benhur16","Ben-Hur (2016)","The modern retelling, 2 hr 5 min","https://tubitv.com/movies/500274/ben-hur","movies","Bible epics"],
["quovadis","Quo Vadis (1951)","Christians in Nero's Rome, 2 hr 55 min","https://tubitv.com/movies/100021231/quo-vadis","movies","Bible epics"],
["tencom23","The Ten Commandments (1923)","Cecil B. DeMille's silent original, 2 hr 17 min","https://tubitv.com/movies/100013399/the-ten-commandments","movies","Bible epics"],
["davidgol","David and Goliath (1961)","The shepherd and the giant, 1 hr 13 min","https://tubitv.com/movies/466293/david-and-goliath","movies","Bible epics"],
["samson","Samson and Delilah (1984)","The strongest man and his weakness, 1 hr 40 min","https://tubitv.com/movies/615932/samson-and-delilah","movies","Bible epics"],
["hosea","Amazing Love: The Story of Hosea (2012)","A love that will not let go, 1 hr 21 min","https://tubitv.com/movies/448281/amazing-love-the-story-of-hosea","movies","Bible epics"],
["letters","Letters to God (2009)","A boy with cancer writes his prayers as letters, 1 hr 54 min","https://tubitv.com/movies/372434/letters-to-god","movies","Faith dramas"],
["ninety","90 Minutes in Heaven (2015)","Based on pastor Don Piper's book, 2 hr 2 min","https://tubitv.com/movies/605418/90-minutes-in-heaven","movies","Faith dramas"],
["sabina","Sabina","Sabina Wurmbrand forgives the Nazis who killed her family","https://watch.redeemtv.com/trailer/sabina-trailer","movies","Faith dramas"],
["timechanger","Time Changer (2002)","A Bible professor from 1890 visits our day, 1 hr 38 min","https://tubitv.com/movies/445085/time-changer","movies","Faith dramas"],
["alone","Alone Yet Not Alone (2012)","Faith on the colonial frontier, 1 hr 43 min","https://tubitv.com/movies/382397/alone-yet-not-alone","movies","Faith dramas"],
["compass","God's Compass (2016)","Family drama, 1 hr 44 min","https://tubitv.com/movies/436689/god-s-compass","movies","Faith dramas"],
["princess","Princess Cut (2015)","A farm girl's search for true love, 1 hr 37 min","https://tubitv.com/movies/445090/princess-cut","movies","Faith dramas"],
["summersnow","Summer Snow","Family drama","https://watch.redeemtv.com/trailer/summer-snow-trailer","movies","Faith dramas"],
["cslewis","The Life and Faith of C.S. Lewis (2005)","The man behind Narnia, 57 min","https://tubitv.com/movies/457674/the-life-and-faith-of-c-s-lewis","movies","True stories and documentaries"],
["gow","God of Wonders (2008)","Creation and its Creator, 1 hr 26 min","https://tubitv.com/movies/452964/god-of-wonders","movies","True stories and documentaries"],
["fragments","Fragments of Truth","How reliable are the New Testament manuscripts?","https://watch.redeemtv.com/trailer/fragments-of-truth-trailer","movies","True stories and documentaries"],
["beautiful","Many Beautiful Things","Artist and missionary Lilias Trotter","https://watch.redeemtv.com/trailer/many-beautiful-things-trailer","movies","True stories and documentaries"],
["staines","The Least of These: The Graham Staines Story","The missionary who served leprosy patients in India","https://watch.redeemtv.com/trailer/least-of-these-graham-staines-trailer","movies","True stories and documentaries"],
["pilgrim","The Pilgrim's Progress","John Bunyan's classic, animated, 1 hr 53 min","https://watch.redeemtv.com/trailer/pilgrim-s-progress-trailer","movies","Family movie night"],
["lion","Lion of Judah (2011)","Animated animals and the first Easter, 1 hr 28 min","https://tubitv.com/movies/448666/lion-of-judah","movies","Family movie night"],
["medallion","The Lost Medallion (2013)","A family adventure, 1 hr 39 min","https://tubitv.com/movies/446039/the-lost-medallion-the-adventures-of-billy-stone","movies","Family movie night"],
["jkids","The Story of Jesus for Children","The life of Jesus, told for kids","https://www.jesusfilm.org/watch/the-story-of-jesus-for-children.html","movies","Family movie night"],
["tubifaith","Tubi: Faith","Dozens more faith movies","https://tubitv.com/category/faith","movies","More movies to watch"],
["redeem","RedeemTV","2,000+ Christian titles, no ads","https://redeemtv.com/","movies","More movies to watch"],
["jfall","Jesus Film Project","Bible films in many languages, no account","https://www.jesusfilm.org/watch/","movies","More movies to watch"],
["chosen","The Chosen","The life of Jesus through the eyes of those who knew Him","https://watch.thechosen.tv/","shows","Jesus and the Bible"],
["nazareth","Jesus of Nazareth (1977)","The beloved miniseries","https://tubitv.com/series/3505/jesus-of-nazareth","shows","Jesus and the Bible"],
["biblecoll","The Bible Collection","Old and New Testament stories as dramas","https://watch.redeemtv.com/trailer/the-bible-collection-trailer","shows","Jesus and the Bible"],
["livingbible","The Living Bible Collection (1957)","Vintage Bible dramas","https://tubitv.com/series/3460/the-living-bible-collection","shows","Jesus and the Bible"],
["matthew","The Life of Jesus According to Matthew","The Gospel of Matthew as a series","https://tubitv.com/series/3871/the-life-of-jesus-according-to-matthew","shows","Jesus and the Bible"],
["acts","The Acts of the Apostles","The book of Acts on film, in four parts","https://www.jesusfilm.org/watch/lumo-acts-of-the-apostles.html","shows","Jesus and the Bible"],
["vindication","Vindication","A small-town detective and a faith-filled mystery every episode","https://watch.redeemtv.com/trailer/vindication-trailer","shows","Drama series"],
["suethomas","Sue Thomas: F.B.Eye","A deaf FBI agent and her hearing dog. Best for teens and up","https://watch.redeemtv.com/trailer/sue-thomas-f-b-eye-trailer","shows","Drama series"],
["encounter","The Encounter (2020)","Strangers meet Jesus in unexpected places","https://tubitv.com/series/300010093/the-encounter","shows","Drama series"],
["dthgospels","Drive Thru History: The Gospels","The life of Jesus at 50 ancient sites in Israel","https://tubitv.com/series/300005343/drive-thru-history","shows","Travel and history"],
["dthacts","Drive Thru History: Acts to Revelation","The early church, from Pentecost to Patmos","https://tubitv.com/series/300006470/drive-thru-history-acts-to-revelation","shows","Travel and history"],
["dthends","Drive Thru History: Ends of the Earth","How Christianity spread around the world","https://tubitv.com/series/300008930/drive-thru-history-ends-of-the-earth","shows","Travel and history"],
["superbook","Superbook","Chris, Joy and Gizmo travel into Bible stories. 68 free episodes","https://cbn.com/superbook/resources-for-kids-and-families","shows","Kids' shows"],
["torch","The Torchlighters","Animated heroes of the faith","https://tubitv.com/series/4075/the_torchlighters_heroes_of_the_faith","shows","Kids' shows"],
["owl","Owlegories","Animated owls learn about God from nature","https://watch.redeemtv.com/trailer/owlegories-trailer","shows","Kids' shows"],
["defrates","Ryan Defrates: Secret Agent","A boy spy, his mom and Bible lessons","https://watch.redeemtv.com/trailer/ryan-defrates-secret-agent-trailer","shows","Kids' shows"],
["tuis","The Tuis","Animated family series","https://watch.redeemtv.com/trailer/the-tuis-trailer","shows","Kids' shows"],
["tbn","TBN+","Live TV, teaching and shows. Choose the free plan","https://www.tbn.org/","shows","Christian TV networks"],
["cbn","CBN Family","The 700 Club, CBN News, Superbook and live channels","https://cbn.com/apps","shows","Christian TV networks"]];
const WSEC=[["xmas","Christmas"],["movies","Movies"],["shows","TV shows"]];
const WINTRO={xmas:"Free Christmas movies that keep Christ at the center.",movies:"Free Christian movies, from Bible epics to family movie night.",shows:"Free Christian TV: dramas, history, kids' shows and networks."};
const wWhere=u=>{const h=new URL(u).hostname;return /tubi/.test(h)?"Tubi":/redeemtv/.test(h)?"RedeemTV":/youtu/.test(h)?"YouTube":"Watch"};
const wSlug=(s,g)=>`watch-${s}-${aSlug(g)}`;
let wSec=null;
function watch(){if(!wSec)wSec=xmasSeason()?"xmas":"movies";const R=WATCH.filter(w=>w[4]==wSec),G=[...new Set(R.map(w=>w[5]))];
$("#main").innerHTML=`<section class="band"><h2>Watch</h2><p>${WINTRO[wSec]} Gather round the fire and press play.</p><div class="seg2" role="tablist" aria-label="What to watch">${WSEC.map(([k,l])=>`<button role="tab" data-ws="${k}" aria-selected="${k==wSec}">${l}</button>`).join("")}</div></section>
<div class="card list"><h3>Your favorites</h3><div data-strip="watch:">${stripHTML(["watch:"])}</div></div>
${G.map(g=>`<div class="card list"><h3>${g}</h3><div data-list="${wSlug(wSec,g)}">${listHTML(wSlug(wSec,g))}</div></div>`).join("")}
<div class="card list"><h3>Your videos</h3><div data-list="watch-custom">${listHTML("watch-custom")}</div>${addForm("watch","video")}</div>
<p class="mut" style="margin:0 4px 14px">Watching adds embers, up to 5 a day across Watch, podcasts and radio. Each button opens the official free source. Tubi and YouTube show ads. RedeemTV has no ads but asks for a free account: its links open on the trailer, then tap Watch Now. Free titles come and go, and some play only in the U.S. Check the rating before watching with children.</p>`;
$$("[data-ws]").forEach(b=>b.onclick=()=>{wSec=b.dataset.ws;watch();$("#main").scrollTop=0;$(`[data-ws="${wSec}"]`).focus({preventScroll:true})})}

/* =========================================================
   Favorites: tap the ember to keep something at the top
   ========================================================= */
if(!S.fav)S.fav=[];S.fav=S.fav.filter(k=>typeof k=="string"&&k);
const isFav=k=>S.fav.includes(k);
const favBtn=(k,label)=>`<button class="fav" data-fav="${esc(k)}" aria-pressed="${isFav(k)}" aria-label="Favorite: ${esc(label||k)}" title="Favorite">${glyph()}</button>`;
const ITEMS={};
RADIO.forEach(([id,n,s2,u])=>ITEMS["radio:"+id]={n,s:s2,links:[["Listen",u]],earn:"pod"});
WATCH.forEach(([id,n,d,u])=>ITEMS["watch:"+id]={n,s:d,links:[[wWhere(u),u]],earn:"watch"});
[...ARTISTS,...MHYMN].forEach(([n,d])=>ITEMS[aKey(n)]={n:n+" Radio",s:d,links:[["Spotify",`https://open.spotify.com/search/${encodeURIComponent(n)}`],["YouTube",`https://music.youtube.com/search?q=${encodeURIComponent(n+" radio")}`]],earn:"pod"});
FEAT.forEach(([n,w,a,sp])=>ITEMS["pod:"+n]={n,s:w,links:[["Apple",a],["Spotify",sp]],earn:"pod"});
PODCATS.forEach(([t,,ps])=>ps.forEach(([n,h])=>{if(!ITEMS["pod:"+n])ITEMS["pod:"+n]={n,s:h,links:podLinks(n),earn:"pod"}}));
Object.values(POD).flat().forEach(n=>{if(!ITEMS["pod:"+n])ITEMS["pod:"+n]={n,s:"Podcast",links:podLinks(n),earn:"pod"}});
DEVLINKS.forEach(([id,n,s2,u])=>ITEMS["dev:"+id]={n,s:s2,links:[["Read",u]],earn:"devo"});
PLANS.forEach((p,i)=>ITEMS["plan:"+i]={n:p[0],s:p[1],pill:p[2],act:()=>openPlan(i)});
BGV.forEach(([c,n])=>ITEMS["bg:"+c]={n,s:c,links:()=>[["Open",bgUrl(c)]],earn:"ch"});TRS.forEach(([c,n])=>ITEMS["tr:"+c]={n,s:"Free in Ember"});
COMM.forEach(([c,n,d])=>ITEMS["cm:"+c]={n,s:d,links:()=>[["Read",`https://biblehub.com/commentaries/${c}/${bhSlug(S.book)}/${S.ch}.htm`]],earn:"study"});
ITEMS["cm:ew"]={n:"Enduring Word (David Guzik)",s:"Modern, verse-by-verse and easy to follow",links:()=>[["Read",`https://enduringword.com/bible-commentary/${ewSlug(S.book)}-${S.ch}/`]],earn:"study"};
LIB.forEach(([a,,bks])=>bks.forEach(([sl,t,u])=>ITEMS["bk:"+sl]={n:t,s:a,links:[["Read",u]]}));

/* ---------- Add your own: paste a link ---------- */
if(!S.custom)S.custom=[];
const SEC={pod:{label:"podcast",verb:"Listen",earn:"pod"},radio:{label:"radio station",verb:"Listen",earn:"pod"},dev:{label:"devotional",verb:"Read",earn:"devo"},cm:{label:"commentary",verb:"Read",earn:"study"},bk:{label:"book",verb:"Read",earn:""},watch:{label:"video",verb:"Watch",earn:"watch"}};
const host=u=>{try{return new URL(u).hostname.replace(/^www\./,"")}catch(e){return u}};
function regCustom(c){ITEMS[`${c.sec}:c-${c.id}`]={n:c.n,s:host(c.u),links:[[SEC[c.sec].verb,c.u]],earn:SEC[c.sec].earn,custom:true}}
S.custom.forEach(regCustom);
const customKeys=sec=>S.custom.filter(c=>c.sec==sec).map(c=>`${sec}:c-${c.id}`);
function addForm(sec,label){return `<form class="addf" data-add="${sec}"><h4 class="ph">Add your own ${label}</h4><p class="mut" style="margin:0 2px 8px">Paste the link to any ${label} website and it appears in your list.</p>
<input name="u" type="text" inputmode="url" autocapitalize="off" autocorrect="off" spellcheck="false" placeholder="Paste a link, like https://…" aria-label="Link to the ${label}"><input name="n" placeholder="Name (optional)" aria-label="Name of the ${label}">
${SUGGEST_URL?`<label class="tog"><input type="checkbox" name="s" checked>Suggest it for everyone's Ember (sends only the link and name)</label>`:""}
<button class="btn ghost">Add ${label}</button><p class="mut am" aria-live="polite"></p></form>`}
document.addEventListener("submit",e=>{const f=e.target.closest("form[data-add]");if(!f)return;e.preventDefault();
const sec=f.dataset.add;let u=f.u.value.trim();if(u&&!/^https?:\/\//i.test(u))u="https://"+u;
try{const t=new URL(u);if(!t.hostname.includes("."))throw 0}catch(err){f.querySelector(".am").textContent="That doesn't look like a web link. Copy it from your browser's address bar and paste it here.";return}
const c={id:Date.now().toString(36),sec,n:f.n.value.trim()||host(u),u};S.custom.push(c);regCustom(c);save();
if(SUGGEST_URL&&f.s&&f.s.checked){fetch(SUGGEST_URL,{method:"POST",headers:{"Content-Type":"application/json",Accept:"application/json"},body:JSON.stringify({section:SEC[sec].label,name:c.n,link:u,_subject:`Ember suggestion: ${c.n}`})}).catch(()=>{})}
f.reset();renderLists();toast(`Added ${c.n} to your ${SEC[sec].label}s.`)});

/* ---------- Lists: favorites always first ---------- */
const LISTS={
bg:()=>BGV.map(v=>"bg:"+v[0]),
cm:()=>["cm:ew",...COMM.filter(c=>!c[3]||isNT()).map(c=>"cm:"+c[0]),...customKeys("cm")],
plans:()=>PLANS.map((p,i)=>"plan:"+i),
podfeat:()=>FEAT.map(f=>"pod:"+f[0]),
...Object.fromEntries(PODCATS.map(([t,,ps])=>["pc-"+aSlug(t),()=>ps.map(p=>"pod:"+p[0])])),podtrad:()=>POD[S.denom].map(n=>"pod:"+n),
artists:()=>ARTISTS.map(a=>aKey(a[0]))};
[...new Set(DEVLINKS.map(d=>d[4]))].forEach(g=>LISTS["dev-"+aSlug(g)]=()=>DEVLINKS.filter(d=>d[4]==g).map(d=>"dev:"+d[0]));
[...new Set(RADIO.map(r=>r[4]))].forEach(g=>LISTS["radio-"+aSlug(g)]=()=>RADIO.filter(r=>r[4]==g).map(r=>"radio:"+r[0]));
LISTS["radio-modern-hymns"]=()=>[...RADIO.filter(r=>r[4]=="Modern hymns").map(r=>"radio:"+r[0]),...MHYMN.map(m=>aKey(m[0]))];
LIB.forEach(([a,,bks])=>LISTS["bk-"+aSlug(a)]=()=>bks.map(b=>"bk:"+b[0]));
WATCH.forEach(w=>{const k=wSlug(w[4],w[5]);if(!LISTS[k])LISTS[k]=()=>WATCH.filter(x=>x[4]==w[4]&&x[5]==w[5]).map(x=>"watch:"+x[0])});
["pod","radio","dev","bk","watch"].forEach(sec=>LISTS[sec+"-custom"]=()=>customKeys(sec));
const favFirst=ks=>[...ks.filter(isFav),...ks.filter(k=>!isFav(k))];
function listHTML(id){const ks=LISTS[id]?LISTS[id]():[];if(!ks.length&&id.endsWith("-custom"))return`<p class="mut" style="margin:4px 2px 10px">Nothing added yet.</p>`;return favFirst(ks).map(podRow).join("")}

/* ---------- Favorites ---------- */
function podRow(k){const it=ITEMS[k];if(!it)return"";const L=typeof it.links=="function"?it.links():(it.links||[]);
const main=it.act?`<button class="pl" data-act="${esc(k)}"><span class="t"><b>${esc(it.n)}</b><span class="mut">${esc(it.s)}</span></span>${it.pill?`<span class="pill">${esc(it.pill)}</span>`:""}</button>`:`<span class="t"><b>${esc(it.n)}</b><span class="mut">${esc(it.s)}</span></span>`;
return `<div class="h fp${it.act?" prow":""}" data-k="${esc(k)}">${main}${favBtn(k,it.n)}${L.length?`<span class="pb">${L.map(([l,u])=>`<a class="pill" href="${esc(u)}" target="_blank" rel="noopener" ${it.earn?`data-earn="${it.earn}"`:""} aria-label="${esc(it.n)}: ${l}">${l}</a>`).join("")}</span>`:""}${it.custom?`<button class="rm" data-rm="${esc(k)}" aria-label="Remove ${esc(it.n)}" title="Remove">×</button>`:""}</div>`}
function stripHTML(prefixes){const ks=S.fav.filter(k=>prefixes.some(p=>k.startsWith(p))&&ITEMS[k]);
if(!ks.length)return `<p class="mut" style="margin:4px 2px 12px">Tap the ember <span class="inl">${glyph()}</span> beside anything to keep it here and at the top of its list.</p>`;
return ks.map(podRow).join("")}
function renderLists(){$$("[data-list]").forEach(el=>{el.innerHTML=listHTML(el.dataset.list)});
$$("[data-strip]").forEach(el=>{const t=el.dataset.strip;el.innerHTML=t=="bgchips"?bgChips():t=="cmchips"?commChips():stripHTML(t.split(","))});const tr=$("#tr");if(tr)tr.innerHTML=trOptions()}
function toggleFav(k,src,quiet){if(!k)return;const on=!isFav(k);
const box=src&&src.closest("[data-list],[data-strip]"),lid=box&&box.dataset.list,y0=src?src.getBoundingClientRect().top:0;
S.fav=on?[...S.fav,k]:S.fav.filter(x=>x!=k);save();renderLists();
/* keep the same item where the finger is, so a second tap undoes it */
if(src){const sel=`.fav[data-fav="${CSS.escape(k)}"]`,again=(lid&&$(`[data-list="${lid}"] ${sel}`))||$$(sel).find(b=>!b.closest("[data-strip]"))||$(sel);
if(again){const m=$("#main");m.scrollTop+=again.getBoundingClientRect().top-y0;again.focus({preventScroll:true})}}
$$(".fav").forEach(b=>{if(b.dataset.fav==k){b.setAttribute("aria-pressed",on);if(on&&!RM.matches&&b.animate)b.animate([{transform:"scale(1)"},{transform:"scale(1.35)"},{transform:"scale(1)"}],{duration:350})}});
if(quiet)return;const it=ITEMS[k],nm=it?it.n:"It";toast(on?`${nm} moved to the top of its list.`:`${nm} is no longer a favorite.`,true,{label:"Undo",fn:()=>toggleFav(k,null,true)})}
/* one listener for favorites, shortcuts, removing, and links that earn embers */
document.addEventListener("click",e=>{
const f=e.target.closest(".fav");if(f){e.preventDefault();toggleFav(f.dataset.fav,f);return}
const rm=e.target.closest("[data-rm]");if(rm){const k=rm.dataset.rm,id=k.split(":c-")[1],it=ITEMS[k];S.custom=S.custom.filter(c=>c.id!=id);S.fav=S.fav.filter(x=>x!=k);delete ITEMS[k];save();renderLists();toast(`Removed ${it?it.n:"it"}.`,true);return}
const ac=e.target.closest("[data-act]");if(ac){const it=ITEMS[ac.dataset.act];if(it&&it.act)it.act();return}
const a=e.target.closest("a[data-earn]");if(!a)return;const k=a.dataset.earn;let res=null;
if(k=="pod"||k=="watch"){const g=extra("pod");if(g){res={g};toast(`+${g} embers. Enjoy ${k=="watch"?"the show":"listening"}.`)}}
else if(k=="devo")res=doMore("devo","devo");
else if(k=="study"){if(S.on.includes("study")&&!done("study"))res=toggle("study")}
else if(k=="ch"){const R=`${S.book} ${S.ch}`,rd=S.read[day()]||(S.read[day()]=[]);if(!done("bible")){res=toggle("bible");rd.push(R)}else if(!counted(R)){const g=extra("ch");rd.push(R);res=g?{g}:null}save()}
if(res)fx(a,res)});

/* =========================================================
   Router
   ========================================================= */
/* tab icons: simple line drawings, 24x24 */
const ICON={podcasts:'<rect x="9" y="2.5" width="6" height="11.5" rx="3"/><path d="M5.5 11a6.5 6.5 0 0 0 13 0"/><path d="M12 17.5V21M8.5 21h7"/>',today:'<path d="M12 3c1.6 3.6 6 5.6 6 11a6 6 0 0 1-12 0c0-3 1.8-5 3.4-6.6.3 2 1.4 3.1 2.6 3.1-1-3 0-5.5 0-7.5z"/>',
jar:'<path d="M8 3h8v3H8z"/><path d="M7.5 6h9c1.6 1 2.5 2.6 2.5 4.5V18a3 3 0 0 1-3 3H8a3 3 0 0 1-3-3v-7.5C5 8.6 5.9 7 7.5 6z"/><path d="M9 14.5a3 3 0 0 0 6 0"/>',
bible:'<path d="M6 3.5h11.5v14H7.5A1.5 1.5 0 0 0 6 19z"/><path d="M6 19a1.5 1.5 0 0 0 1.5 1.5h10v-3"/><path d="M11.75 6.5v7M9.25 9h5"/>',
devos:'<path d="M4 10h12v3.5A5.5 5.5 0 0 1 10.5 19h-1A5.5 5.5 0 0 1 4 13.5z"/><path d="M16 11.5h1.25a2.25 2.25 0 0 1 0 4.5H15.5"/><path d="M8 3.5c0 1.5 1 1.5 1 3M12 3.5c0 1.5 1 1.5 1 3"/>',
radio:'<rect x="3.5" y="9" width="17" height="11" rx="2.5"/><path d="M7 9l9.5-5"/><circle cx="8.5" cy="14.5" r="2"/><path d="M13.5 13h4M13.5 16h4"/>',
watch:'<rect x="3" y="5" width="18" height="12.5" rx="2.5"/><path d="M10.2 8.6v5.3l4.4-2.65z"/><path d="M8.5 20.5h7"/>',
grow:'<path d="M4.5 18h15l-1.6 3.2H6.1z"/><path d="M12.5 18c0-2.2-2.3-3.2-1.8-5.6.4-1.9 2.6-2.5 2.3-4.6"/><path d="M9.5 7.8c0-1.6 1.5-2.8 3.5-2.8s3.8 1.1 3.8 2.6c0 .9-.8 1.4-1.8 1.4h-4c-.9 0-1.5-.5-1.5-1.2z"/><path d="M3.8 12.7c0-1 1-1.8 2.4-1.8s2.6.8 2.6 1.8c0 .6-.5.9-1.2.9H5c-.7 0-1.2-.3-1.2-.9z"/><path d="M15.2 11.2c0-1 1.1-1.8 2.5-1.8s2.5.8 2.5 1.8c0 .6-.5.9-1.2.9h-2.6c-.7 0-1.2-.3-1.2-.9z"/>',
};
/* =========================================================
   Resources: commentaries and Pastor's Corner
   RES: [key, name, description, url or function, group, earn]
   ========================================================= */
const RES=[
["studylight","StudyLight.org commentaries","About 144 free commentaries for sermon and Bible study prep","https://www.studylight.org/commentaries/","Commentary libraries","study"],
["blb","Blue Letter Bible","Classic commentaries, word studies and cross-references","https://www.blueletterbible.org/","Commentary libraries","study"],
["preceptaustin","Precept Austin","Thousands of commentaries, sermons and articles for every book","https://www.preceptaustin.org/","Commentary libraries","study"],
["constable","Constable's Notes","Thomas Constable's expository notes on all 66 books","https://soniclight.com/","Commentary libraries","study"],
["utley","Free Bible Commentary","Bob Utley's study guide commentary, with audio and video","https://www.freebiblecommentary.org/","Commentary libraries","study"],
["bgcomm","Bible Gateway commentaries","Free commentaries alongside the Bible text","https://www.biblegateway.com/resources/commentaries/","Commentary libraries","study"],
["ccel","Christian Classics Ethereal Library","Calvin, Spurgeon, the church fathers and more","https://www.ccel.org/","Commentary libraries","study"],
["interlinear","Bible Hub interlinear",()=>`Greek or Hebrew, word by word, for ${S.book} ${S.ch}`,()=>`https://biblehub.com/interlinear/${bhSlug(S.book)}/${S.ch}.htm`,"Greek and Hebrew","study"],
["blbwords","Blue Letter Bible word studies","Strong's numbers, lexicons and every use of a word","https://www.blueletterbible.org/","Greek and Hebrew","study"],
["step","STEP Bible","Free original-language tools from Tyndale House, Cambridge","https://www.stepbible.org/","Greek and Hebrew","study"],
["netbible","NET Bible","Thousands of translators' notes on the Greek and Hebrew","https://netbible.org/","Greek and Hebrew","study"],
["rcl","Revised Common Lectionary","Sunday readings and the church year, from Vanderbilt Divinity Library","https://lectionary.library.vanderbilt.edu/","Sermon prep",""],
["maps","Bible maps","Every identifiable place in the Bible on a map, from OpenBible.info","https://www.openbible.info/geo/","Reference",""],
["eastons","Easton's Bible Dictionary","Nearly 4,000 entries on people, places and customs","https://www.biblestudytools.com/dictionaries/eastons-bible-dictionary/","Reference",""],
["dicts","More Bible dictionaries","Smith's, Baker's, Hitchcock's and more","https://www.biblestudytools.com/dictionaries/","Reference",""]];
RES.forEach(([k,n,d,u,,e])=>ITEMS["res:"+k]={n,get s(){return typeof d=="function"?d():d},links:()=>[["Open",typeof u=="function"?u():u]],earn:e});
[...new Set(RES.map(r=>r[4]))].forEach(g=>LISTS["res-"+aSlug(g)]=()=>RES.filter(r=>r[4]==g).map(r=>"res:"+r[0]));
const PG=[
["Write a sermon outline",["Study the passage first: observe, interpret, then read commentaries.","Write the main idea in one sentence. Everything else serves it.","Plan an introduction that raises the question the text answers.","Give two or three points that come from the text, each with an explanation, an illustration and an application.","Close by calling people to one clear response, then pray."],"Sermon prep"],
["Hospital visits",["Call ahead, check with the nurse's station, and wash your hands.","Keep visits to 10 or 15 minutes unless they ask you to stay.","Sit at eye level, listen, and let them lead the conversation.","Read a short psalm and ask before you pray. Pray briefly and specifically.","Respect privacy. Don't share medical details without permission."],"Pastoral care"],
["Funerals",["Meet the family soon. Listen to stories about the person who died.","Ask about faith, favorite Scriptures and songs, and any wishes.","Keep the service simple: welcome, Scripture, prayer, remembrance, a short message of hope, and benediction.","Speak honestly about grief and clearly about the hope of the resurrection.","Follow up with the family in the weeks and months that follow."],"Pastoral care"],
["Weddings",["Meet with the couple for premarital counseling before the date.","Learn the legal requirements for officiating where the wedding will be held.","Plan the order: processional, welcome, Scripture, message, vows, rings, pronouncement and recessional.","Lead the rehearsal so everyone knows where to stand and when to move.","Make sure the marriage license is signed and filed on time."],"Pastoral care"],
["Baptisms",["Meet with each person to hear their story of faith.","Explain what baptism means in your church's tradition.","Invite them to share a short testimony, live or recorded.","Plan the practical details: water, towels, changing area and safety.","Celebrate together, and connect them to a small group afterward."],"Pastoral care"],
["When to refer to a counselor",["Refer when someone talks about suicide or self-harm, abuse, addiction, or serious mental illness.","Refer when problems go beyond your training or the number of meetings you can give.","Keep a list of trusted local Christian counselors and other professionals.","Stay involved as their pastor. Referral is not abandonment.","In the US, anyone in crisis can call or text 988. In an emergency, call 911."],"Pastoral care"],
["Care for your own soul",["Read the Bible for your own soul, not only for sermons.","Keep a weekly day off and guard it like an appointment.","Have friends who know you as a person, not only as a pastor.","Meet regularly with a peer, mentor or counselor of your own.","Watch for warning signs of burnout: constant tiredness, cynicism and isolation. Tell someone early."],"Your own care"]];
const guideHTML=g=>`<details><summary>${g[0]}</summary><ul>${g[1].map(x=>`<li>${x}</li>`).join("")}</ul></details>`;
const resList=g=>`<div data-list="res-${aSlug(g)}">${listHTML("res-"+aSlug(g))}</div>`;
const resGuides=g=>PG.filter(x=>x[2]==g).sort((a,b)=>a[0].localeCompare(b[0])).map(guideHTML).join("");

/* =========================================================
   Emoji collection: 66 Bible emojis, one for each book of the Bible
   [id, emoji, name, Scripture, tier]   tier sets the price
   ========================================================= */
const ETIER=[,{n:"Seed",p:50},{n:"Flame",p:150},{n:"Torch",p:400},{n:"Beacon",p:1000},{n:"Glory",p:2500}];
const EMO=[
["dove","🕊️","The Spirit like a dove","Matthew 3:16",1],["rainbow","🌈","God's rainbow promise","Genesis 9:13",1],["bread","🍞","The bread of life","John 6:35",1],["fish","🐟","Five loaves and two fish","John 6:9",1],["sheep","🐑","The lost sheep","Luke 15:4",1],["candle","🕯️","The light of the world","Matthew 5:14",1],["seed","🌱","The mustard seed","Matthew 13:31",1],["vine","🍇","The true vine","John 15:5",1],["salt","🧂","The salt of the earth","Matthew 5:13",1],["water","💧","Living water","John 4:14",1],["star","⭐","The star of Bethlehem","Matthew 2:10",1],["lily","🌼","The lilies of the field","Matthew 6:28",1],["pray","🙏","Pray without ceasing","1 Thessalonians 5:17",1],["lamp","📖","A lamp to my feet","Psalm 119:105",1],["wheat","🌾","Ruth gleans in the fields","Ruth 2:2",1],["fisher","🎣","Fishers of people","Matthew 4:19",1],["honey","🍯","Sweeter than honey","Psalm 19:10",1],["fellow","🤝","The fellowship of believers","Acts 2:42",1],
["lion","🦁","Daniel in the lions' den","Daniel 6:22",2],["whale","🐋","Jonah and the great fish","Jonah 1:17",2],["ark","🚢","Noah's ark","Genesis 7:1",2],["bush","🔥","The burning bush","Exodus 3:2",2],["sea","🌊","The Red Sea parts","Exodus 14:21",2],["trumpet","🎺","The walls of Jericho","Joshua 6:20",2],["stone","🪨","Five smooth stones","1 Samuel 17:40",2],["hair","✂️","Samson's strength","Judges 16:19",2],["oil","🏺","The widow's oil","2 Kings 4:6",2],["raven","🐦","Ravens feed Elijah","1 Kings 17:6",2],["arrow","🏹","Jonathan's arrows","1 Samuel 20:36",2],["eagle","🦅","Wings like eagles","Isaiah 40:31",2],["coin","🪙","The widow's two coins","Mark 12:42",2],["wine","🍷","Water into wine","John 2:9",2],["boat","⛵","Jesus calms the storm","Mark 4:39",2],["tree","🌳","Zacchaeus climbs a tree","Luke 19:4",2],["rooster","🐓","The rooster crows","Luke 22:61",2],["basket","🧺","Twelve baskets left over","John 6:13",2],
["coat","🧥","Joseph's coat","Genesis 37:3",3],["ladder","🪜","Jacob's ladder","Genesis 28:12",3],["frog","🐸","The plagues of Egypt","Exodus 8:6",3],["serpent","🐍","The bronze serpent","Numbers 21:9",3],["law","📜","The Law at Mount Sinai","Exodus 20:1",3],["babel","🧱","The tower of Babel","Genesis 11:4",3],["psalm","🎶","The songs of David","Psalm 23:1",3],["whirl","🌪️","Elijah's whirlwind","2 Kings 2:11",3],["axe","🪓","The floating axe head","2 Kings 6:6",3],["chariot","🐎","Chariots of fire","2 Kings 6:17",3],["feet","🦶","Jesus washes feet","John 13:5",3],["supper","🍽️","The Last Supper","Luke 22:19",3],["wind","🌬️","The wind of Pentecost","Acts 2:2",3],["chains","⛓️","Paul and Silas set free","Acts 16:26",3],
["crown","👑","Esther, for such a time as this","Esther 4:14",4],["gift","🎁","The gifts of the Magi","Matthew 2:11",4],["angel","👼","Angels announce good news","Luke 2:10",4],["ring","💍","The prodigal son comes home","Luke 15:22",4],["key","🗝️","The keys of the kingdom","Matthew 16:19",4],["pearl","💎","The pearl of great price","Matthew 13:46",4],["shield","🛡️","The shield of faith","Ephesians 6:16",4],["sword","🗡️","The sword of the Spirit","Ephesians 6:17",4],["anchor","⚓","Hope, an anchor for the soul","Hebrews 6:19",4],["heart","❤️‍🔥","Hearts burning on the Emmaus road","Luke 24:32",4],
["cross","✝️","The cross","1 Corinthians 1:18",5],["risen","🌅","He is risen","Matthew 28:6",5],["temple","🏛️","Solomon's temple","1 Kings 6:14",5],["new","🦋","A new creation","2 Corinthians 5:17",5],["race","🏅","Run the race","Hebrews 12:1",5],["world","🌍","Go into all the world","Mark 16:15",5]];
const EM=Object.fromEntries(EMO.map(e=>[e[0],e]));
const ePrice=id=>ETIER[EM[id][4]].p;
if(!Array.isArray(S.owned))S.owned=[];if(S.burst===undefined)S.burst=true;
const badge=()=>S.badge&&EM[S.badge]&&S.owned.includes(S.badge)?EM[S.badge][1]:"";
/* owned emojis float up from the flame when a practice is lit */
function emojiBurst(el){if(!S.burst||!S.owned.length||!el||RM.matches||!el.animate)return;const r=el.getBoundingClientRect(),x=r.left+r.width/2,y=r.top+r.height/2;
const pool=S.badge&&S.owned.includes(S.badge)?[S.badge,...S.owned]:S.owned;
for(let i=0;i<4;i++){const e=document.createElement("span");e.className="eburst";e.textContent=EM[pool[Math.floor(Math.random()*pool.length)]][1];e.style.left=x+"px";e.style.top=y+"px";document.body.appendChild(e);
const dx=(Math.random()-.5)*160,dy=-80-Math.random()*90;e.animate([{transform:"translate(-50%,-50%) scale(.4)",opacity:0},{transform:`translate(calc(-50% + ${dx*.4}px),calc(-50% + ${dy*.5}px)) scale(1.2)`,opacity:1,offset:.35},{transform:`translate(calc(-50% + ${dx}px),calc(-50% + ${dy}px)) scale(.8)`,opacity:0}],{duration:1100+Math.random()*400,delay:i*90,easing:"cubic-bezier(.2,.7,.4,1)"}).onfinish=()=>e.remove()}}
function shopHTML(){const own=S.owned.length,b=balance();
return `<div class="card list" id="shop"><h3>Bible emoji collection</h3><p class="mut" style="margin:0 2px 8px">66 emojis, one for each book of the Bible. Buy them with embers, wear one as your badge, and watch your collection celebrate each time you light a practice. Trade in any emoji for its full price toward a pricier one.</p>
<p class="shopn"><b>${own} of 66 collected</b>${badge()?` <span class="mut">Badge: ${badge()}</span>`:""}</p>
${ETIER.slice(1).map((t,i)=>`<h4 class="gh">${t.n}: ${fmt(t.p)} embers each</h4><div class="egrid">${EMO.filter(e=>e[4]==i+1).map(e=>{const o=S.owned.includes(e[0]);return `<button class="emo ${o?"own":""} ${S.badge==e[0]&&o?"bdg":""}" data-emo="${e[0]}" aria-label="${esc(e[2])}, ${o?"owned":fmt(ePrice(e[0]))+" embers"}"><span class="ec">${e[1]}</span><span class="en">${o?(S.badge==e[0]?"Badge":"Owned"):fmt(ePrice(e[0]))}</span></button>`}).join("")}</div>`).join("")}
<label class="tog" style="margin-top:12px"><input type="checkbox" id="eburst" ${S.burst?"checked":""}>Celebrate with my emojis when I light a practice</label></div>`}
function emoSheet(id){const e=EM[id],o=S.owned.includes(id),p=ePrice(id),D=$("#dlg"),b=balance();
const trades=S.owned.filter(x=>ePrice(x)<p);
D.innerHTML=`<div class="esheet"><div class="ebig">${e[1]}</div><h2 class="serif">${esc(e[2])}</h2><p class="mut">${esc(e[3])} · ${ETIER[e[4]].n} · ${fmt(p)} embers</p></div>
${o?`<div class="row"><button class="btn" id="ebdg">${S.badge==id?"Remove as my badge":"Wear as my badge"}</button><button class="btn ghost" id="ex">Close</button></div>`
:`<div class="row" style="flex-wrap:wrap"><button class="btn" id="ebuy" ${b<p?"disabled":""}>Buy for ${fmt(p)} embers</button><button class="btn ghost" id="ex">Close</button></div>
${b<p?`<p class="mut">${fmt(p-b)} more embers to buy it outright.</p>`:""}
${trades.length?`<h3 class="sub">Or trade up</h3><p class="mut" style="margin-top:0">Give an emoji you own and get its full price back toward this one.</p><div class="egrid">${trades.map(x=>{const c=p-ePrice(x);return `<button class="emo" data-trade="${x}" ${b<c?"disabled":""} aria-label="Trade ${esc(EM[x][2])} and pay ${fmt(c)} embers"><span class="ec">${EM[x][1]}</span><span class="en">+${fmt(c)}</span></button>`}).join("")}</div>`:""}`}
<p class="mut" id="em" aria-live="polite"></p>`;D.showModal();
$("#ex").onclick=()=>D.close();
if(o)$("#ebdg").onclick=()=>{S.badge=S.badge==id?"":id;save();D.close();toast(S.badge?`${e[1]} is now your badge.`:"Badge removed.");refreshShop()};
else{$("#ebuy").onclick=()=>{if(balance()<p)return;S.spent+=p;S.owned.push(id);gc("emoji-buy");if(!S.badge)S.badge=id;save();D.close();chip();toast(`${e[1]} ${e[2]} is yours!`);rewards();refreshShop()};
$$("[data-trade]").forEach(t=>t.onclick=()=>{const x=t.dataset.trade,c=p-ePrice(x);if(balance()<c)return;S.spent+=c;gc("emoji-trade");S.owned=S.owned.filter(y=>y!=x);S.owned.push(id);if(S.badge==x||!S.badge)S.badge=id;save();D.close();chip();toast(`Traded ${EM[x][1]} for ${e[1]} ${e[2]}.`);rewards();refreshShop()})}}
function refreshShop(){if(tab=="jar"){const y=$("#main").scrollTop;jar();$("#main").scrollTop=y}else if(tab=="today")go("today")}
function bindShop(){$$("[data-emo]").forEach(b=>b.onclick=()=>emoSheet(b.dataset.emo));const c=$("#eburst");if(c)c.onchange=()=>{S.burst=c.checked;save()}}

/* =========================================================
   Achievements: little emojis earned automatically
   ========================================================= */
if(!S.ach)S.ach={};if(!S.fruit)S.fruit={};if(!S.jr)S.jr={};if(!Array.isArray(S.pgoals))S.pgoals=[];
const totalEarned=()=>Object.values(S.earn).reduce((a,e)=>a+sum(e),0);
const totalLit=()=>Object.values(S.log).reduce((a,l)=>a+l.length,0);
const jrCount=()=>Object.values(S.jr).filter(x=>x&&x.t&&x.t.trim()).length;
const fruitDays=()=>Object.values(S.fruit).filter(a=>a.length>=9).length;
const shareDays=()=>Object.values(S.earn).filter(e=>"share" in e).length;
const goalsDone=()=>S.pgoals.filter(g=>g.done).length;
const ACH=[
["s3","🔥","Kindled","A 3-day streak",()=>S.best>=3],["s7","⭐","One week strong","A 7-day streak",()=>S.best>=7],["s14","🌟","Two weeks","A 14-day streak",()=>S.best>=14],["s30","🗓️","A month of faithfulness","A 30-day streak",()=>S.best>=30],["s50","🎖️","Fifty days","A 50-day streak",()=>S.best>=50],["s100","💯","One hundred days","A 100-day streak",()=>S.best>=100],["s365","🏆","A full year","A 365-day streak",()=>S.best>=365],
["p1","👣","First step","Light your first practice",()=>totalLit()>=1],["p50","💪","Fifty practices","Light 50 practices",()=>totalLit()>=50],["p250","🙌","Faithful in much","Light 250 practices",()=>totalLit()>=250],["p1000","🔆","A thousand lights","Light 1,000 practices",()=>totalLit()>=1000],
["e100","✨","First hundred","Earn 100 embers",()=>totalEarned()>=100],["e1000","💫","A thousand embers","Earn 1,000 embers",()=>totalEarned()>=1000],["e5000","🌠","Shooting star","Earn 5,000 embers",()=>totalEarned()>=5000],["e10000","☄️","Comet","Earn 10,000 embers",()=>totalEarned()>=10000],["e25000","🌌","Galaxy","Earn 25,000 embers",()=>totalEarned()>=25000],
["j1","✍️","First entry","Write your first journal entry",()=>jrCount()>=1],["j30","📔","Thirty pages","Write 30 journal entries",()=>jrCount()>=30],
["f9","🍎","Full harvest","Check all nine fruit of the Spirit in one day",()=>fruitDays()>=1],["f30","🌳","Good tree","Check all nine fruit on 30 days",()=>fruitDays()>=30],
["sh1","📣","Spark spreader","Share Ember for the first time",()=>shareDays()>=1],["sh10","📢","Fire starter","Share Ember on 10 different days",()=>shareDays()>=10],
["c1","🛍️","First treasure","Buy your first Bible emoji",()=>S.owned.length>=1],["c10","🎒","Collector","Own 10 Bible emojis",()=>S.owned.length>=10],["c66","🗃️","All 66 books","Own all 66 Bible emojis",()=>S.owned.length>=66],
["g1","🎯","Goal reached","Finish your first goal",()=>goalsDone()>=1],["g5","🧗","Mountain mover","Finish 5 goals",()=>goalsDone()>=5]];
function checkAch(quiet){const out=[];for(const [id,e,n,,ok] of ACH)if(!S.ach[id]&&ok()){S.ach[id]=day();out.push(`${e} Achievement: ${n}`)}if(out.length){save();if(!quiet)out.forEach(m=>toast(m))}return out.length}
const achRecent=n=>ACH.filter(a=>S.ach[a[0]]).sort((a,b)=>S.ach[b[0]].localeCompare(S.ach[a[0]])).slice(0,n);
function achHTML(){const got=ACH.filter(a=>S.ach[a[0]]).length;
return `<div class="card list" id="ach"><h3>Achievements</h3><p class="mut" style="margin:0 2px 8px">${got} of ${ACH.length} earned. They arrive on their own as you keep your fire lit.</p><div class="agrid">${ACH.map(([id,e,n,d])=>{const g=S.ach[id];return `<div class="ach ${g?"got":""}" title="${esc(n)}: ${esc(d)}"><span class="ae" aria-hidden="true">${g?e:"🔒"}</span><span class="an"><b>${esc(n)}</b><span class="mut">${esc(d)}</span></span></div>`}).join("")}</div></div>`}
function whoHTML(){const nm=S.name&&S.name.trim(),b=badge(),rec=achRecent(6);if(!nm&&!b&&!rec.length)return "";
return `<button class="who" id="who" aria-label="Your badge and achievements">${b?`<span class="wb">${b}</span>`:""}${nm?`<b>${esc(nm)}</b>`:""}${rec.length?`<span class="wa">${rec.map(a=>`<span title="${esc(a[2])}">${a[1]}</span>`).join("")}</span>`:""}</button>`}

/* =========================================================
   Fruit of the Spirit: Galatians 5:22-23
   ========================================================= */
const FRUIT=[["love","Love","Did I choose someone else's good?"],["joy","Joy","Did I notice God's goodness?"],["peace","Peace","Did I trust God with my worries?"],["patience","Patience","Did I wait well?"],["kindness","Kindness","Did I show care to someone?"],["goodness","Goodness","Did I do what was right?"],["faith","Faithfulness","Did I keep my word?"],["gentle","Gentleness","Did I answer softly?"],["self","Self-control","Did I say no to something I shouldn't do?"]];
function fruitHTML(){const f=S.fruit[day()]||[];return `<div class="card fruitc" id="fruit"><div class="fh"><h3>Fruit of the Spirit</h3><span class="mut" id="frn">${f.length} of 9</span></div>
<p class="mut" style="margin:0 2px 10px">Galatians 5:22-23. Tap each fruit you saw the Spirit grow in you today. Each one adds 2 embers.</p>
<div class="frg">${FRUIT.map(([k,n,q])=>`<button class="fr" data-fr="${k}" aria-pressed="${f.includes(k)}"><b>${n}</b><span>${q}</span></button>`).join("")}</div></div>`}
function bindFruit(){$$("[data-fr]").forEach(b=>b.onclick=()=>{const k=b.dataset.fr,a=S.fruit[day()]||(S.fruit[day()]=[]),i=a.indexOf(k);
if(i<0){a.push(k);gc("fruit-check");const g=earn("fr:"+k,2,false);b.setAttribute("aria-pressed","true");if(g){plus(b,g)}if(a.length==9)toast("All nine fruit today. What a harvest!")}else{a.splice(i,1);unearn("fr:"+k);b.setAttribute("aria-pressed","false")}
save();$("#frn").textContent=`${a.length} of 9`;rewards();chip()})}

/* =========================================================
   Journal: dated entries with a month calendar
   ========================================================= */
const JPROMPT=["What are three things you're grateful for today?","Where did you see God at work today?","What verse stayed with you, and why?","What are you carrying that you want to give to God?","Who could you encourage this week?","What is God teaching you in this season?","What prayer has God answered lately?","What do you want to remember about today?"];
let jSel=day(),jMon=day().slice(0,7);
function journalHTML(){return `<div class="card" id="jcal"></div><div class="card" id="jed"></div><div class="card list" id="jrec"></div>`}
function paintJournal(){const [y,m]=jMon.split("-").map(Number),first=new Date(y,m-1,1),days=new Date(y,m,0).getDate(),lead=first.getDay(),today=day();
const cells=[];for(let i=0;i<lead;i++)cells.push(`<span></span>`);
for(let d=1;d<=days;d++){const k=`${jMon}-${String(d).padStart(2,"0")}`,has=S.jr[k]&&S.jr[k].t,fut=k>today;
cells.push(`<button class="jd ${has?"has":""} ${k==jSel?"sel":""} ${k==today?"now":""}" data-jd="${k}" ${fut?"disabled":""} aria-label="${DT(k).toLocaleDateString(undefined,{month:"long",day:"numeric"})}${has?", has an entry":""}" aria-pressed="${k==jSel}">${d}</button>`)}
$("#jcal").innerHTML=`<div class="jh"><button class="nb" id="jp" aria-label="Previous month">${CHL}</button><h3>${first.toLocaleDateString(undefined,{month:"long",year:"numeric"})}</h3><button class="nb" id="jn" aria-label="Next month" ${jMon>=today.slice(0,7)?"disabled":""}>${CHR}</button></div>
<div class="jw">${["S","M","T","W","T","F","S"].map(d=>`<span>${d}</span>`).join("")}</div><div class="jg">${cells.join("")}</div>`;
const e=S.jr[jSel]||{},pr=JPROMPT[hash(jSel)%JPROMPT.length];
$("#jed").innerHTML=`<h3>${DT(jSel).toLocaleDateString(undefined,{weekday:"long",month:"long",day:"numeric",year:"numeric"})}</h3><p class="mut" style="margin:0 2px 8px">Prompt: ${pr}</p>
<textarea id="jt" rows="7" placeholder="Write anything: prayers, thanks, what God is teaching you." aria-label="Journal entry">${esc(e.t||"")}</textarea>
<div class="row" style="flex-wrap:wrap"><button class="btn" id="js">Save entry</button>${e.t?`<button class="btn ghost" id="jx">Delete entry</button>`:""}</div><p class="mut" id="jm" aria-live="polite">Your journal stays private on this phone.</p>`;
const L=Object.keys(S.jr).filter(k=>S.jr[k]&&S.jr[k].t).sort().reverse().slice(0,10);
$("#jrec").innerHTML=`<h3>Recent entries</h3>${L.length?L.map(k=>`<button class="jr" data-jd="${k}"><b>${DT(k).toLocaleDateString(undefined,{month:"short",day:"numeric",year:"numeric"})}</b><span class="mut">${esc(S.jr[k].t.slice(0,90))}${S.jr[k].t.length>90?"…":""}</span></button>`).join(""):`<p class="mut" style="margin:4px 2px">Your entries will show here. Start with today's prompt.</p>`}`;
$$("[data-jd]").forEach(b=>b.onclick=()=>{jSel=b.dataset.jd;jMon=jSel.slice(0,7);paintJournal();if(b.classList.contains("jr"))$("#jed").scrollIntoView({block:"start",behavior:"smooth"})});
$("#jp").onclick=()=>{const d=new Date(y,m-2,1);jMon=`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,"0")}`;paintJournal()};
$("#jn").onclick=()=>{const d=new Date(y,m,1);jMon=`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,"0")}`;paintJournal()};
$("#js").onclick=()=>{const t=$("#jt").value;if(!t.trim()){$("#jm").textContent="Write something first, then save.";$("#jt").focus();return}
S.jr[jSel]={t,at:Date.now()};save();gc("journal-save");let msg="Saved.";
if(jSel==day()&&S.on.includes("journal")&&!done("journal")){const r=mark("journal");if(r){fx($("#js"),r);msg="Saved. Gratitude journaling is lit for today."}}
checkAch();paintJournal();$("#jm").textContent=msg};
if($("#jx"))$("#jx").onclick=()=>{delete S.jr[jSel];save();paintJournal();toast("Entry deleted.")}}

/* =========================================================
   Goals: Ember tracks progress from the practices you light
   kind "p": light a practice n times by a date. kind "s": a checklist.
   ========================================================= */
const GTEMP=[["Read the Bible 30 days","p","bible",30,45],["Pray every day for 3 weeks","p","pray",21,21],["Go to church 4 Sundays in a row","p","sun",4,28],["Fast once a week for a month","p","fast",4,31],["Do 10 acts of kindness","p","kind",10,30],
["Read the four Gospels","s",["Matthew","Mark","Luke","John"],0,60],["Memorize 5 verses","s",["Verse 1","Verse 2","Verse 3","Verse 4","Verse 5"],0,60],["Share my faith with 3 friends","s",["Friend 1","Friend 2","Friend 3"],0,90]];
const gCount=g=>Object.entries(S.log).filter(([d,l])=>d>=g.start&&d<=(g.by||"9999")&&l.includes(g.p)).length;
const gProg=g=>g.kind=="p"?Math.min(g.n,gCount(g)):g.steps.filter(s=>s.d).length;
const gTot=g=>g.kind=="p"?g.n:g.steps.length;
function checkGoals(){let n=0;for(const g of S.pgoals)if(!g.done&&gProg(g)>=gTot(g)){g.done=day();n++;earn("pg:"+g.id,50,false);toast(`🎯 Goal reached: ${g.t}. +50 embers`)}if(n){save();chip();checkAch()}}
const gLeft=g=>{if(!g.by)return "";const n=Math.round((DT(g.by)-DT(day()))/864e5);return n<0?"Past its date":n==0?"Due today":`${n} day${n==1?"":"s"} left`};
function gRow(g,mini){const p=gProg(g),t=gTot(g),pct=Math.round(p/t*100);
return `<div class="gl ${g.done?"done":""}"><div class="glh"><b>${esc(g.t)}</b><span class="mut">${g.done?"Reached":gLeft(g)}</span></div><div class="gbar" role="progressbar" aria-valuemin="0" aria-valuemax="${t}" aria-valuenow="${p}" aria-label="${esc(g.t)}"><span style="width:${pct}%"></span></div>
<p class="mut gls">${p} of ${t}${g.kind=="p"?` · counts each day you light ${esc(name(g.p))}`:""}</p>
${!mini&&g.kind=="s"?`<div class="gst">${g.steps.map((s,i)=>`<label class="tog"><input type="checkbox" data-gs="${g.id}:${i}" ${s.d?"checked":""}>${esc(s.t)}</label>`).join("")}</div>`:""}
${!mini?`<button class="btn ghost sm" data-gdel="${g.id}">Remove goal</button>`:""}</div>`}
function pgoalsToday(){const A=S.pgoals.filter(g=>!g.done);if(!A.length)return "";return `<div class="card list"><h3>Your goals</h3>${A.slice(0,3).map(g=>gRow(g,true)).join("")}<button class="btn ghost sm" onclick="go('grow','goals')">See all goals</button></div>`}
function goalsPageHTML(){const A=S.pgoals.filter(g=>!g.done),D=S.pgoals.filter(g=>g.done);
return `<div class="card"><h3>How Ember helps you reach your goals</h3><ul class="mut" style="margin:0;padding-left:20px"><li>Pick one clear goal with a finish date.</li><li>Tie it to a practice, and Ember counts your progress every time you light it.</li><li>See your progress on Today, so your goal stays in front of you.</li><li>Finish a goal to earn 50 embers and an achievement.</li></ul></div>
<div class="card list"><h3>Your goals</h3>${A.length?A.map(g=>gRow(g)).join(""):`<p class="mut" style="margin:4px 2px">No goals yet. Start with an idea below, or write your own.</p>`}</div>
<div class="card"><h3>Start a goal</h3><div class="gtemps">${GTEMP.map((t,i)=>`<button class="chip2" data-gt="${i}">${esc(t[0])}</button>`).join("")}</div>
<div class="gform"><label>Goal<input id="gt" placeholder="Read Proverbs this month"></label>
<label>How Ember tracks it<select id="gk"><option value="p">Count a practice I light</option><option value="s">A checklist of steps</option></select></label>
<label id="gpw">Practice<select id="gp">${HABITS.map(([id,n])=>`<option value="${id}">${esc(n)}</option>`).join("")}</select></label>
<label id="gnw">How many times<input id="gn" type="number" min="1" value="30" inputmode="numeric"></label>
<label id="gsw" hidden>Steps, one per line<textarea id="gs" rows="4" placeholder="Matthew&#10;Mark&#10;Luke&#10;John"></textarea></label>
<label>Finish by<input id="gb" type="date" min="${day()}" value="${addD(day(),30)}"></label>
<button class="btn" id="gadd">Add goal</button><p class="mut" id="gm" aria-live="polite"></p></div></div>
${D.length?`<div class="card list"><h3>Goals reached</h3>${D.map(g=>gRow(g)).join("")}</div>`:""}`}
function bindGoals(){const sw=()=>{const s=$("#gk").value=="s";$("#gpw").hidden=s;$("#gnw").hidden=s;$("#gsw").hidden=!s};$("#gk").onchange=sw;
$$("[data-gt]").forEach(b=>b.onclick=()=>{const t=GTEMP[+b.dataset.gt];$("#gt").value=t[0];$("#gk").value=t[1];if(t[1]=="p"){$("#gp").value=t[2];$("#gn").value=t[3]}else $("#gs").value=t[2].join("\n");$("#gb").value=addD(day(),t[4]);sw();$("#gt").focus()});
$("#gadd").onclick=()=>{const t=$("#gt").value.trim(),k=$("#gk").value,by=$("#gb").value||"";if(!t){$("#gm").textContent="Name your goal first.";$("#gt").focus();return}
const g={id:Date.now().toString(36),t,kind:k,start:day(),by};
if(k=="p"){g.p=$("#gp").value;g.n=Math.max(1,+$("#gn").value||1);if(!S.on.includes(g.p)){S.on.push(g.p)}}
else{const st=$("#gs").value.split("\n").map(x=>x.trim()).filter(Boolean);if(!st.length){$("#gm").textContent="Add at least one step.";$("#gs").focus();return}g.steps=st.map(x=>({t:x,d:false}))}
S.pgoals.push(g);save();gc("goal-add");toast(k=="p"?`Goal added. Each day you light ${name(g.p)} on Today counts toward it.`:"Goal added. Check off each step as you go.");checkGoals();grow("goals")};
$$("[data-gs]").forEach(c=>c.onchange=()=>{const [id,i]=c.dataset.gs.split(":"),g=S.pgoals.find(x=>x.id==id);if(!g)return;g.steps[+i].d=c.checked;save();checkGoals();grow("goals")});
$$("[data-gdel]").forEach(b=>b.onclick=()=>{const g=S.pgoals.find(x=>x.id==b.dataset.gdel);if(!g)return;S.pgoals=S.pgoals.filter(x=>x!==g);save();toast("Goal removed.",false,{label:"Undo",fn:()=>{S.pgoals.push(g);save();grow("goals")}});grow("goals")})}

/* =========================================================
   Library: free and public-domain books, English and Spanish
   LIB2: [slug, title, author, category, language]
   ========================================================= */
const LIB2=[["king-james-version-1611","King James Version (1611)","Translated under King James I","Bibles","en"],["american-standard-version-1901","American Standard Version (1901)","ASV translation committee","Bibles","en"],["world-english-bible","World English Bible","Public-domain modern English","Bibles","en"],["young-s-literal-translation","Young's Literal Translation","Robert Young","Bibles","en"],["darby-bible","Darby Bible","John Nelson Darby","Bibles","en"],["douay-rheims-bible","Douay-Rheims Bible","Catholic English Bible","Bibles","en"],["geneva-bible-1599","Geneva Bible (1599)","The Bible of the Reformers","Bibles","en"],["wycliffe-bible","Wycliffe Bible","John Wycliffe","Bibles","en"],["tyndale-new-testament","Tyndale New Testament","William Tyndale","Bibles","en"],["webster-s-bible","Webster's Bible","Noah Webster","Bibles","en"],["weymouth-new-testament","Weymouth New Testament","Richard Francis Weymouth","Bibles","en"],["bible-in-basic-english","Bible in Basic English","S. H. Hooke","Bibles","en"],["commentary-on-the-whole-bible","Commentary on the Whole Bible","Matthew Henry","Commentaries","en"],["exposition-of-the-entire-bible","Exposition of the Entire Bible","John Gill","Commentaries","en"],["commentary-on-the-bible","Commentary on the Bible","Adam Clarke","Commentaries","en"],["notes-on-the-bible","Notes on the Bible","Albert Barnes","Commentaries","en"],["commentary-critical-and-explanatory","Commentary Critical and Explanatory","Jamieson, Fausset and Brown","Commentaries","en"],["calvin-s-commentaries","Calvin's Commentaries","John Calvin","Commentaries","en"],["explanatory-notes-on-the-whole-bible","Explanatory Notes on the Whole Bible","John Wesley","Commentaries","en"],["commentary-on-the-old-testament","Commentary on the Old Testament","Keil and Delitzsch","Commentaries","en"],["the-pulpit-commentary","The Pulpit Commentary","Spence and Exell","Commentaries","en"],["commentary-on-galatians","Commentary on Galatians","Martin Luther","Commentaries","en"],["expository-thoughts-on-the-gospels","Expository Thoughts on the Gospels","J. C. Ryle","Commentaries","en"],["word-studies-in-the-new-testament","Word Studies in the New Testament","Marvin Vincent","Commentaries","en"],["the-expositor-s-bible","The Expositor's Bible","W. Robertson Nicoll, editor","Commentaries","en"],["ellicott-s-commentary-for-english-reader","Ellicott's Commentary for English Readers","Charles Ellicott","Commentaries","en"],["cambridge-bible-for-schools-and-colleges","Cambridge Bible for Schools and Colleges","J. J. S. Perowne, editor","Commentaries","en"],["gnomon-of-the-new-testament","Gnomon of the New Testament","Johann Albrecht Bengel","Commentaries","en"],["poole-s-annotations","Poole's Annotations","Matthew Poole","Commentaries","en"],["commentary-on-romans","Commentary on Romans","Charles Hodge","Commentaries","en"],["daily-light-on-the-daily-path","Daily Light on the Daily Path","Samuel Bagster","Devotionals","en"],["streams-in-the-desert","Streams in the Desert","L. B. Cowman","Devotionals","en"],["daily-strength-for-daily-needs","Daily Strength for Daily Needs","Mary Wilder Tileston","Devotionals","en"],["golden-treasury","Golden Treasury","Carl Heinrich von Bogatzky","Devotionals","en"],["joy-and-strength","Joy and Strength","Mary Wilder Tileston","Devotionals","en"],["how-to-pray","How to Pray","R. A. Torrey","Prayer","en"],["the-power-of-prayer","The Power of Prayer","R. A. Torrey","Prayer","en"],["a-method-for-prayer","A Method for Prayer","Matthew Henry","Prayer","en"],["quiet-talks-on-prayer","Quiet Talks on Prayer","S. D. Gordon","Prayer","en"],["the-book-of-common-prayer-1662","The Book of Common Prayer (1662)","Church of England","Prayer","en"],["the-book-of-common-prayer-1928","The Book of Common Prayer (1928)","Episcopal Church","Prayer","en"],["lectures-on-prayer","Lectures on Prayer","Charles Finney","Prayer","en"],["the-ministry-of-intercession","The Ministry of Intercession","Andrew Murray","Prayer","en"],["the-prayer-life","The Prayer Life","Andrew Murray","Prayer","en"],["answers-to-prayer","Answers to Prayer","George Müller","Prayer","en"],["a-treatise-on-prayer","A Treatise on Prayer","John Bunyan","Prayer","en"],["a-serious-call-to-a-devout-and-holy-life","A Serious Call to a Devout and Holy Life","William Law","Christian living","en"],["holy-living","Holy Living","Jeremy Taylor","Christian living","en"],["holy-dying","Holy Dying","Jeremy Taylor","Christian living","en"],["introduction-to-the-devout-life","Introduction to the Devout Life","Francis de Sales","Christian living","en"],["the-life-of-god-in-the-soul-of-man","The Life of God in the Soul of Man","Henry Scougal","Christian living","en"],["the-rise-and-progress-of-religion-in-the","The Rise and Progress of Religion in the Soul","Philip Doddridge","Christian living","en"],["in-his-steps","In His Steps","Charles Sheldon","Christian living","en"],["holiness","Holiness","J. C. Ryle","Christian living","en"],["practical-religion","Practical Religion","J. C. Ryle","Christian living","en"],["abide-in-christ","Abide in Christ","Andrew Murray","Christian living","en"],["humility","Humility","Andrew Murray","Christian living","en"],["the-spirit-of-christ","The Spirit of Christ","Andrew Murray","Christian living","en"],["the-saints-everlasting-rest","The Saints' Everlasting Rest","Richard Baxter","Christian living","en"],["the-christian-directory","The Christian Directory","Richard Baxter","Christian living","en"],["secret-power","Secret Power","D. L. Moody","Christian living","en"],["the-way-to-god","The Way to God","D. L. Moody","Christian living","en"],["unspoken-sermons","Unspoken Sermons","George MacDonald","Christian living","en"],["the-greatest-thing-in-the-world","The Greatest Thing in the World","Henry Drummond","Christian living","en"],["quiet-talks-on-power","Quiet Talks on Power","S. D. Gordon","Christian living","en"],["the-person-and-work-of-the-holy-spirit","The Person and Work of the Holy Spirit","R. A. Torrey","Christian living","en"],["the-spirit-filled-life","The Spirit-Filled Life","John MacNeil","Christian living","en"],["pilgrim-s-progress-part-two","Pilgrim's Progress, Part Two","John Bunyan","Christian living","en"],["institutes-of-the-christian-religion","Institutes of the Christian Religion","John Calvin","Theology","en"],["the-bondage-of-the-will","The Bondage of the Will","Martin Luther","Theology","en"],["on-the-incarnation","On the Incarnation","Athanasius","Theology","en"],["cur-deus-homo-why-god-became-man","Cur Deus Homo (Why God Became Man)","Anselm","Theology","en"],["proslogion","Proslogion","Anselm","Theology","en"],["summa-theologica","Summa Theologica","Thomas Aquinas","Theology","en"],["systematic-theology","Systematic Theology","Charles Hodge","Theology","en"],["systematic-theology-2","Systematic Theology","A. H. Strong","Theology","en"],["a-body-of-divinity","A Body of Divinity","Thomas Watson","Theology","en"],["the-freedom-of-the-will","The Freedom of the Will","Jonathan Edwards","Theology","en"],["religious-affections","Religious Affections","Jonathan Edwards","Theology","en"],["the-death-of-death-in-the-death-of-chris","The Death of Death in the Death of Christ","John Owen","Theology","en"],["the-mortification-of-sin","The Mortification of Sin","John Owen","Theology","en"],["communion-with-god","Communion with God","John Owen","Theology","en"],["the-atonement","The Atonement","A. A. Hodge","Theology","en"],["outlines-of-theology","Outlines of Theology","A. A. Hodge","Theology","en"],["dogmatic-theology","Dogmatic Theology","William G. T. Shedd","Theology","en"],["lectures-in-systematic-theology-2","Systematic Theology","Robert Lewis Dabney","Theology","en"],["the-plan-of-salvation","The Plan of Salvation","B. B. Warfield","Theology","en"],["counterfeit-miracles","Counterfeit Miracles","B. B. Warfield","Theology","en"],["the-apostles-creed","The Apostles' Creed","Early church","Creeds and catechisms","en"],["the-nicene-creed","The Nicene Creed","Council of Nicaea","Creeds and catechisms","en"],["westminster-confession-of-faith","Westminster Confession of Faith","Westminster Assembly","Creeds and catechisms","en"],["westminster-shorter-catechism","Westminster Shorter Catechism","Westminster Assembly","Creeds and catechisms","en"],["westminster-larger-catechism","Westminster Larger Catechism","Westminster Assembly","Creeds and catechisms","en"],["heidelberg-catechism","Heidelberg Catechism","Ursinus and Olevianus","Creeds and catechisms","en"],["belgic-confession","Belgic Confession","Guido de Brès","Creeds and catechisms","en"],["canons-of-dort","Canons of Dort","Synod of Dort","Creeds and catechisms","en"],["augsburg-confession","Augsburg Confession","Philip Melanchthon","Creeds and catechisms","en"],["luther-s-small-catechism","Luther's Small Catechism","Martin Luther","Creeds and catechisms","en"],["luther-s-large-catechism","Luther's Large Catechism","Martin Luther","Creeds and catechisms","en"],["1689-london-baptist-confession","1689 London Baptist Confession","Particular Baptists","Creeds and catechisms","en"],["thirty-nine-articles","Thirty-Nine Articles","Church of England","Creeds and catechisms","en"],["baltimore-catechism","Baltimore Catechism","Catholic bishops of the US","Creeds and catechisms","en"],["the-philadelphia-confession","The Philadelphia Confession","Baptist churches","Creeds and catechisms","en"],["ecclesiastical-history","Ecclesiastical History","Eusebius","Church history","en"],["ecclesiastical-history-of-the-english-pe","Ecclesiastical History of the English People","Bede","Church history","en"],["foxe-s-book-of-martyrs","Foxe's Book of Martyrs","John Foxe","Church history","en"],["history-of-the-christian-church","History of the Christian Church","Philip Schaff","Church history","en"],["history-of-the-reformation-of-the-sixtee","History of the Reformation of the Sixteenth Century","J. H. Merle d'Aubigné","Church history","en"],["josephus-antiquities-of-the-jews","Josephus: Antiquities of the Jews","Flavius Josephus","Church history","en"],["josephus-the-wars-of-the-jews","Josephus: The Wars of the Jews","Flavius Josephus","Church history","en"],["a-short-history-of-the-christian-church","A Short History of the Christian Church","John W. Moncrief","Church history","en"],["the-didache","The Didache","Early church","Early church","en"],["the-apostolic-fathers","The Apostolic Fathers","Clement, Ignatius, Polycarp and others","Early church","en"],["first-apology","First Apology","Justin Martyr","Early church","en"],["against-heresies","Against Heresies","Irenaeus","Early church","en"],["confessions","Confessions","Augustine","Early church","en"],["city-of-god","City of God","Augustine","Early church","en"],["on-christian-doctrine","On Christian Doctrine","Augustine","Early church","en"],["enchiridion","Enchiridion","Augustine","Early church","en"],["homilies-on-matthew","Homilies on Matthew","John Chrysostom","Early church","en"],["on-the-priesthood","On the Priesthood","John Chrysostom","Early church","en"],["pastoral-care","Pastoral Care","Gregory the Great","Early church","en"],["the-consolation-of-philosophy","The Consolation of Philosophy","Boethius","Early church","en"],["letters","Letters","Jerome","Early church","en"],["on-the-holy-spirit","On the Holy Spirit","Basil the Great","Early church","en"],["the-life-of-antony","The Life of Antony","Athanasius","Early church","en"],["sayings-of-the-desert-fathers","Sayings of the Desert Fathers","Desert Fathers","Early church","en"],["the-interior-castle","The Interior Castle","Teresa of Ávila","Mystics and contemplatives","en"],["the-way-of-perfection","The Way of Perfection","Teresa of Ávila","Mystics and contemplatives","en"],["dark-night-of-the-soul","Dark Night of the Soul","John of the Cross","Mystics and contemplatives","en"],["ascent-of-mount-carmel","Ascent of Mount Carmel","John of the Cross","Mystics and contemplatives","en"],["revelations-of-divine-love","Revelations of Divine Love","Julian of Norwich","Mystics and contemplatives","en"],["on-loving-god","On Loving God","Bernard of Clairvaux","Mystics and contemplatives","en"],["the-cloud-of-unknowing","The Cloud of Unknowing","Anonymous","Mystics and contemplatives","en"],["the-little-flowers-of-st-francis","The Little Flowers of St. Francis","Francis of Assisi","Mystics and contemplatives","en"],["theologia-germanica","Theologia Germanica","Anonymous","Mystics and contemplatives","en"],["the-spiritual-guide","The Spiritual Guide","Miguel de Molinos","Mystics and contemplatives","en"],["abandonment-to-divine-providence","Abandonment to Divine Providence","Jean-Pierre de Caussade","Mystics and contemplatives","en"],["christian-perfection","Christian Perfection","François Fénelon","Mystics and contemplatives","en"],["a-short-and-easy-method-of-prayer","A Short and Easy Method of Prayer","Madame Guyon","Mystics and contemplatives","en"],["the-story-of-a-soul","The Story of a Soul","Thérèse of Lisieux","Mystics and contemplatives","en"],["the-practice-of-the-presence-of-god","The Practice of the Presence of God","Brother Lawrence","Mystics and contemplatives","en"],["the-bruised-reed","The Bruised Reed","Richard Sibbes","Puritans","en"],["precious-remedies-against-satan-s-device","Precious Remedies Against Satan's Devices","Thomas Brooks","Puritans","en"],["the-christian-in-complete-armour","The Christian in Complete Armour","William Gurnall","Puritans","en"],["the-mystery-of-providence","The Mystery of Providence","John Flavel","Puritans","en"],["keeping-the-heart","Keeping the Heart","John Flavel","Puritans","en"],["the-reformed-pastor","The Reformed Pastor","Richard Baxter","Puritans","en"],["a-call-to-the-unconverted","A Call to the Unconverted","Richard Baxter","Puritans","en"],["the-art-of-divine-contentment","The Art of Divine Contentment","Thomas Watson","Puritans","en"],["the-lord-s-prayer","The Lord's Prayer","Thomas Watson","Puritans","en"],["the-ten-commandments","The Ten Commandments","Thomas Watson","Puritans","en"],["a-divine-cordial","A Divine Cordial","Thomas Watson","Puritans","en"],["the-doctrine-of-repentance","The Doctrine of Repentance","Thomas Watson","Puritans","en"],["heaven-on-earth","Heaven on Earth","Thomas Brooks","Puritans","en"],["an-alarm-to-the-unconverted","An Alarm to the Unconverted","Joseph Alleine","Puritans","en"],["the-sinfulness-of-sin","The Sinfulness of Sin","Ralph Venning","Puritans","en"],["the-existence-and-attributes-of-god","The Existence and Attributes of God","Stephen Charnock","Puritans","en"],["grace-abounding-to-the-chief-of-sinners","Grace Abounding to the Chief of Sinners","John Bunyan","Puritans","en"],["the-holy-war","The Holy War","John Bunyan","Puritans","en"],["indwelling-sin","Indwelling Sin","John Owen","Puritans","en"],["the-glory-of-christ","The Glory of Christ","John Owen","Puritans","en"],["lectures-on-revivals-of-religion","Lectures on Revivals of Religion","Charles Finney","Revival and missions","en"],["a-narrative-of-surprising-conversions","A Narrative of Surprising Conversions","Jonathan Edwards","Revival and missions","en"],["sinners-in-the-hands-of-an-angry-god","Sinners in the Hands of an Angry God","Jonathan Edwards","Revival and missions","en"],["an-enquiry-into-the-obligations-of-chris","An Enquiry into the Obligations of Christians","William Carey","Revival and missions","en"],["china-s-spiritual-need-and-claims","China's Spiritual Need and Claims","J. Hudson Taylor","Revival and missions","en"],["how-to-bring-men-to-christ","How to Bring Men to Christ","R. A. Torrey","Revival and missions","en"],["words-to-winners-of-souls","Words to Winners of Souls","Horatius Bonar","Revival and missions","en"],["power-from-on-high","Power from on High","Charles Finney","Revival and missions","en"],["the-soul-winner","The Soul-Winner","C. H. Spurgeon","Revival and missions","en"],["lectures-to-my-students","Lectures to My Students","C. H. Spurgeon","Revival and missions","en"],["the-life-and-diary-of-david-brainerd","The Life and Diary of David Brainerd","Jonathan Edwards, editor","Biographies","en"],["the-autobiography-of-george-mller","The Autobiography of George Müller","George Müller","Biographies","en"],["memoirs-of-charles-finney","Memoirs of Charles Finney","Charles Finney","Biographies","en"],["the-journal-of-john-wesley","The Journal of John Wesley","John Wesley","Biographies","en"],["hudson-taylor-in-early-years","Hudson Taylor in Early Years","Howard and Geraldine Taylor","Biographies","en"],["a-memoir-of-adoniram-judson","A Memoir of Adoniram Judson","Francis Wayland","Biographies","en"],["the-life-of-william-carey","The Life of William Carey","George Smith","Biographies","en"],["memories-of-eighty-years","Memories of Eighty Years","Fanny Crosby","Biographies","en"],["the-life-of-d-l-moody","The Life of D. L. Moody","William R. Moody","Biographies","en"],["spurgeon-s-autobiography","Spurgeon's Autobiography","C. H. Spurgeon","Biographies","en"],["the-life-of-robert-murray-m-cheyne","The Life of Robert Murray M'Cheyne","Andrew Bonar","Biographies","en"],["narrative-of-sojourner-truth","Narrative of Sojourner Truth","Sojourner Truth","Biographies","en"],["mary-slessor-of-calabar","Mary Slessor of Calabar","W. P. Livingstone","Biographies","en"],["john-g-paton-missionary-to-the-new-hebri","John G. Paton, Missionary to the New Hebrides","John G. Paton","Biographies","en"],["olney-hymns","Olney Hymns","John Newton and William Cowper","Hymns and poetry","en"],["hymns-and-spiritual-songs","Hymns and Spiritual Songs","Isaac Watts","Hymns and poetry","en"],["the-psalms-of-david-imitated","The Psalms of David Imitated","Isaac Watts","Hymns and poetry","en"],["a-collection-of-hymns","A Collection of Hymns","John and Charles Wesley","Hymns and poetry","en"],["paradise-lost","Paradise Lost","John Milton","Hymns and poetry","en"],["paradise-regained","Paradise Regained","John Milton","Hymns and poetry","en"],["the-temple","The Temple","George Herbert","Hymns and poetry","en"],["holy-sonnets","Holy Sonnets","John Donne","Hymns and poetry","en"],["the-dream-of-the-rood","The Dream of the Rood","Anonymous","Hymns and poetry","en"],["the-divine-comedy","The Divine Comedy","Dante Alighieri","Hymns and poetry","en"],["hymns-of-fanny-crosby","Hymns of Fanny Crosby","Fanny Crosby","Hymns and poetry","en"],["gospel-hymns-nos-1-to-6","Gospel Hymns Nos. 1 to 6","Ira Sankey and P. P. Bliss","Hymns and poetry","en"],["orthodoxy","Orthodoxy","G. K. Chesterton","Apologetics","en"],["the-everlasting-man","The Everlasting Man","G. K. Chesterton","Apologetics","en"],["penses","Pensées","Blaise Pascal","Apologetics","en"],["evidences-of-christianity","Evidences of Christianity","William Paley","Apologetics","en"],["natural-theology","Natural Theology","William Paley","Apologetics","en"],["the-analogy-of-religion","The Analogy of Religion","Joseph Butler","Apologetics","en"],["christianity-and-liberalism","Christianity and Liberalism","J. Gresham Machen","Apologetics","en"],["the-origin-of-paul-s-religion","The Origin of Paul's Religion","J. Gresham Machen","Apologetics","en"],["the-fundamentals","The Fundamentals","R. A. Torrey and A. C. Dixon, editors","Apologetics","en"],["the-testimony-of-the-evangelists","The Testimony of the Evangelists","Simon Greenleaf","Apologetics","en"],["the-pilgrim-s-progress","The Pilgrim's Progress","John Bunyan","Stories and allegories","en"],["ben-hur","Ben-Hur","Lew Wallace","Stories and allegories","en"],["quo-vadis","Quo Vadis","Henryk Sienkiewicz","Stories and allegories","en"],["phantastes","Phantastes","George MacDonald","Stories and allegories","en"],["the-princess-and-the-goblin","The Princess and the Goblin","George MacDonald","Stories and allegories","en"],["at-the-back-of-the-north-wind","At the Back of the North Wind","George MacDonald","Stories and allegories","en"],["a-christmas-carol","A Christmas Carol","Charles Dickens","Stories and allegories","en"],["uncle-tom-s-cabin","Uncle Tom's Cabin","Harriet Beecher Stowe","Stories and allegories","en"],["the-other-wise-man","The Other Wise Man","Henry van Dyke","Stories and allegories","en"],["christie-s-old-organ","Christie's Old Organ","Mrs. O. F. Walton","Stories and allegories","en"],["jessica-s-first-prayer","Jessica's First Prayer","Hesba Stretton","Stories and allegories","en"],["the-man-who-was-thursday","The Man Who Was Thursday","G. K. Chesterton","Stories and allegories","en"],["stepping-heavenward","Stepping Heavenward","Elizabeth Prentiss","Stories and allegories","en"],["strong-s-exhaustive-concordance","Strong's Exhaustive Concordance","James Strong","Reference","en"],["cruden-s-complete-concordance","Cruden's Complete Concordance","Alexander Cruden","Reference","en"],["nave-s-topical-bible","Nave's Topical Bible","Orville Nave","Reference","en"],["torrey-s-new-topical-textbook","Torrey's New Topical Textbook","R. A. Torrey","Reference","en"],["smith-s-bible-dictionary","Smith's Bible Dictionary","William Smith","Reference","en"],["easton-s-bible-dictionary","Easton's Bible Dictionary","M. G. Easton","Reference","en"],["international-standard-bible-encyclopedi","International Standard Bible Encyclopedia (1915)","James Orr, editor","Reference","en"],["hitchcock-s-bible-names-dictionary","Hitchcock's Bible Names Dictionary","Roswell Hitchcock","Reference","en"],["thayer-s-greek-lexicon","Thayer's Greek Lexicon","Joseph Henry Thayer","Reference","en"],["gesenius-hebrew-lexicon","Gesenius' Hebrew Lexicon","Wilhelm Gesenius","Reference","en"],["treasury-of-scripture-knowledge","Treasury of Scripture Knowledge","R. A. Torrey","Reference","en"],["fausset-s-bible-dictionary","Fausset's Bible Dictionary","A. R. Fausset","Reference","en"],["manners-and-customs-of-the-bible","Manners and Customs of the Bible","James Freeman","Reference","en"],["hurlbut-s-story-of-the-bible","Hurlbut's Story of the Bible","Jesse Lyman Hurlbut","For kids","en"],["egermeier-s-bible-story-book","Egermeier's Bible Story Book","Elsie Egermeier","For kids","en"],["the-story-of-the-bible","The Story of the Bible","Charles Foster","For kids","en"],["line-upon-line","Line upon Line","Favell Lee Mortimer","For kids","en"],["peep-of-day","Peep of Day","Favell Lee Mortimer","For kids","en"],["divine-and-moral-songs-for-children","Divine and Moral Songs for Children","Isaac Watts","For kids","en"],["es-la-santa-biblia-reina-valera-1909","La Santa Biblia, Reina-Valera 1909","Casiodoro de Reina y Cipriano de Valera","En español","es"],["es-la-biblia-del-oso-1569","La Biblia del Oso (1569)","Casiodoro de Reina","En español","es"],["es-las-moradas-o-castillo-interior","Las moradas o castillo interior","Santa Teresa de Jesús","En español","es"],["es-camino-de-perfeccin","Camino de perfección","Santa Teresa de Jesús","En español","es"],["es-libro-de-la-vida","Libro de la vida","Santa Teresa de Jesús","En español","es"],["es-noche-oscura-del-alma","Noche oscura del alma","San Juan de la Cruz","En español","es"],["es-subida-del-monte-carmelo","Subida del Monte Carmelo","San Juan de la Cruz","En español","es"],["es-cntico-espiritual","Cántico espiritual","San Juan de la Cruz","En español","es"],["es-llama-de-amor-viva","Llama de amor viva","San Juan de la Cruz","En español","es"],["es-de-los-nombres-de-cristo","De los nombres de Cristo","Fray Luis de León","En español","es"],["es-la-perfecta-casada","La perfecta casada","Fray Luis de León","En español","es"],["es-gua-de-pecadores","Guía de pecadores","Fray Luis de Granada","En español","es"],["es-libro-de-la-oracin-y-meditacin","Libro de la oración y meditación","Fray Luis de Granada","En español","es"],["es-introduccin-del-smbolo-de-la-fe","Introducción del símbolo de la fe","Fray Luis de Granada","En español","es"],["es-imitacin-de-cristo","Imitación de Cristo","Tomás de Kempis","En español","es"],["es-ejercicios-espirituales","Ejercicios espirituales","San Ignacio de Loyola","En español","es"],["es-audi-filia","Audi, filia","San Juan de Ávila","En español","es"],["es-dilogo-de-doctrina-cristiana","Diálogo de doctrina cristiana","Juan de Valdés","En español","es"],["es-las-confesiones","Las confesiones","San Agustín","En español","es"],["es-la-ciudad-de-dios","La ciudad de Dios","San Agustín","En español","es"],["es-el-progreso-del-peregrino","El progreso del peregrino","Juan Bunyan","En español","es"],["es-introduccin-a-la-vida-devota","Introducción a la vida devota","San Francisco de Sales","En español","es"],["es-pensamientos","Pensamientos","Blaise Pascal","En español","es"],["es-institucin-de-la-religin-cristiana","Institución de la religión cristiana","Juan Calvino","En español","es"],["es-catecismo-de-heidelberg","Catecismo de Heidelberg","Ursino y Oleviano","En español","es"],["es-confesin-de-fe-de-westminster","Confesión de fe de Westminster","Asamblea de Westminster","En español","es"],["es-el-libro-de-los-mrtires","El libro de los mártires","John Foxe","En español","es"],["es-historia-de-la-iglesia","Historia de la Iglesia","Eusebio de Cesarea","En español","es"],["es-la-prctica-de-la-presencia-de-dios","La práctica de la presencia de Dios","Hermano Lorenzo","En español","es"]];
const IA=q=>`https://archive.org/search?query=${encodeURIComponent(q)}`,GBS=q=>`https://www.gutenberg.org/ebooks/search/?query=${encodeURIComponent(q)}`,OLS=q=>`https://openlibrary.org/search?q=${encodeURIComponent(q)}`;
LIB2.forEach(([sl,t,a,c,l])=>{const q=`${t} ${a.replace(/\(.*?\)|, editors?|various/g,"").trim()}`;ITEMS["lb:"+sl]={n:t,s:a+(l=="es"?" · Español":""),links:[["Find free",IA(q)],["Gutenberg",GBS(t)]]}});
const LCATS=[...new Set(LIB2.map(x=>x[3]))];
LCATS.forEach(c=>LISTS["lb-"+aSlug(c)]=()=>LIB2.filter(x=>x[3]==c).map(x=>"lb:"+x[0]));
const LALL=[...LIB.flatMap(([a,,bks])=>bks.map(([sl,t])=>({k:"bk:"+sl,t,a,c:"Classic authors",l:"en"}))),...LIB2.map(([sl,t,a,c,l])=>({k:"lb:"+sl,t,a,c,l}))];
const fold=s=>s.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g,"");
let libQ="",libL="all",lsT;
LISTS["lib-results"]=()=>{const w=fold(libQ).split(/\s+/).filter(Boolean);return LALL.filter(x=>(libL=="all"||x.l==libL)&&w.every(q=>fold(`${x.t} ${x.a} ${x.c}`).includes(q))).slice(0,60).map(x=>x.k)};
function libraryHTML(){const n=LALL.length;
return `<section class="band"><h2>Library</h2><p>${n} free Christian books in English and Spanish: Bibles, commentaries, devotionals, classics and reference. Tap the ember to save a favorite.</p>${devTabs()}</section>
<div class="card" id="lsearch"><label class="lsl" for="lq">Search the library</label><div class="lsr"><input id="lq" type="search" placeholder="Title, author or topic, like prayer or Spurgeon" value="${esc(libQ)}" autocomplete="off"></div>
<div class="chips2" role="radiogroup" aria-label="Language">${[["all","All"],["en","English"],["es","Español"]].map(([v,l])=>`<button class="chip2" role="radio" data-ll="${v}" aria-checked="${libL==v}">${l}</button>`).join("")}</div>
<div id="lres" aria-live="polite"></div></div>
<div class="card list"><h3>Your favorites</h3><div data-strip="bk:,lb:">${stripHTML(["bk:","lb:"])}</div></div>
<div class="card list"><h3>Browse by category</h3>
${LCATS.map(c=>`<details class="lcat"><summary>${esc(c)} <span class="mut">${LIB2.filter(x=>x[3]==c).length}</span></summary><div data-list="lb-${aSlug(c)}">${listHTML("lb-"+aSlug(c))}</div></details>`).join("")}
<details class="lcat"><summary>Classic authors <span class="mut">${LIB.reduce((a,x)=>a+x[2].length,0)}</span></summary>${LIB.map(([a,note])=>`<h4 class="gh">${esc(a)}</h4><p class="mut" style="margin:0 2px 4px">${esc(note)}</p><div data-list="bk-${aSlug(a)}">${listHTML("bk-"+aSlug(a))}</div>`).join("")}</details></div>
<div class="card list"><h3>Your books</h3><div data-list="bk-custom">${listHTML("bk-custom")}</div>${addForm("bk","book")}</div>
<div class="card"><h3>Search the world's free libraries</h3><p class="mut" style="margin:0 2px 8px">Millions more free books. Type a search above, then open it in any of these.</p><div class="row" style="flex-wrap:wrap" id="lext"></div></div>
<div class="card"><h3>Not free online</h3><p class="mut" style="margin:0">Most modern Christian books, like those by C. S. Lewis, Dietrich Bonhoeffer or Tim Keller, are still under copyright. Borrow them free from your public library, often through the Libby app.</p></div>
<p class="mut" style="margin:0 4px 14px">"Find free" searches the Internet Archive, which holds scans of almost every older book. Classic authors open on the Christian Classics Ethereal Library or Project Gutenberg.</p>`}
function paintLib(){const r=$("#lres"),q=libQ.trim();
if(!q){r.innerHTML=libL=="all"?"":`<p class="mut" style="margin:10px 2px 0">Showing ${libL=="es"?"Spanish":"English"} books. Type to search.</p>`+(libL=="es"?`<div data-list="lb-en-espa-ol">${listHTML("lb-en-espa-ol")}</div>`:"")}
else{const n=LISTS["lib-results"]().length;r.innerHTML=`<p class="mut" style="margin:10px 2px 4px">${n?`${n}${n==60?"+":""} match${n==1?"":"es"} in Ember's library`:`No matches in Ember's library. Try the world's free libraries below.`}</p><div data-list="lib-results">${listHTML("lib-results")}</div>`}
const qq=q||"Christian";$("#lext").innerHTML=[["Internet Archive",IA(qq)],["Project Gutenberg",GBS(qq)],["Open Library",OLS(qq)],["Christian Classics Ethereal Library","https://ccel.org/"]].map(([n,u])=>`<a class="btn ghost sm" href="${u}" target="_blank" rel="noopener">${n}</a>`).join("")}
function bindLib(){let t;$("#lq").oninput=e=>{clearTimeout(t);t=setTimeout(()=>{libQ=e.target.value;paintLib()},150);clearTimeout(lsT);lsT=setTimeout(()=>{if(libQ.trim())gc("library-search")},2000)};
$$("[data-ll]").forEach(b=>b.onclick=()=>{libL=b.dataset.ll;$$("[data-ll]").forEach(x=>x.setAttribute("aria-checked",x==b));paintLib()});paintLib()}

/* =========================================================
   Verse of the day: [id, label, group, references]
   Text loads from bible-api.com in the reader's chosen version and is cached.
   ========================================================= */
const VCATS=[
["uplifting","Uplifting","How you feel",["Psalm 118:24","Nehemiah 8:10","Zephaniah 3:17","Psalm 16:11","Lamentations 3:22-23","Romans 15:13","Psalm 30:5","Philippians 4:4","Psalm 34:8","Psalm 126:3"]],
["encouraging","Encouraging","How you feel",["Joshua 1:9","Deuteronomy 31:6","Isaiah 41:10","Romans 8:28","Philippians 1:6","2 Corinthians 4:16-17","Hebrews 10:23","Galatians 6:9","Psalm 27:14","Romans 8:31"]],
["strength","For strength","How you feel",["Isaiah 40:31","Philippians 4:13","Psalm 46:1","2 Corinthians 12:9","Psalm 28:7","Ephesians 6:10","Habakkuk 3:19","Psalm 73:26","Isaiah 40:29","1 Chronicles 16:11"]],
["hope","Hope","How you feel",["Jeremiah 29:11","Romans 5:5","Lamentations 3:24","Hebrews 6:19","Psalm 42:11","Romans 8:24-25","1 Peter 1:3","Psalm 62:5","Micah 7:7","Proverbs 23:18"]],
["peace","Peace","How you feel",["John 14:27","Philippians 4:6-7","Isaiah 26:3","Numbers 6:24-26","Colossians 3:15","John 16:33","Psalm 4:8","Romans 5:1","2 Thessalonians 3:16","Psalm 29:11"]],
["joy","Joy","How you feel",["John 15:11","James 1:2-3","Romans 14:17","Psalm 5:11","Isaiah 12:3","1 Peter 1:8","Habakkuk 3:17-18","Proverbs 17:22","Psalm 126:5","Psalm 16:11"]],
["thankful","Thankful","How you feel",["1 Thessalonians 5:16-18","Psalm 100:4","Psalm 107:1","Colossians 3:17","Psalm 9:1","Ephesians 5:20","2 Corinthians 9:15","Psalm 136:1","Hebrews 12:28","James 1:17"]],
["anxious","For the anxious","When life is hard",["1 Peter 5:7","Matthew 6:34","Philippians 4:6-7","Psalm 94:19","Psalm 55:22","Matthew 6:25-26","Isaiah 41:13","John 14:1","Proverbs 12:25","Psalm 139:23-24"]],
["afraid","For the afraid","When life is hard",["Psalm 27:1","2 Timothy 1:7","Psalm 23:4","Isaiah 43:1","Psalm 56:3-4","Psalm 34:4","Romans 8:15","1 John 4:18","Deuteronomy 31:8","Isaiah 41:10"]],
["tired","For the tired","When life is hard",["Matthew 11:28-30","Isaiah 40:29","Psalm 23:1-3","Galatians 6:9","Psalm 127:2","Jeremiah 31:25","Exodus 33:14","Psalm 62:1","2 Corinthians 4:16","Mark 6:31"]],
["grieving","For the grieving","When life is hard",["Psalm 34:18","Matthew 5:4","Revelation 21:4","John 11:25","1 Thessalonians 4:13-14","Psalm 147:3","2 Corinthians 1:3-4","John 14:1-3","Isaiah 53:4","Psalm 30:5"]],
["lonely","For the lonely","When life is hard",["Deuteronomy 31:6","Psalm 68:6","Matthew 28:20","Hebrews 13:5","Psalm 25:16","Isaiah 43:2","John 14:18","Psalm 139:7-10","Romans 8:38-39","Psalm 27:10"]],
["sick","For the sick","When life is hard",["James 5:14-15","Psalm 41:3","Jeremiah 17:14","Psalm 103:2-3","3 John 1:2","Isaiah 53:5","Psalm 73:26","2 Corinthians 4:16-18","Psalm 6:2","Exodus 15:26"]],
["waiting","For the waiting","When life is hard",["Psalm 27:14","Isaiah 40:31","Lamentations 3:25-26","Psalm 37:7","Habakkuk 2:3","Psalm 130:5","Micah 7:7","Romans 8:25","Psalm 40:1","James 5:7-8"]],
["temptation","Facing temptation","When life is hard",["1 Corinthians 10:13","James 4:7","Hebrews 4:15-16","Matthew 26:41","James 1:12","Psalm 119:11","Galatians 5:16","Hebrews 2:18","2 Peter 2:9","Romans 6:14"]],
["wisdom","Seeking wisdom","When life is hard",["James 1:5","Proverbs 3:5-6","Psalm 32:8","Proverbs 2:6","Isaiah 30:21","Proverbs 16:9","Psalm 119:105","Proverbs 9:10","Proverbs 19:21","Colossians 3:16"]],
["forgiveness","Forgiveness","When life is hard",["1 John 1:9","Ephesians 4:32","Colossians 3:13","Psalm 103:12","Matthew 6:14-15","Isaiah 1:18","Micah 7:18-19","Luke 6:37","Acts 3:19","Romans 8:1"]],
["children","For children","Who you are",["Matthew 19:14","1 Timothy 4:12","Ephesians 6:1-3","Psalm 139:14","Proverbs 3:5","Psalm 56:3","Luke 2:52","John 3:16","1 John 4:19","Colossians 3:20"]],
["young","For the young","Who you are",["1 Timothy 4:12","Ecclesiastes 12:1","Psalm 119:9","2 Timothy 2:22","Lamentations 3:27","Proverbs 20:29","Titus 2:6-7","Jeremiah 1:7","1 John 2:14","Proverbs 3:1-2"]],
["students","For students","Who you are",["Proverbs 1:7","Colossians 3:23","James 1:5","Proverbs 4:7","2 Timothy 2:15","Daniel 1:17","Proverbs 18:15","Proverbs 16:3","Psalm 90:12","Philippians 4:13"]],
["old","For the elderly","Who you are",["Isaiah 46:4","Psalm 71:18","Psalm 92:14","Proverbs 16:31","2 Corinthians 4:16","Psalm 71:9","Job 12:12","Titus 2:2-3","Psalm 90:12","Isaiah 40:31"]],
["husbands","For husbands","Who you are",["Ephesians 5:25","Ephesians 5:28","Colossians 3:19","1 Peter 3:7","Proverbs 18:22","Ecclesiastes 9:9","1 Corinthians 13:4-7","Proverbs 5:18","Mark 10:9","Ecclesiastes 4:12"]],
["wives","For wives","Who you are",["Proverbs 31:10-12","Proverbs 31:25-26","Ephesians 5:33","Titus 2:4-5","1 Peter 3:3-4","Proverbs 31:30","1 Corinthians 13:4-7","Colossians 3:18","Ruth 1:16","Proverbs 14:1"]],
["parents","For parents","Who you are",["Proverbs 22:6","Deuteronomy 6:6-7","Ephesians 6:4","Psalm 127:3","Colossians 3:21","Isaiah 54:13","3 John 1:4","Psalm 103:13","Proverbs 29:17","Joshua 24:15"]],
["friends","For friends","Who you are",["Proverbs 17:17","John 15:13","Proverbs 27:17","Ecclesiastes 4:9-10","Proverbs 18:24","Romans 12:10","1 Thessalonians 5:11","Proverbs 27:9","Galatians 6:2","Philippians 1:3"]],
["employees","For employees","Who you are",["Colossians 3:23-24","Proverbs 22:29","Proverbs 12:24","Ecclesiastes 9:10","1 Corinthians 10:31","Proverbs 16:3","Proverbs 14:23","Psalm 90:17","Matthew 5:16","Proverbs 10:4"]],
["employers","For employers","Who you are",["Colossians 4:1","Ephesians 6:9","James 5:4","Leviticus 19:13","Proverbs 3:27","Deuteronomy 24:14-15","Micah 6:8","Luke 6:31","Philippians 2:3-4","Proverbs 11:1"]],
["leaders","For leaders","Who you are",["Mark 10:43-45","Proverbs 11:14","1 Peter 5:2-3","Proverbs 29:2","Exodus 18:21","Romans 12:8","James 3:1","2 Samuel 23:3-4","Proverbs 16:12","Micah 6:8"]],
["poor","For the poor","Who you are",["Psalm 34:6","Matthew 5:3","James 2:5","Philippians 4:19","Psalm 113:7-8","Matthew 6:31-33","Psalm 72:12-13","Luke 6:20","Isaiah 25:4","Psalm 9:18"]],
["wealthy","For the wealthy","Who you are",["1 Timothy 6:17-19","Matthew 6:19-21","Proverbs 3:9-10","Luke 12:15","Proverbs 11:25","Deuteronomy 8:18","Ecclesiastes 5:10","2 Corinthians 9:7","Luke 12:48","Hebrews 13:5"]],
["christmas","Christmas","Seasons",["Isaiah 9:6","Luke 2:10-11","Matthew 1:23","John 1:14","Luke 2:14","Micah 5:2","Galatians 4:4-5","Isaiah 7:14","John 3:16","Matthew 2:10-11"]],
["easter","Easter","Seasons",["Matthew 28:6","1 Corinthians 15:55-57","John 11:25-26","Romans 6:4","1 Peter 1:3","Luke 24:6-7","Romans 5:8","Isaiah 53:5","John 20:29","Philippians 3:10"]]];
const VC=Object.fromEntries(VCATS.map(c=>[c[0],c]));
const VALL=[...new Set(VCATS.map(c=>c[3]).flat())];
const vRefs=c=>c=="any"?VALL:(VC[c]||VC.encouraging)[3];
function vPick(){const c=S.vcat||"any",L=vRefs(c);if(S.vod!==day()){S.vod=day();S.vo=0}return L[(hash(day()+c)+(S.vo||0))%L.length]}
let VCACHE={};try{VCACHE=JSON.parse(localStorage.getItem("ember-verses")||"{}")}catch(e){}
function vSave(){try{const k=Object.keys(VCACHE);if(k.length>300)k.slice(0,k.length-300).forEach(x=>delete VCACHE[x]);localStorage.setItem("ember-verses",JSON.stringify(VCACHE))}catch(e){}}
async function vText(ref,tr){const key=tr+"|"+ref;if(VCACHE[key])return VCACHE[key];
const r=await fetch(`https://bible-api.com/${encodeURIComponent(ref)}?translation=${tr}`);if(!r.ok)throw 0;const j=await r.json();
const v={t:j.verses.map(x=>x.text.trim()).join(" ").replace(/\s+/g," "),n:j.translation_name||TR[tr]};VCACHE[key]=v;vSave();return v}
const vTr=()=>S.vtr||S.tr||"web";
function vtrOptions(){const cur=vTr(),L=[...new Set(TRS.map(t=>t[2]))];
return L.map(l=>`<optgroup label="${l=="English"?"Shown here":"Shown here: "+l.toLowerCase()}">${TRS.filter(t=>t[2]==l).map(t=>`<option value="${t[0]}"${cur==t[0]?" selected":""}>${esc(t[1])}</option>`).join("")}</optgroup>`).join("")
+`<optgroup label="Opens on Bible Gateway">${BGV.map(b=>`<option value="bg:${b[0]}"${cur=="bg:"+b[0]?" selected":""}>${esc(b[1])} (${b[0]})</option>`).join("")}</optgroup>`}
function votdHTML(){const c=S.vcat||"any",G=[...new Set(VCATS.map(x=>x[2]))];
return `<div class="card votd" id="votd"><div class="vh"><h3>Verse of the day</h3>
<select id="vcat" aria-label="Choose a kind of verse"><option value="any"${c=="any"?" selected":""}>Any kind</option>${G.map(g=>`<optgroup label="${g}">${VCATS.filter(x=>x[2]==g).map(x=>`<option value="${x[0]}"${c==x[0]?" selected":""}>${x[1]}</option>`).join("")}</optgroup>`).join("")}</select></div>
<select id="vtr" class="vtr" aria-label="Bible version for the verse">${vtrOptions()}</select>
<div id="vbody" aria-live="polite"></div>
<div class="vact"><button class="btn ghost sm" id="vnx">Another verse</button><button class="btn ghost sm" id="vsh">Share</button></div></div>`}
let vNow=null;
async function paintVotd(){const b=$("#vbody");if(!b)return;const ref=vPick(),tr=vTr();vNow={r:ref,t:""};
if(tr.startsWith("bg:")){const c=tr.slice(3),nm=(BGV.find(x=>x[0]==c)||[c,c])[1];b.innerHTML=`<p class="vref vbig"><b>${esc(ref)}</b></p><p class="mut">The ${esc(nm)} is copyrighted, so it opens on Bible Gateway.</p><a class="btn sm" href="https://www.biblegateway.com/passage/?search=${encodeURIComponent(ref)}&version=${encodeURIComponent(c)}" target="_blank" rel="noopener">Read ${esc(ref)} in the ${esc(c)}</a>`;
try{const v=await vText(ref,S.tr&&!S.tr.startsWith("bg:")?S.tr:"web");if(vNow.r===ref)vNow.t=v.t}catch(e){}return}
const key=tr+"|"+ref;if(!VCACHE[key])b.innerHTML=`<p class="vref"><b>${esc(ref)}</b></p><p class="mut">Opening your Bible…</p>`;
try{const v=await vText(ref,tr);if(vNow.r!==ref)return;vNow.t=v.t;
b.innerHTML=`<blockquote class="vtx">${esc(v.t)}</blockquote><p class="vref"><b>${esc(ref)}</b> <span class="mut">${esc(v.n)}</span></p>`}
catch(e){if(vNow.r!==ref)return;b.innerHTML=`<p class="vref"><b>${esc(ref)}</b></p><p class="mut">The verse couldn't load right now. <a href="https://www.biblegateway.com/passage/?search=${encodeURIComponent(ref)}" target="_blank" rel="noopener">Read ${esc(ref)} on Bible Gateway</a>.</p>`}}
function bindVotd(){if(!$("#votd"))return;
$("#vcat").onchange=e=>{S.vcat=e.target.value;S.vo=0;save();paintVotd()};
$("#vtr").onchange=e=>{S.vtr=e.target.value;save();paintVotd()};
$("#vnx").onclick=()=>{S.vod=day();S.vo=(S.vo||0)+1;save();paintVotd()};
$("#vsh").onclick=async()=>{if(!vNow)return;const T=vTr(),msg=T.startsWith("bg:")?`${vNow.r} (${T.slice(3)}): https://www.biblegateway.com/passage/?search=${encodeURIComponent(vNow.r)}&version=${encodeURIComponent(T.slice(3))}\n\nFrom Ember: ${appUrl()}`:`${vNow.t?`"${vNow.t}" `:""}${vNow.r}\n\nFrom Ember: ${appUrl()}`;
try{if(navigator.share){await navigator.share({text:msg});return}}catch(e){return}
try{await navigator.clipboard.writeText(msg);toast("Verse copied. Paste it anywhere.")}catch(e){toast("Couldn't copy the verse.")}};
paintVotd()}

const TABS=[["today","Today",today],["jar","Jar",jar],["bible","Bible",bible],["devos","Devos",devos],["podcasts","Podcasts",podcasts],["radio","Radio",radio],["watch","Watch",watch],["grow","Grow",grow]];
let tab="today";
$("#nav").innerHTML=TABS.map(t=>`<button role="tab" data-n="${t[0]}"><span class="ic"><svg viewBox="0 0 24 24" aria-hidden="true">${ICON[t[0]]}</svg></span><span class="lb">${t[1]}</span></button>`).join("");
function go(n,section){tab=n;gc("tab-"+n);$$("#nav button").forEach(b=>b.setAttribute("aria-selected",b.dataset.n==n));$("#main").scrollTop=0;TABS.find(t=>t[0]==n)[2](section)}
$$("#nav button").forEach(b=>b.onclick=()=>go(b.dataset.n));
guard();chip();go("today");rewards();
if("serviceWorker"in navigator)addEventListener("load",()=>navigator.serviceWorker.register("sw.js").catch(()=>{}));
