/* Felicitació de Nadal: s'activa sola fins al 6 de gener de 2027 inclòs i després desapareix */
(function(){
var FI=new Date('2027-01-07T00:00:00+01:00');
var forca=/[?&]nadal\b/.test(location.search);
if(new Date()>=FI && !forca) return;
var hero=document.getElementById('inicio'); if(!hero) return;

/* Música de Nadal i crèdits */
var audio=document.getElementById('audioGaleria');
if(audio){var src=audio.querySelector('source'); if(src){src.src='nadal-noche-de-paz.mp3?v=1'; audio.load();}}
var CRED={ca:'Crèdits de la cançó: <em>Noche de paz</em> (Franz X. Gruber), versió per a piano.',
 es:'Créditos de la canción: <em>Noche de paz</em> (Franz X. Gruber), versión para piano.',
 en:'Song credits: <em>Silent Night</em> (Franz X. Gruber), piano version.'};
var credP=[].slice.call(document.querySelectorAll('footer p')).filter(function(p){return /Autumn Leaves/.test(p.innerHTML)})[0];
var SAL={ca:'Bon Nadal\ni Bon 2027',es:'Feliz Navidad\ny feliz 2027',en:'Merry Christmas\nand happy 2027'};

var css=`
#inicio.nadal::before{display:none}
#inicio.nadal::after{background:linear-gradient(180deg,rgba(0,0,0,.35) 0%,rgba(0,0,0,0) 20%,rgba(0,0,0,0) 45%,rgba(0,0,0,.6) 100%);z-index:1;pointer-events:none}
#inicio.nadal{background:#05070c}
.ndl{position:absolute;inset:0;overflow:hidden;z-index:0}
.ndl .cel{position:absolute;animation:ndlGira 120s ease-in-out infinite alternate}
.ndl .cel>img{display:block;width:100%;height:100%}
@keyframes ndlGira{from{transform:scale(1) rotate(0deg)}to{transform:scale(1.06) rotate(2.5deg)}}
.ndl .neb{position:absolute;inset:-30%;background:url(img/nadal-neb.jpg) center/cover;mix-blend-mode:screen;pointer-events:none}
.ndl .n1{opacity:.32;animation:ndlNb1 70s ease-in-out infinite alternate}
.ndl .n2{inset:-80%;opacity:.22;transform:scaleX(-1) rotate(35deg);animation:ndlNb2 95s ease-in-out infinite alternate}
@keyframes ndlNb1{from{transform:translate(-6%,-4%) scale(1)}to{transform:translate(7%,5%) scale(1.15) rotate(6deg)}}
@keyframes ndlNb2{from{transform:scaleX(-1) rotate(35deg) translate(5%,0) scale(1.1)}to{transform:scaleX(-1) rotate(28deg) translate(-6%,6%) scale(1)}}
.ndl .com{position:absolute;left:0;top:0;aspect-ratio:668/480;z-index:1}
.ndl .com img{display:block;width:100%;height:100%;filter:url(#ndlFlama);animation:ndlFl 4s ease-in-out infinite,ndlOndea 3.3s ease-in-out infinite;transform-origin:17.2% 75.4%}
@keyframes ndlFl{0%,100%{filter:url(#ndlFlama) brightness(1) hue-rotate(0deg)}18%{filter:url(#ndlFlama) brightness(1.35) hue-rotate(-32deg) saturate(1.2)}33%{filter:url(#ndlFlama) brightness(.88) hue-rotate(12deg)}52%{filter:url(#ndlFlama) brightness(1.5) hue-rotate(38deg) saturate(1.4)}68%{filter:url(#ndlFlama) brightness(1.02) hue-rotate(-15deg)}84%{filter:url(#ndlFlama) brightness(1.3) hue-rotate(25deg) saturate(1.3)}}
@keyframes ndlOndea{0%,100%{rotate:0deg;scale:1 1}25%{rotate:-2.2deg;scale:1.03 .96}50%{rotate:1.2deg;scale:.98 1.05}75%{rotate:2.4deg;scale:1.04 .97}}
.ndl .nuc{position:absolute;mix-blend-mode:screen;left:17.2%;top:75.4%;width:10%;aspect-ratio:1;transform:translate(-50%,-50%);border-radius:50%;background:radial-gradient(circle,rgba(210,255,250,.95) 0%,rgba(60,220,210,.5) 30%,rgba(0,0,0,0) 70%);animation:ndlLat 3.4s ease-in-out infinite,ndlTono 7.7s ease-in-out infinite}
@keyframes ndlLat{0%,100%{opacity:.5;scale:.88}22%{opacity:.9;scale:1.15}40%{opacity:.6;scale:.95}63%{opacity:1;scale:1.25}80%{opacity:.68;scale:1}}
@keyframes ndlTono{0%,100%{filter:hue-rotate(0deg) saturate(1)}25%{filter:hue-rotate(-45deg) saturate(1.5)}50%{filter:hue-rotate(25deg) saturate(1.2)}75%{filter:hue-rotate(55deg) saturate(1.6)}}
.ndl .esp{position:absolute;width:0;height:0;pointer-events:none}
.ndl .esp i{position:absolute;left:0;top:0;animation:ndlTw var(--d) ease-in-out infinite;animation-delay:var(--dl)}
.ndl .esp s{position:absolute;left:0;top:0;height:1.4px;width:calc(19px*var(--k));transform-origin:0 50%;margin-top:-.7px;background:linear-gradient(90deg,var(--c),transparent);border-radius:1px}
.ndl .esp b{position:absolute;width:calc(7px*var(--k));height:calc(7px*var(--k));transform:translate(-50%,-50%);border-radius:50%;background:radial-gradient(circle,#fff 0%,var(--c) 35%,transparent 70%);animation:ndlGl var(--d) ease-in-out infinite;animation-delay:var(--dl)}
@keyframes ndlTw{0%,100%{filter:hue-rotate(0deg) saturate(1.5)}20%{filter:hue-rotate(70deg) saturate(2.5)}40%{filter:hue-rotate(160deg) saturate(2)}60%{filter:hue-rotate(240deg) saturate(2.5)}80%{filter:hue-rotate(310deg) saturate(2)}}
@keyframes ndlGl{0%,100%{opacity:.6;filter:hue-rotate(0deg) saturate(2)}25%{opacity:1;filter:hue-rotate(90deg) saturate(3)}50%{opacity:.7;filter:hue-rotate(180deg) saturate(2.5)}75%{opacity:1;filter:hue-rotate(270deg) saturate(3)}}
.ndl .fug{position:absolute;height:2px;border-radius:2px;background:linear-gradient(90deg,rgba(255,255,255,0),rgba(220,240,255,.95));z-index:1;pointer-events:none;transform-origin:100% 50%}
.ndl .nev{position:absolute;top:-10px;background:#fff;border-radius:50%;z-index:2;animation:ndlCau linear infinite}
@keyframes ndlCau{to{transform:translate(40px,110vh)}}
#inicio .ndl-sal{white-space:pre-line;font-family:'Playfair Display',serif;font-weight:600;font-size:clamp(2.6rem,7vw,5.2rem)!important;line-height:1.05;margin:.15em 0 .45em!important;color:transparent!important;-webkit-text-fill-color:transparent;background:linear-gradient(90deg,#c9932e,#fff3c4,#e0aa3e,#fff3c4,#c9932e);background-size:200% 100%;-webkit-background-clip:text;background-clip:text;color:transparent;animation:ndlBri 4s linear infinite;filter:drop-shadow(0 2px 8px rgba(0,0,0,.6))}
@keyframes ndlBri{to{background-position:-200% 0}}
.ndl-mus{position:fixed;right:18px;bottom:18px;z-index:9998;width:52px;height:52px;border-radius:50%;border:1px solid rgba(255,255,255,.5);background:rgba(10,12,20,.7);color:#f3d9a4;font-size:22px;cursor:pointer;display:flex;align-items:center;justify-content:center;backdrop-filter:blur(4px)}
.ndl-mus:hover{background:rgba(30,34,50,.85)}
@media (prefers-reduced-motion:reduce){.ndl *,#inicio .ndl-sal{animation:none!important}}`;

/* Música des de l'inici: s'intenta en carregar; si el navegador no ho permet, comença al primer toc o clic */
var TXT={ca:['Silenciar la música','Activar la música'],es:['Silenciar la música','Activar la música'],en:['Mute music','Play music']};
var btn=document.createElement('button'); btn.className='ndl-mus'; btn.type='button'; document.body.appendChild(btn);
function estat(on){var l=(document.documentElement.lang||'ca').slice(0,2);if(!TXT[l])l='ca';btn.textContent=on?'\uD83D\uDD0A':'\uD83D\uDD07';btn.setAttribute('aria-label',on?TXT[l][0]:TXT[l][1]);btn.title=btn.getAttribute('aria-label');}
estat(false); document.addEventListener('musica',function(e){estat(e.detail)});
btn.addEventListener('click',function(e){e.stopPropagation(); desarma(); if(window.musicaToggle) window.musicaToggle();});
var evs=['pointerdown','touchend','keydown','click'];
function primer(e){ if(e && e.target===btn) return; desarma(); if(window.musicaInici) window.musicaInici(); }
function desarma(){ evs.forEach(function(t){document.removeEventListener(t,primer,true)}); }
evs.forEach(function(t){document.addEventListener(t,primer,true)});
if(window.musicaInici){ window.musicaInici(); if(audio) audio.addEventListener('playing',desarma,{once:true}); }

var st=document.createElement('style'); st.textContent=css; document.head.appendChild(st);

var svg='<svg width="0" height="0" style="position:absolute" aria-hidden="true"><filter id="ndlFlama" x="-10%" y="-20%" width="120%" height="140%"><feTurbulence type="fractalNoise" baseFrequency="0.018" numOctaves="2" seed="3" result="n"><animate attributeName="baseFrequency" dur="5s" values="0.018;0.024;0.015;0.018" repeatCount="indefinite"/></feTurbulence><feDisplacementMap in="SourceGraphic" in2="n" scale="14" xChannelSelector="R" yChannelSelector="G" result="d"><animate attributeName="scale" dur="2.9s" values="14;22;16;24;14" repeatCount="indefinite"/></feDisplacementMap><feGaussianBlur in="d" stdDeviation="1.2"/></filter></svg>';
var d=document.createElement('div'); d.className='ndl'; d.setAttribute('aria-hidden','true');
d.innerHTML=svg+'<div class="cel"><img alt="" src="img/nadal-cel.jpg"></div><div class="com"><img alt="" src="img/nadal-cometa.png"><div class="nuc"></div></div><div class="neb n1"></div><div class="neb n2"></div>';
hero.insertBefore(d,hero.firstChild); hero.classList.add('nadal');
var h1=hero.querySelector('h1'); var sal=document.createElement('p'); sal.className='ndl-sal';
if(h1) h1.insertAdjacentElement('afterend',sal);
function idioma(){var l=(document.documentElement.lang||'ca').slice(0,2); if(!SAL[l]) l='ca'; sal.textContent=SAL[l]; if(credP) credP.innerHTML=CRED[l]; estat(audio&&!audio.paused);}
idioma(); new MutationObserver(idioma).observe(document.documentElement,{attributes:true,attributeFilter:['lang']});

var m=d.querySelector('.cel'), c=d.querySelector('.com'), an;
function lay(){var W=hero.clientWidth,H=hero.clientHeight,s=Math.max(W/848,H/780)*1.05,w=848*s,hh=780*s;
 m.style.width=w+'px';m.style.height=hh+'px';m.style.left=(W-w)/2+'px';m.style.top=Math.min(0,(H-hh)*0.3)+'px';}
function viat(){var W=hero.clientWidth,H=hero.clientHeight,cw=Math.min(Math.max(W*1.25,480),800);c.style.width=cw+'px';var ch=cw*480/668,hx=0.172*cw,hy=0.754*ch;
 var x0=W+10,x1=-cw-10,dx=x0-x1,ya=Math.max(110,H*0.14+40);function hyAt(xh){return ya+(W-xh)*0.416}
 var y0=hyAt(x0+hx)-hy,y1=hyAt(x1+hx)-hy;if(an)an.cancel();
 var v=Math.min(dx/32000,0.034),xm=-hx-20,t1=(x0-xm)/v,t2=(xm-x1)/(v*2.5),T=t1+t2,ym=hyAt(xm+hx)-hy;
 an=c.animate([{transform:'translate('+x0+'px,'+y0+'px)',offset:0},{transform:'translate('+xm+'px,'+ym+'px)',offset:t1/T},{transform:'translate('+x1+'px,'+y1+'px)',offset:1}],{duration:T,iterations:Infinity,easing:'linear'});
 an.currentTime=(x0-(W*0.85-hx))/v;}
lay();viat();var rt;addEventListener('resize',function(){clearTimeout(rt);rt=setTimeout(function(){lay();viat()},150)});

var ST=[[65.65, 52.09, 1.6], [26.48, 59.42, 1.6], [19.26, 93.56, 1.48], [19.84, 52.88, 1.18], [49.4, 29.62, 1.18], [78.18, 69.42, 1.11], [97.11, 13.64, 1.1], [42.86, 24.69, 1.06], [11.29, 22.99, 1.04], [6.43, 2.48, 1.04], [85.15, 48.59, 1.03], [24.33, 81.96, 1.02], [50.53, 28.89, 1.01], [46.08, 75.98, 1.01], [40.29, 76.0, 1.0], [51.3, 11.73, 0.99], [95.88, 63.57, 0.97], [7.21, 85.79, 0.96], [63.99, 82.54, 0.95], [72.21, 28.08, 0.87], [17.57, 98.56, 0.87], [94.93, 36.54, 0.86], [94.87, 6.7, 0.84], [75.12, 93.49, 0.84], [96.21, 28.02, 0.81], [84.05, 8.67, 0.81], [1.43, 23.35, 0.8], [90.97, 91.1, 0.8]], TINT=['rgb(255,190,160)','rgb(170,210,255)','rgb(255,235,170)','rgb(200,255,220)','rgb(230,190,255)'];
ST.forEach(function(t,i){var e=document.createElement('span');e.className='esp';e.style.left=t[0]+'%';e.style.top=t[1]+'%';
 e.style.setProperty('--c',TINT[i%5]);e.style.setProperty('--k',t[2]);e.style.setProperty('--d',(1.2+Math.random()*1.8).toFixed(1)+'s');e.style.setProperty('--dl',(-Math.random()*3).toFixed(1)+'s');
 e.innerHTML='<i><s style="rotate:0deg"></s><s style="rotate:90deg"></s><s style="rotate:180deg"></s><s style="rotate:270deg"></s></i><b></b>';m.appendChild(e)});
var quiet=matchMedia('(prefers-reduced-motion: reduce)').matches;
if(quiet) return;
var ESP=[].slice.call(m.querySelectorAll('.esp'));
ESP.forEach(function(e){var i=e.querySelector('i'),dir=Math.random()<.5?1:-1;i.animate([{transform:'rotate(0deg)'},{transform:'rotate('+360*dir+'deg)'}],{duration:4000+Math.random()*7000,iterations:Infinity})});
m.querySelectorAll('.esp s').forEach(function(a){var kf=[];for(var j=0;j<10;j++){var on=Math.random();kf.push({transform:'scaleX('+(0.15+Math.random()*1.5).toFixed(2)+')',opacity:(on<0.25?0.05:0.3+Math.random()*0.7).toFixed(2)})}kf.push(kf[0]);
 a.animate(kf,{duration:2500+Math.random()*4500,iterations:Infinity,delay:-Math.random()*6000,easing:'ease-in-out'})});
function fulgor(){var e=ESP[Math.floor(Math.random()*ESP.length)],k=1.7+Math.random()*1.2;
 e.animate([{transform:'scale(1)',filter:'brightness(1)'},{transform:'scale('+k+')',filter:'brightness(2.2)',offset:.25},{transform:'scale(1)',filter:'brightness(1)'}],{duration:350+Math.random()*700,easing:'ease-out'});
 setTimeout(fulgor,600+Math.random()*1400)}
setTimeout(fulgor,800);
function fugaz(){var W=hero.clientWidth,H=hero.clientHeight,f=document.createElement('span');f.className='fug';
 var ang=Math.random()<0.6?157.4+(Math.random()*10-5):Math.random()*360,len=80+Math.random()*140;f.style.width=len+'px';
 f.style.left=(Math.random()*W-len)+'px';f.style.top=(Math.random()*H*0.6)+'px';var dist=250+Math.random()*250;d.appendChild(f);
 f.animate([{transform:'rotate('+ang+'deg) translateX(0)',opacity:0},{opacity:1,offset:.15},{transform:'rotate('+ang+'deg) translateX('+dist+'px)',opacity:0}],{duration:450+Math.random()*450,easing:'ease-in'}).onfinish=function(){f.remove()};
 setTimeout(fugaz,1500+Math.random()*3500)}
setTimeout(fugaz,1200);
for(var i=0;i<55;i++){var n=document.createElement('span');n.className='nev';var z=2+Math.random()*4;n.style.width=n.style.height=z+'px';n.style.left=Math.random()*100+'%';n.style.opacity=(.4+Math.random()*.6).toFixed(2);n.style.animationDuration=(7+Math.random()*9)+'s';n.style.animationDelay=(-Math.random()*16)+'s';d.appendChild(n)}
})();
