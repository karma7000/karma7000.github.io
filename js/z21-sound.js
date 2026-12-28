/* 제로투원 게임 공용 사운드: 음원 파일 없이 Web Audio로 배경음악과 효과음을 직접 만듭니다. (모두 자체 작곡) */
(function(){
"use strict";
var KEY="z21-sound-v1",AC=window.AudioContext||window.webkitAudioContext;
var st={m:1,s:1};try{Object.assign(st,JSON.parse(localStorage.getItem(KEY))||{})}catch(e){}
var ctx=null,mg,sg,nb,cur=null,want=null,idx=0,nextT=0,timer=0,held=false,rate=1,lastAt={};
var MV=.6,SV=.85;
var SEMI={C:0,D:2,E:4,F:5,G:7,A:9,B:11};
function midi(n){var m=/^([A-G])([#b]?)(\d)$/.exec(n);return SEMI[m[1]]+(m[2]==="#"?1:m[2]==="b"?-1:0)+12*(+m[3]+1)}
function hz(m){return 440*Math.pow(2,(m-69)/12)}
function N(n){return hz(midi(n))}
function chord(c){var m=/^([A-G][#b]?)(m?)$/.exec(c),r=midi(m[1]+"3");return [r,r+(m[2]?3:4),r+7,r+12]}

/* 음악: 한 마디 = 16칸. lead는 8분음표 8개("-" 이어짐, "." 쉼) */
var X8="x.x.x.x.x.x.x.x.",ST={
 pop:{k:"x.....x.x.......",s:"....x.......x...",h:X8,b:"r.....r.5...r.5.",a:"0.1.2.1.3.1.2.1."},
 drive:{k:"x...x...x...x...",s:"....x.......x..x",h:"..x...x...x...x.",b:"r.r.o.r.r.r.o.5.",a:"0.2.3.2.1.2.3.2."},
 desert:{k:"x.....x...x.....",s:"...x......x..x..",h:"x..x..x.x..x..x.",b:"r..r..5.r..r..o.",a:"0..1..2.0..1..3."},
 boss:{k:"x.x...x.x.x...x.",s:"....x.......x.xx",h:X8,b:"rrorrrorrrorrro5",a:"0123012301230123"},
 calm:{k:"",s:"",h:"",b:"r.......5.......",a:"0...1...2...3..."}
};
var TR={
 board:{bpm:112,st:"pop",w:"triangle",v:.34,c:"C Am F G C Am Dm G F G Em Am F G C C",l:[
  "G5 - E5 G5 C6 - G5 -","A5 - E5 A5 C6 - A5 -","A5 - F5 A5 C6 - A5 G5","G5 - D5 G5 B5 - - .",
  "G5 - E5 G5 C6 - D6 -","E6 - C6 - A5 - C6 -","D6 - A5 D6 F6 - D6 -","B5 - D6 B5 G5 - - .",
  "C6 - - A5 F5 - A5 -","B5 - - G5 D5 - G5 -","B5 - G5 B5 E6 - B5 -","C6 - - B5 A5 - - .",
  "A5 - C6 - F6 - E6 C6","D6 - B5 - G5 - B5 D6","E6 - C6 G5 E5 - G5 -","C6 - - - . . . ."]},
 story:{bpm:84,st:"calm",w:"sine",v:.3,c:"F C Dm Bb F C Bb C",l:[
  "A5 - - C6 A5 - G5 -","G5 - - - E5 - . .","F5 - - A5 D6 - C6 -","Bb5 - - - . . . .",
  "A5 - - C6 F6 - E6 -","C6 - - - G5 - . .","D6 - C6 - Bb5 - A5 -","G5 - - - - - . ."]},
 s0:{bpm:130,st:"drive",w:"square",v:.12,c:"Am G F G Am G Em Am",l:[
  "A5 - C6 A5 E6 - D6 C6","D6 - B5 - G5 - A5 B5","C6 - A5 - C6 D6 E6 -","D6 - - B5 G5 - - .",
  "E6 - G6 E6 D6 - C6 A5","B5 - D6 - G6 - E6 D6","E6 - D6 C6 B5 - G5 -","A5 - - - . . E5 G5"]},
 s1:{bpm:122,st:"pop",w:"triangle",v:.34,c:"G Em C D G Em C D",l:[
  "D6 B5 G5 B5 D6 - E6 -","G6 - E6 D6 B5 - - .","E6 D6 C6 E6 G6 - E6 -","D6 - A5 - D6 - - .",
  "B5 D6 G6 D6 B5 - D6 -","E6 - G6 E6 B5 - - .","C6 E6 G6 E6 D6 - C6 -","D6 - - - A5 - B5 -"]},
 s2:{bpm:120,st:"desert",w:"sawtooth",v:.09,c:"E F E E Am F E E",l:[
  "E5 F5 G#5 - A5 G#5 F5 E5","F5 - A5 - C6 - B5 A5","G#5 - B5 A5 G#5 F5 E5 -","E5 - - - . . B5 C6",
  "E6 - D6 C6 B5 C6 A5 -","C6 - B5 A5 F5 - A5 -","B5 A5 G#5 F5 E5 F5 G#5 -","E5 - - - . . . ."]},
 s3:{bpm:140,st:"drive",w:"square",v:.12,c:"Cm Ab Eb Bb Cm Ab Bb Cm",l:[
  "C6 - - G5 C6 - D6 -","Eb6 - - D6 C6 - Ab5 -","Bb5 - - G5 Bb5 - Eb6 -","D6 - - - Bb5 - F5 -",
  "G6 - - F6 Eb6 - D6 -","C6 - Eb6 - Ab6 - G6 -","F6 - D6 - Bb5 - D6 -","C6 - - - . . G5 Bb5"]},
 boss:{bpm:156,st:"boss",w:"sawtooth",v:.09,c:"Dm Dm Bb A Dm Gm Bb A",l:[
  "D5 - . D5 F5 - E5 -","D5 - . D5 A5 - G#5 -","F5 - . D5 Bb5 - A5 -","A5 - C#6 - E6 - - .",
  "D6 - . A5 F5 - A5 -","G5 - . Bb5 D6 - Bb5 -","F6 - D6 - Bb5 - F5 -","E5 - A5 - C#6 - E6 -"]}
};
Object.keys(TR).forEach(function(k){var t=TR[k];t.ch=t.c.split(" ").map(chord);t.ld=t.l.map(function(b){return b.split(" ")})});

function env(t,d,v,out,at){var g=ctx.createGain();at=at||.005;g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(v,t+at);g.gain.exponentialRampToValueAtTime(.0001,t+Math.max(d,at+.02));g.connect(out);return g}
function tone(t,f,d,w,v,out,to,at){if(typeof out==="number"){to=out;out=sg}var o=ctx.createOscillator();o.type=w;o.frequency.setValueAtTime(f,t);if(to)o.frequency.exponentialRampToValueAtTime(to,t+d);o.connect(env(t,d,v,out||sg,at));o.start(t);o.stop(t+d+.05)}
function noise(t,d,v,type,f,out,to){var s=ctx.createBufferSource(),q=ctx.createBiquadFilter();s.buffer=nb;s.loop=true;q.type=type;q.frequency.setValueAtTime(f,t);if(to)q.frequency.exponentialRampToValueAtTime(to,t+d);s.connect(q);q.connect(env(t,d,v,out||sg));s.start(t,Math.random()*.5);s.stop(t+d+.05)}

function step(T,i,t,u){
  var S=ST[T.st],s=i%16,b=Math.floor(i/16)%T.ch.length,c=T.ch[b],x=S.b[s],a=S.a[s],n;
  if(x&&x!=="."){n=c[0]-12+(x==="5"?7:x==="o"?12:0);tone(t,hz(n),u*(T.st==="calm"?7:1.9),"triangle",.42,mg)}
  if(a&&a!==".")tone(t,hz(c[+a]+12),T.st==="calm"?u*6:.16,T.st==="calm"?"sine":"triangle",.11,mg);
  if(S.k[s]==="x")tone(t,130,.13,"sine",.55,mg,45);
  if(S.s[s]==="x")noise(t,.1,.16,"highpass",1600,mg);
  if(S.h[s]==="x")noise(t,.035,.06,"highpass",7500,mg);
  if(s%2===0){var L=T.ld[b%T.ld.length],p=s/2,k=L[p];
    if(k!=="-"&&k!=="."){var len=1;while(p+len<8&&L[p+len]==="-")len++;tone(t,N(k),len*u*2*.95+.06,T.w,T.v,mg,0,.012)}}
}
function tick(){
  if(!ctx||ctx.state!=="running"||held||!cur||!st.m)return;
  var T=TR[cur],u=60/(T.bpm*rate)/4;
  if(nextT<ctx.currentTime)nextT=ctx.currentTime+.04;
  while(nextT<ctx.currentTime+.18){step(T,idx++,nextT,u);nextT+=u}
}
function vol(){if(!ctx)return;var t=ctx.currentTime;mg.gain.cancelScheduledValues(t);mg.gain.setTargetAtTime(st.m&&!held&&cur?MV:0,t,.04);sg.gain.setTargetAtTime(st.s?SV:0,t,.01)}
function music(n,r){want=n||null;rate=r||1;if(!ctx)return;if(cur!==want){cur=want;idx=0;nextT=ctx.currentTime+.08}vol()}
function hold(h){held=!!h;vol()}

function seq(a,gap,d,w,v){var t=ctx.currentTime;a.forEach(function(n,i){if(n)tone(t+i*gap,N(n),d,w,v)})}
var FX={
 click:function(t){tone(t,700,.05,"triangle",.25)},
 roll:function(t){for(var i=0;i<9;i++){var q=t+i*.055+Math.random()*.02;noise(q,.03,.45,"bandpass",1500+Math.random()*1800);tone(q,260+Math.random()*160,.03,"square",.07)}},
 dice:function(t){noise(t,.06,.6,"bandpass",1100);tone(t,190,.1,"triangle",.4,110)},
 step:function(t,i){var S=[0,2,4,7,9,12,14,16,19,21,24,26];tone(t,hz(67+S[(i||0)%12]),.13,"triangle",.42);noise(t,.02,.14,"highpass",3000)},
 land:function(t){tone(t,392,.12,"triangle",.4);tone(t+.09,587,.12,"triangle",.4);tone(t+.18,784,.28,"triangle",.42)},
 turn:function(t){tone(t,880,.12,"sine",.32);tone(t+.12,1175,.25,"sine",.32)},
 coin:function(t){tone(t,988,.07,"square",.13);tone(t+.07,1319,.24,"square",.13)},
 pay:function(t){tone(t,520,.12,"triangle",.36,390);tone(t+.12,390,.2,"triangle",.36,230)},
 buy:function(t){noise(t,.05,.3,"highpass",4000);tone(t+.04,1047,.09,"square",.12);tone(t+.13,1568,.3,"square",.12)},
 build:function(t){[0,.14,.28].forEach(function(d){noise(t+d,.05,.55,"bandpass",900);tone(t+d,220,.06,"square",.12)});tone(t+.44,784,.12,"triangle",.36);tone(t+.55,1047,.3,"triangle",.36)},
 ok:function(){seq(["C5","E5","G5","C6"],.08,.24,"triangle",.4)},
 no:function(t){tone(t,233,.2,"sawtooth",.14,196);tone(t+.2,185,.38,"sawtooth",.14,139)},
 key:function(){seq(["E5","B5","E6","G#6","B6"],.07,.34,"sine",.32)},
 flip:function(t){noise(t,.2,.3,"bandpass",700,0,3800);tone(t+.2,1319,.3,"sine",.25)},
 plane:function(t){noise(t,1.2,.34,"bandpass",300,0,2200);tone(t,170,1.1,"sawtooth",.06,520)},
 stop:function(t){tone(t,330,.16,"square",.11);tone(t+.2,262,.32,"square",.11)},
 crown:function(){seq(["G5","G5","G5","C6","E6"],.1,.3,"square",.12)},
 out:function(){seq(["E4","Eb4","D4","C#4"],.2,.32,"sawtooth",.13)},
 win:function(){seq(["C5","C5","C5","G5",0,"E5","G5","C6"],.13,.4,"square",.14);seq(["E4",0,0,"C5",0,"C5","E5","G5"],.13,.45,"triangle",.32)},
 lose:function(){seq(["G4","E4","D4","C4"],.24,.5,"triangle",.4)},
 shoot:function(t){tone(t,900,.05,"square",.03,420)},
 hit:function(t){noise(t,.03,.13,"bandpass",2600)},
 boom:function(t){noise(t,.24,.42,"lowpass",1700,0,180);tone(t,170,.18,"triangle",.3,50)},
 bigboom:function(t){[0,.16,.32,.52].forEach(function(d){noise(t+d,.5,.55,"lowpass",1500,0,90);tone(t+d,130,.4,"triangle",.45,34)})},
 hurt:function(t){noise(t,.3,.42,"lowpass",900,0,150);tone(t,420,.35,"sawtooth",.17,75)},
 block:function(t){tone(t,1400,.2,"sine",.3,520);tone(t,700,.22,"triangle",.24)},
 shield:function(t){tone(t,440,.32,"sine",.34,1320)},
 heart:function(){seq(["G5","C6"],.1,.28,"sine",.36)},
 power:function(){seq(["C5","E5","G5","C6","E6","G6"],.05,.2,"square",.12)},
 gate:function(){seq(["A5","E6","A5","E6"],.1,.14,"triangle",.36)},
 warn:function(t){[0,.36,.72].forEach(function(d){tone(t+d,330,.3,"sawtooth",.17,560)})},
 radio:function(t){noise(t,.07,.13,"bandpass",2400);tone(t+.07,1250,.05,"sine",.16);tone(t+.15,1250,.05,"sine",.16)},
 fly:function(t){noise(t,.9,.34,"bandpass",260,0,2800);tone(t,110,.8,"sawtooth",.09,440)}
};
var GAP={shoot:100,hit:60,boom:50,coin:60};
function sfx(n,a){if(!ctx||ctx.state!=="running"||!st.s||!FX[n])return;var now=performance.now();if(now-(lastAt[n]||-1e4)<(GAP[n]||0))return;lastAt[n]=now;try{FX[n](ctx.currentTime+.005,a)}catch(e){console.warn("sfx "+n,e)}}

/* 브라우저는 사용자가 화면을 누른 뒤에만 소리를 허용합니다 */
function unlock(){
  if(!AC)return;
  if(!ctx){
    try{ctx=new AC()}catch(e){AC=null;return}
    var cp=ctx.createDynamicsCompressor();cp.connect(ctx.destination);
    mg=ctx.createGain();mg.gain.value=0;mg.connect(cp);sg=ctx.createGain();sg.gain.value=st.s?SV:0;sg.connect(cp);
    nb=ctx.createBuffer(1,ctx.sampleRate,ctx.sampleRate);var d=nb.getChannelData(0);for(var i=0;i<d.length;i++)d[i]=Math.random()*2-1;
    timer=setInterval(tick,50);music(want,rate);
  }
  if(ctx.state!=="running"&&!document.hidden)ctx.resume().catch(function(){});
}
["pointerdown","pointerup","touchend","click","keydown"].forEach(function(e){document.addEventListener(e,unlock,{capture:true,passive:true})});
document.addEventListener("visibilitychange",function(){if(!ctx)return;if(document.hidden)ctx.suspend().catch(function(){});else ctx.resume().catch(function(){})});

function mount(box){
  var css=document.createElement("style");css.textContent=".sndb{position:relative;flex:none;width:34px;height:34px;border-radius:50%;background:#fff;border:1.5px solid rgba(20,40,80,.18);font-size:16px;line-height:1;display:grid;place-items:center;cursor:pointer;padding:0}.sndb.off{background:#e5e7eb}.sndb.off span{opacity:.4;filter:grayscale(1)}.sndb.off::after{content:'';position:absolute;left:5px;right:5px;top:50%;height:2.5px;margin-top:-1px;background:#dc2626;transform:rotate(-45deg);border-radius:2px}";document.head.appendChild(css);
  [["m","🎵","배경음악"],["s","🔊","효과음"]].forEach(function(o){
    var b=document.createElement("button");b.type="button";b.innerHTML="<span>"+o[1]+"</span>";
    function ui(){b.className="sndb"+(st[o[0]]?"":" off");b.title=o[2]+(st[o[0]]?" 끄기":" 켜기");b.setAttribute("aria-label",o[2]);b.setAttribute("aria-pressed",st[o[0]]?"true":"false")}
    b.onclick=function(){st[o[0]]=st[o[0]]?0:1;try{localStorage.setItem(KEY,JSON.stringify(st))}catch(e){}ui();vol();sfx("click");b.blur()};
    ui();box.appendChild(b);
  });
}
window.Z21Sound={music:music,sfx:sfx,hold:hold,mount:mount,debug:function(){return {state:ctx&&ctx.state,cur:cur,idx:idx,held:held,rate:rate,set:st,tracks:TR,fx:Object.keys(FX),ctx:ctx,master:mg}}};
})();
