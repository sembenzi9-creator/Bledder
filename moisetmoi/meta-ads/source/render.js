const {chromium}=require('playwright'),fs=require('fs'),path=require('path');
const D=__dirname,OUT=process.argv[2];fs.mkdirSync(OUT,{recursive:true});
const wm=fs.readFileSync(D+'/wordmark.svg','utf8');
const b=f=>fs.readFileSync(f).toString('base64');
const F=(n,f,w,s)=>`@font-face{font-family:${n};src:url(data:font/woff2;base64,${b(D+'/page/'+f+'.woff2')});font-weight:${w};font-style:${s}}`;
const fonts=F('Inst','instrument-serif-latin-400-normal',400,'normal')+F('Corm','cormorant-garamond-latin-500-italic',500,'italic')+F('Outf','outfit-latin-700-normal',700,'normal')+F('Cab','cabin-latin-500-normal',500,'normal');
const van='<s>€60</s>', D1=' &nbsp;·&nbsp; ';
const ads=[
 {n:1,s:'twaalf-maanden',h:['TWAALF MAANDEN.','ELK EEN EIGEN PAAR.'],p:['Nu','33%','korting'],f:'Toi et Moi armband'+D1+'van €60 voor €39,95'+D1+'gratis verzending in NL, BE en LU'},
 {n:2,s:'cadeau',h:['HAAR MAAT WEET JE NIET.','HAAR VERJAARDAG WEL.'],p:[van,'€39,95',''],f:'Toi et Moi armband, verstelbaar'+D1+'gratis verzending in NL, BE en LU'},
 {n:3,s:'bezwaar',h:['TOCH NIET HAAR KLEUR?','DAN STUUR JE HEM TERUG.'],p:[van,'€39,95',''],f:'Toi et Moi armband'+D1+'14 dagen bedenktijd vanaf de dag dat je hem ontvangt'},
 {n:4,s:'voor-en-na',h:['VAN DATUM IN JE AGENDA','NAAR KLEUR OM HAAR POLS.'],p:[van,'€39,95',''],f:'Toi et Moi armband, hier in november'+D1+'gratis verzending in NL, BE en LU'},
 {n:5,s:'bloemen',h:['BLOEMEN ZIJN NA EEN WEEK WEG.','DEZE NIET.'],p:['Nu','33%','korting'],f:'Toi et Moi armband'+D1+'van €60 voor €39,95'+D1+'gratis verzending in NL, BE en LU'}];
const fm={story:{H:1920,wm:[254,290],h:[336,90],l:[546,810],p:[1364,170],f:[1546,28]},feed:{H:1350,wm:[62,270],h:[142,80],l:[332,700],p:[1040,172],f:[1250,27]}};
(async()=>{const br=await chromium.launch();
await Promise.all(ads.flatMap(a=>Object.entries(fm).map(async([k,z])=>{
 const pg=await br.newPage({viewport:{width:1080,height:z.H},deviceScaleFactor:1});
 await pg.setContent(`<style>${fonts}*{margin:0;box-sizing:border-box}body{width:1080px;height:${z.H}px;background:#F5EBDE;position:relative;overflow:hidden;color:#14100d}
 .c{position:absolute;left:0;width:1080px;text-align:center;white-space:nowrap}.wm svg{width:${z.wm[1]}px;display:inline-block}
 .h{font:400 ${z.h[1]}px/1.08 Inst;letter-spacing:.004em}.h span{display:block;width:max-content;margin:0 auto}
 .l{position:absolute;left:0;top:${z.l[0]}px;width:1080px}.p s{font:500 ${Math.round(z.p[1]*.5)}px/1 Cab;font-style:normal;color:#5d5149;text-decoration:none;position:relative;display:inline-block;margin-right:14px;transform:translateY(4%)}.p s:after{content:'';position:absolute;left:-6%;right:-6%;top:50%;height:6px;background:#BE3413;transform:rotate(-8deg)}
 .p{color:#BE3413;display:flex;justify-content:center;align-items:center;gap:${k=='story'?20:18}px;line-height:1}.p b{font:700 ${z.p[1]}px/1 Outf;letter-spacing:-.035em}.p i{font:italic 500 ${z.p[1]*.46}px/1 Corm;transform:translateY(8%)}
 .f{font:500 ${z.f[1]}px/1.3 Cab;color:#4c423a}</style>
 <img class=l src="data:image/png;base64,${b(`${D}/cut/${a.n}_${k}.png`)}">
 <div class="c wm" style="top:${z.wm[0]}px">${wm}</div>
 <div class="c h" style="top:${z.h[0]}px"><span>${a.h[0]}</span><span>${a.h[1]}</span></div>
 <div class="c p" style="top:${z.p[0]}px"><i>${a.p[0]}</i><b>${a.p[1]}</b>${a.p[2]?`<i>${a.p[2]}</i>`:''}</div>
 <div class="c f" style="top:${z.f[0]}px"><span>${a.f}</span></div>`);
 await pg.evaluate(()=>document.fonts.ready);
 const o=await pg.evaluate(()=>{const r=[];const h=document.querySelector('.h');let s=parseFloat(getComputedStyle(h).fontSize);const w=()=>Math.max(...[...h.children].map(e=>e.offsetWidth));while(w()>950){s--;h.style.fontSize=s+'px'}
  const f=document.querySelector('.f'),fs=f.firstChild;let t=parseFloat(getComputedStyle(f).fontSize);while(fs.getBoundingClientRect().width>980){t-=.5;f.style.fontSize=t+'px'}
  const bx=q=>{const b=document.querySelector(q).getBoundingClientRect();return[Math.round(b.top),Math.round(b.bottom)]};return{h:s,f:t,hb:bx('.h'),p:bx('.p'),fb:bx('.f')}});
 const file=`${OUT}/ad${a.n}-${a.s}-${k=='story'?'9x16':'4x5'}.png`;await pg.screenshot({path:file});console.log(path.basename(file),JSON.stringify(o));
})));await br.close()})();
