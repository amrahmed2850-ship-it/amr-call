const $=id=>document.getElementById(id),V='https://amrahmed2850-ship-it.github.io/amr-rokha/videos/',U='https://amrahmed2850-ship-it.github.io/';
const still=matchMedia('(prefers-reduced-motion:reduce)').matches;
let picked=[],seen='',t0=0,tick,run=0;

// الكلام كله هنا. كل خطوة: say = اللي عمرو بيقوله، go = الاختيارات [النص، الخطوة الجاية، اللي يتكتب في رسالة الواتساب]
const steps={
 start:{say:'أهلًا، أنا عمرو. المايك عندي مقفول، فهكتب لك. مشروعك محتاج إيه؟',go:[['فيديو','video','فيديو'],['موقع','site','موقع'],['أعرفك الأول','me1']]},
 video:{say:'حلو. مجالك إيه، عشان أوريك حاجة قريبة منك؟',go:[['مطعم أو كافيه','v-food','لمطعم أو كافيه'],['منتج أو متجر','v-shop','لمنتج أو متجر'],['خدمة أو تعليم','v-serv','لخدمة أو تعليم']]},
 'v-food':{say:'بشارك معاك الشاشة. ده شغل عملته لمطاعم وكافيهات.',videos:[['burger','برجر نهم'],['bow','BOW Coffee'],['web','نهم']],go:'after'},
 'v-shop':{say:'بشارك معاك الشاشة. دي إعلانات منتجات عملتها.',videos:[['flow','SWANKY'],['jana-cinematic','جنى العود'],['alsoon','ALSOON']],go:'after'},
 'v-serv':{say:'بشارك معاك الشاشة. دي فيديوهات بتشرح وبتقنع.',videos:[['nadia','نادية'],['reveal','مونتاج AI'],['marriage','هتتجوز امتى؟']],go:'after'},
 site:{say:'تمام. عايز الموقع يعمل إيه؟',go:[['يبيع منتجات','s-shop','يبيع منتجات'],['ياخد طلبات مطعم','s-food','ياخد طلبات مطعم'],['يتابع العملاء','s-crm','يتابع العملاء']]},
 's-shop':{say:'ده متجر شغال بجد. دوس وجرّبه من هنا.',site:['scooter-store','معرض السكوتر'],go:'after'},
 's-food':{say:'ده موقع مطعم شغال. جرّب تركّب بيتزا.',site:['oliviano','أوليفيانو'],go:'after'},
 's-crm':{say:'ده سيستم متابعة عملاء، نسخة تجريبية.',site:['crm','متابعة العملاء'],go:'after'},
 me1:{say:'بدأت بمفك: فني صيانة لابتوبات، سنة 2018.',go:[['وبعدين؟','me2']]},
 me2:{say:'بعدها مدرب سباحة ومنقذ. تقنع حد خايف ينزل المية؟ دي أصعب بيعة.',go:[['وبعدها؟','me3']]},
 me3:{say:'من 2023 في المبيعات. كنت بدير أكتر من 40 شخص في Plan B، وبعدها دخلت السوق السعودي.',go:[['ودلوقتي؟','me4']]},
 me4:{say:'دلوقتي بعمل فيديوهات ومواقع بالـ AI، بس بعقلية حد بيبيع. نشوف حاجة لمشروعك؟',go:[['فيديو','video','فيديو'],['موقع','site','موقع'],['نتكلم على طول','wa']]},
 wa:{say:'نكمّل على واتساب؟ الرسالة مكتوبة جاهزة، دوس وابعتها.',go:'wa'}
};
const after=[['عايز زي ده','wa'],['وريني حاجة تانية','more']];
steps.more={say:'أكيد. تحب تشوف إيه؟',go:[['فيديوهات','video','فيديو'],['مواقع','site','موقع'],['نتكلم على طول','wa']]};

const link=()=>'https://wa.me/201004878080?text='+encodeURIComponent('أهلًا عمرو، كلمتك من الموقع.'+(picked.length?' محتاج '+picked.join(' ')+'.':'')+(seen?' عجبني: '+seen+'.':''));
const el=(t,c,x)=>{const e=document.createElement(t);if(c)e.className=c;if(x)e.textContent=x;return e};
const show=(...on)=>['ring','talk','bar','share','end'].forEach(i=>$(i).hidden=!on.includes(i));
const wait=ms=>new Promise(r=>setTimeout(r,ms));
function face(s){$('me').dataset.on=s;for(const k of ['idle','talk']){const v=$('v-'+k);k===s&&!still?v.play().catch(()=>{}):v.pause()}}
function morph(f){document.startViewTransition&&!still?document.startViewTransition(f):f()}

function button([label,next,note],i,cls){
  const b=el('button',cls,label);b.type='button';b.style.setProperty('--i',i);
  b.onclick=()=>{blip();if(note){if(note==='فيديو'||note==='موقع')picked=[note];else picked[1]=note}go(next)};return b;
}
function share(s){
  const box=$('share');box.replaceChildren();box.className=s.site?'site':'';
  const scr=el('div','screen'),tabs=el('div','tabs');
  if(s.videos){
    const v=el('video');v.controls=true;v.playsInline=true;v.preload='metadata';scr.append(v);
    s.videos.forEach(([id,name],i)=>{const b=el('button','',name);b.type='button';
      b.onclick=()=>{[...tabs.children].forEach(x=>x.setAttribute('aria-pressed',x===b));v.poster=V+id+'.webp';v.src=V+id+'.mp4';v.setAttribute('aria-label','فيديو '+name);seen=name;if(b.dataset.used)v.play().catch(()=>{});tabs.childNodes.forEach(x=>x.dataset.used=1)};
      tabs.append(b);if(!i)queueMicrotask(()=>b.click())});
  }else{
    const f=el('iframe');f.src=U+s.site[0]+'/';f.title=s.site[1];scr.append(f);seen=s.site[1];
    const a=el('a','','افتحه في صفحة لوحده');a.href=f.src;a.target='_blank';a.rel='noopener';tabs.append(a);
  }
  box.append(scr,tabs);
}
async function go(id){
  const s=steps[id],me=++run,sharing=!!(s.videos||s.site),view=sharing?'share':'talk';
  const set=()=>{document.body.dataset.view=view;show('talk','bar',sharing&&'share');if(sharing)share(s);else $('share').replaceChildren()};
  document.body.dataset.view===view&&!sharing?set():morph(set);
  $('choices').replaceChildren();$('live').textContent=s.say;
  const line=el('b');s.say.split(' ').forEach(w=>line.append(el('span','',w),' '));$('say').replaceChildren(line);
  face('talk');
  let skip=still;const jump=()=>skip=true;$('say').onclick=jump;
  for(const w of line.children){w.className='on';if(!skip)await wait(70+w.textContent.length*28);if(me!==run)return}
  face('idle');
  const c=$('choices');
  if(s.go==='wa'){
    const a=el('a','wa','افتح واتساب');a.href=link();a.target='_blank';a.rel='noopener';a.style.setProperty('--i',0);
    c.append(a,button(['لسه عايز أشوف','more'],1,'alt'));
  }else (s.go==='after'?after:s.go).forEach((x,i)=>c.append(button(x,i,s.go==='after'&&i?'alt':'')));
  if(document.activeElement===document.body&&document.body.dataset.key)c.firstChild.focus();
}

const time=()=>{const s=Math.floor((Date.now()-t0)/1000);return String(Math.floor(s/60)).padStart(2,'0')+':'+String(s%60).padStart(2,'0')};
function answer(){blip();picked=[];seen='';t0=Date.now();$('clock').textContent='00:00';clearInterval(tick);tick=setInterval(()=>$('clock').textContent=time(),1000);go('start')}
function finish(title,sub){
  run++;clearInterval(tick);face('');$('share').replaceChildren();
  $('end-title').textContent=title;$('end-sub').textContent=sub;document.querySelector('#end .wa').href=link();
  morph(()=>{document.body.dataset.view='end';show('end');$('end-title').focus()});
}
let ac;
function blip(){try{ac??=new AudioContext();const o=ac.createOscillator(),g=ac.createGain(),t=ac.currentTime;o.frequency.setValueAtTime(520,t);o.frequency.exponentialRampToValueAtTime(780,t+.09);g.gain.setValueAtTime(.05,t);g.gain.exponentialRampToValueAtTime(.0001,t+.16);o.connect(g).connect(ac.destination);o.start(t);o.stop(t+.17)}catch{}}
addEventListener('keydown',()=>document.body.dataset.key=1,{once:true});
$('yes').onclick=$('again').onclick=answer;
$('no').onclick=()=>finish('ولا يهمك، أكيد مشغول','ابعت لي وقت ما تفضى، أو اتفرج على الشغل لوحدك.');
$('hang').onclick=()=>finish('المكالمة خلصت',`اتكلمنا ${time()}. لو عندك مشروع، نكمّل على واتساب.`);

// فحص: كل اختيار لازم يوصل لخطوة موجودة
for(const [k,s] of Object.entries(steps))for(const g of (Array.isArray(s.go)?s.go:after))console.assert(steps[g[1]],'خطوة ناقصة',k,g[1]);
