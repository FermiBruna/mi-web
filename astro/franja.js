/* Franja «Quin cel fa aquesta nit?». Se dibuja en <div id="franja-astro"></div>.
   Mismo criterio que /astro: hora aprovechable = noche cerrada y mediana de nubes <= 30 %. */
(()=>{const box=document.getElementById('franja-astro');if(!box)return;
const LAT=39.47,LON=-0.38,H=[18,19,20,21,22,23,0,1,2,3,4,5,6,7];
const T={ca:['Quin cel fa aquesta nit?','Veure la previsió','nit profitosa','només una finestra','nit no profitosa',m=>`cel cobert al ${m} % o més`,n=>`${n} h amb pocs núvols`],
es:['¿Qué cielo hace esta noche?','Ver la previsión','noche aprovechable','solo un hueco','no aprovechable',m=>`cielo cubierto al ${m} % o más`,n=>`${n} h con pocas nubes`],
en:['What’s the sky like tonight?','See the forecast','a usable night','only a short gap','not usable',m=>`sky at least ${m}% covered`,n=>`${n} h with little cloud`]};
let R=null;const lang=()=>{const l=(document.documentElement.lang||'ca').slice(0,2).toLowerCase();return T[l]?l:'ca'};
const css=document.createElement('style');css.textContent='#franja-astro{background:#06232b;color:#eef5f3;padding:28px 20px;text-align:center}#franja-astro h2{color:#eef5f3;font-size:clamp(24px,6vw,34px);line-height:1.15;margin:0 0 6px}#franja-astro p{color:#cfdcda;font-size:17px;margin:0 0 16px}#franja-astro p b{display:inline-block;padding:2px 10px;border-radius:8px;font-weight:700}#franja-astro .n1{background:#2e9e5b;color:#04150b}#franja-astro .n2{background:#ffd23f;color:#1f1700}#franja-astro .n3{background:#c4262e;color:#fff}#franja-astro p:empty{display:none}#franja-astro a{display:inline-block;background:#ff6a5c;color:#22090a;font-weight:700;text-decoration:none;padding:12px 22px;border-radius:10px}#franja-astro a:focus-visible{outline:3px solid #eef5f3;outline-offset:3px}';document.head.append(css);
const h=document.createElement('h2'),p=document.createElement('p'),a=document.createElement('a');a.href='/astro/';box.replaceChildren(h,p,a);
const draw=()=>{const t=T[lang()];h.textContent=t[0];a.textContent=t[1];a.href='/astro/#'+lang();document.querySelectorAll('a[data-i18n="nav_astro"]').forEach(x=>x.href=a.href);p.textContent='';if(R){const k=R.n>=4?1:R.n?2:3,b=document.createElement('b');b.className='n'+k;b.textContent=t[k+1];p.append('València: ',b,' · '+(R.n?t[6](R.n.toLocaleString(lang())):t[5](R.min)))}};
draw();new MutationObserver(draw).observe(document.documentElement,{attributes:true,attributeFilter:['lang']});
const med=v=>{v=v.filter(x=>x!=null).sort((x,y)=>x-y);const m=v.length>>1;return v.length?v.length%2?v[m]:(v[m-1]+v[m])/2:null};
const iso=t=>new Intl.DateTimeFormat('sv-SE',{timeZone:'Europe/Madrid',dateStyle:'short',timeStyle:'short'}).format(t).replace(' ','T');
const utc=s=>{const g=Date.parse(s+'Z');return g-(Date.parse(iso(g)+'Z')-g)};
const sun=t=>{const r=Math.PI/180,n=t/864e5-10957.5,g=(357.528+.9856003*n)*r,q=280.46+.9856474*n,l=(q+1.915*Math.sin(g)+.02*Math.sin(2*g))*r,e=23.439*r,
 dec=Math.asin(Math.sin(e)*Math.sin(l)),ra=Math.atan2(Math.cos(e)*Math.sin(l),Math.cos(l)),ha=(280.46062+360.98564737*n+LON)*r-ra;return Math.asin(Math.sin(LAT*r)*Math.sin(dec)+Math.cos(LAT*r)*Math.cos(dec)*Math.cos(ha))/r};
const get=u=>fetch(u).then(r=>r.ok?r.json():Promise.reject());
if([18,19].includes(+iso(Date.now()).slice(11,13)))fetch('/api/encerts').catch(()=>{}); // guarda la previsió de la nit
(async()=>{const now=iso(Date.now()),add=(d,n)=>new Date(Date.parse(d+'T00:00Z')+n*864e5).toISOString().slice(0,10),day=add(now.slice(0,10),+now.slice(11,13)<7?-1:0);
 const sl=H.map((x,i)=>`${i<6?day:add(day,1)}T${String(x).padStart(2,'0')}:00`);
 const rs=await Promise.allSettled([...['ecmwf_ifs025','icon_seamless','meteofrance_seamless','gfs_seamless'].map(m=>get(`https://api.open-meteo.com/v1/forecast?latitude=${LAT}&longitude=${LON}&hourly=cloud_cover&models=${m}&timezone=Europe%2FMadrid&past_days=1&forecast_days=3`)),get(`/api/turbulencia?lat=${LAT}&lon=${LON}`)]);
 const C=[];rs.forEach((r,k)=>{if(r.status!=='fulfilled')return;const v=r.value;
  if(k<4){if(v.hourly)C.push(sl.map(t=>v.hourly.cloud_cover[v.hourly.time.indexOf(t)]??null))}
  else if(v.dataseries){const z=String(v.init),b=Date.UTC(+z.slice(0,4),z.slice(4,6)-1,+z.slice(6,8),+z.slice(8,10));C.push(sl.map(t=>{const x=v.dataseries.find(q=>Math.abs(b+q.timepoint*36e5-utc(t))<=54e5);return x?[,3,13,25,38,50,63,75,88,97][x.cloudcover]??null:null}))}});
 const h1=sl.map((t,i)=>med(C.map(c=>c[i]))),m=[...Array(27)].map((_,i)=>{const x=h1[i>>1],y=h1[(i+1)>>1];return sun(utc(sl[0])+i*18e5)<=-18?(x==null?y:y==null?x:(x+y)/2):null}).filter(x=>x!=null);if(!m.length)return;
 R={n:m.filter(x=>x<=30).length/2,min:Math.round(Math.min(...m))};draw()})().catch(()=>{});
})();
