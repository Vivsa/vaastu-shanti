/* वास्तुशांती संच — सर्व पानांचा सामायिक भाग:
   VS.bind  — खुणांची साठवण (Claude वर: सामायिक db; GitHub वर: ब्राउझर localStorage)
   VS.tabs  — सर्व पानांची एकसारखी विभाग-पट्टी (फोनवर सोपी), # दुवे व पुढे/मागे
   VS.mandal — ८१ पदांचे एकच वास्तुमंडल, सर्व पानांवर तेच
   VS.TL    — तयारीची यादी (मुख्य पान व SOP दोन्हीकडे तीच, खुणा सामायिक) */
(function(){
const D=n=>String(n).replace(/\d/g,d=>'०१२३४५६७८९'[d]);

/* ---------- साठवण ---------- */
const LSOK=(()=>{try{const k='__vs_t';localStorage.setItem(k,'1');const ok=localStorage.getItem(k)==='1';localStorage.removeItem(k);return ok}catch(e){return false}})();
const lsGet=ns=>{if(!LSOK)return{};try{return JSON.parse(localStorage.getItem('vs:'+ns)||'{}')||{}}catch(e){return{}}};
const lsSet=(ns,v)=>{if(LSOK)try{localStorage.setItem('vs:'+ns,JSON.stringify(v))}catch(e){}};
let mode=LSOK?'local':'none',dbP=null;
const MSG={db:'☁ खुणा जतन होतात — हे पान उघडणाऱ्या सर्वांना (गुरुजी व महाजन कुटुंब) त्याच खुणा दिसतात.',local:'💾 खुणा या ब्राउझरमध्ये जतन होतात — रीलोड केल्यावरही राहतात (फक्त याच फोन/संगणकावर).',none:'⚠ हा ब्राउझर खुणा जतन करू देत नाही (खाजगी मोड?) — रीलोड केल्यावर त्या जातील.'};
const paint=()=>document.querySelectorAll('[data-vs-sync]').forEach(el=>{el.textContent=MSG[mode];el.className='vs-sync '+mode});
const getDb=()=>{if(dbP)return dbP;const c=window.claude;dbP=(c&&typeof c.use==='function')?Promise.race([Promise.resolve(c.use('db')),new Promise(r=>setTimeout(()=>r(null),20000))]).catch(()=>null):Promise.resolve(null);return dbP};
function bind(ns,onChange){
 let state=lsGet(ns),ref=null,ready=false,pending=false;
 const push=()=>{if(ref&&ready)Promise.resolve(ref.set({v:state,at:Date.now()})).catch(()=>{});else pending=true};
 getDb().then(db=>{if(!db)return;ref=db.doc('checks/'+ns);mode='db';paint();
  ref.onSnapshot(snap=>{if(snap.metadata&&snap.metadata.fromCache)return;ready=true;
   if(snap.exists){const d=snap.data()||{};state=Object.assign({},d.v||{});lsSet(ns,state);pending=false;onChange&&onChange(state)}
   else if(pending){pending=false;push()}},()=>{});
 }).catch(()=>{});
 return{get:()=>state,has:k=>!!state[k],
  set(k,v){state=Object.assign({},state);if(v)state[k]=true;else delete state[k];lsSet(ns,state);push()},
  clear(){state={};lsSet(ns,state);push()}};
}
document.addEventListener('DOMContentLoaded',paint);paint();

/* ---------- विभाग-पट्टी ---------- */
function tabs(opt){
 const bar=opt.el,items=opt.items,ids=items.map(x=>x[0]);
 bar.classList.add('vtabs');bar.setAttribute('role','tablist');
 bar.innerHTML=items.map(([id,l],i)=>`<button type="button" role="tab" data-t="${id}" aria-controls="${id}" aria-selected="false"><span class="n">${D(i+1)}</span>${l}</button>`).join('');
 ids.forEach((id,i)=>{const s=document.getElementById(id);if(!s)return;s.setAttribute('role','tabpanel');
  const p=document.createElement('div');p.className='vpager';
  p.innerHTML=(i>0?`<a href="#${ids[i-1]}">← ${items[i-1][1]}</a>`:'<span></span>')+(i<ids.length-1?`<a class="nx" href="#${ids[i+1]}">पुढे: ${items[i+1][1]} →</a>`:'<span></span>');
  (s.querySelector(':scope > .wrap')||s).appendChild(p)});
 let cur=null;
 const centre=b=>{bar.scrollLeft=b.offsetLeft-bar.clientWidth/2+b.offsetWidth/2};
 const toTop=()=>{const nav=bar.closest('.vtabs-wrap')||bar;const top=nav.getBoundingClientRect().top+scrollY;const sec=document.getElementById(cur);if(sec&&sec.getBoundingClientRect().top<nav.offsetHeight)scrollTo({top:Math.max(0,top)})};
 const show=(id,scroll)=>{if(!ids.includes(id))id=ids[0];const changed=cur!==id;cur=id;
  ids.forEach(t=>{const s=document.getElementById(t);if(s)s.hidden=t!==id});
  bar.querySelectorAll('button').forEach(b=>{const on=b.dataset.t===id;b.setAttribute('aria-selected',on);if(on)centre(b)});
  if(changed&&opt.onShow)opt.onShow(id);if(scroll&&changed)toTop()};
 const route=(hash,scroll)=>{const h=decodeURIComponent((hash||'').slice(1));
  if(!h)return show(cur||ids[0]);if(ids.includes(h))return show(h,scroll);
  const el=document.getElementById(h);const sec=el&&el.closest('[role=tabpanel]');
  if(sec&&ids.includes(sec.id)){show(sec.id);requestAnimationFrame(()=>el.scrollIntoView({block:'start'}));return}
  show(cur||ids[0])};
 bar.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;try{history.replaceState(null,'','#'+b.dataset.t)}catch(x){}show(b.dataset.t,true)});
 addEventListener('hashchange',()=>route(location.hash,true));
 route(location.hash,false);
 return{show:id=>show(id,true),current:()=>cur};
}

/* ---------- वास्तुमंडल (८१ पदे) ---------- */
const OUT=['शिखी','पर्जन्य','जयंत','महेंद्र','सूर्य','सत्य','भृश','अंतरिक्ष','अनिल','पूषा','वितथ','गृहक्षत','यम','गंधर्व','भृंगराज','मृग','पितृ','दौवारिक','सुग्रीव','पुष्पदंत','वरुण','असुर','शोष','पापयक्ष्मा','रोग','नाग','मुख्य','भल्लाट','सोम','भुजग','अदिती','दिती'];
const SIDE=['पूर्व बाजू (बाहेरचे)','दक्षिण बाजू (बाहेरचे)','पश्चिम बाजू (बाहेरचे)','उत्तर बाजू (बाहेरचे)'];
const INFO={
'शिखी':'अग्निरूप देव, ईशान्य कोपऱ्यावर. मंडलाची सुरुवात इथून होते. आजचे अभ्यासक याला दूरदृष्टी आणि नव्या विचारांचे प्रतीक मानतात.',
'पर्जन्य':'पाऊस आणि मेघांचा स्वामी. ऋग्वेदात (५.८३) याचे सूक्त आहे. वाढ आणि समृद्धीचे प्रतीक.',
'जयंत':'इंद्रपुत्र. समरांगण सूत्रधार याला कश्यप ऋषी म्हणतो. यश आणि पुढाकाराचे प्रतीक.',
'महेंद्र':'देवांचा राजा, पूर्वेच्या बाहेरच्या पदावर. अधिकार आणि प्रतिष्ठा. (आतल्या नैऋत्य पदावरचा "इंद्र" वेगळा आहे.)',
'सूर्य':'आरोग्य, तेज आणि अधिकार.',
'सत्य':'सत्य आणि विश्वासार्हता. वेदात या नावाचा स्वतंत्र देव नाही. ही संकल्पना नंतरची आहे.',
'भृश':'पूर्वेकडील पद. ग्रंथानुसार नाव थोडे बदलते.',
'अंतरिक्ष':'आकाश. पूर्वेकडील शेवटचे पद.',
'अनिल':'आग्नेय कोपऱ्याचे पद. काही याद्यांत अनिल (वायू) असे आहे, तर काहींत अग्नी (अनल). आपल्या पोथीत जे नाव असेल ते घ्यावे.',
'पूषा':'मार्गदर्शक आणि वाटेचे रक्षण करणारा आदित्य.',
'वितथ':'या नावाचा संबंध असत्य किंवा खोटेपणाशी जोडला जातो. सावध राहण्याची आठवण.',
'गृहक्षत':'मनाची शिस्त आणि एकाग्रता यांचे प्रतीक मानला जातो.',
'यम':'विवस्वानाचा पुत्र, धर्म आणि नियमांचा अधिपती. शिस्त आणि मर्यादा.',
'गंधर्व':'कला आणि चैतन्याचा देव. समरांगण सूत्रधारात नारद.',
'भृंगराज':'समरांगण सूत्रधारात नैऋतीचा पुत्र, राक्षस. स्वच्छता आणि विवेकाची आठवण.',
'मृग':'दक्षिणेचे शेवटचे पद.',
'पितृ':'पूर्वज, नैऋत्य कोपरा. वंशसातत्याचा आधार.',
'दौवारिक':'द्वारपाल.',
'सुग्रीव':'पश्चिमेकडील पद.',
'पुष्पदंत':'इच्छापूर्ती आणि आशीर्वादाचा देव मानला जातो.',
'वरुण':'जलाचा अधिपती. लाभ आणि सातत्य. पुण्याहवाचनात कलशात याचेच आवाहन करतो.',
'असुर':'अवरोधाशी जोडलेली शक्ती. बली देऊन शांत केली जाते.',
'शोष':'क्षय किंवा शोषणाशी जोडलेली शक्ती. बलीने शांत केली जाते.',
'पापयक्ष्मा':'रोग आणि दोषांची शक्ती. पश्चिमेचे शेवटचे पद.',
'रोग':'वायव्य कोपरा. रोगांची शक्ती, बलीने शांत केली जाते.',
'नाग':'उत्तरेकडील पद, सर्परूप शक्ती.',
'मुख्य':'उद्देश आणि दिशा देणारा.',
'भल्लाट':'समरांगण सूत्रधारात हा चंद्र आहे.',
'सोम':'समरांगण सूत्रधारात कुबेर. धनप्रवाह आणि पोषण.',
'भुजग':'सर्परूप देव.',
'अदिती':'देवांची माता. समरांगण सूत्रधारात श्री.',
'दिती':'समरांगण सूत्रधारात शर्व (शिव). ईशान्येकडे पोचून प्रदक्षिणा पूर्ण होते.',
'ब्रह्मा':'निर्माता आणि मंडलाचा मध्यबिंदू. याला ९ पदे आहेत. म्हणून घराचा मध्य (ब्रह्मस्थान) मोकळा ठेवावा असे सांगतात.',
'अर्यमा':'आतला, पूर्वेच्या मध्यावर, ६ पदे. सामाजिक संबंध आणि विस्तार.',
'विवस्वान':'आतला, दक्षिणेच्या मध्यावर, ६ पदे. परिवर्तन आणि प्रगती.',
'मित्र':'आतला, पश्चिमेच्या मध्यावर, ६ पदे. प्रेरणा आणि आधार.',
'पृथ्वीधर':'आतला, उत्तरेच्या मध्यावर, ६ पदे. पाया, स्थिरता आणि बळ.',
'आप':'आतला ईशान्य कोपरा (आपवत्सासोबत). जलतत्त्व.',
'आपवत्स':'आतला ईशान्य कोपरा (आपासोबत). जलतत्त्व.',
'सावित्र':'आतला आग्नेय कोपरा (सवितासोबत). कार्याचा आरंभ.',
'सविता':'आतला आग्नेय कोपरा (सावित्रासोबत). नवा आरंभ.',
'इंद्र':'आतला नैऋत्य कोपरा (जयासोबत). जीवनशक्ती आणि वंशवृद्धी.',
'जय':'आतला नैऋत्य कोपरा. इंद्राच्या वज्राचे नाव मानले जाते.',
'रुद्र':'आतला वायव्य कोपरा (राजयक्ष्म्यासोबत).',
'राजयक्ष्मा':'आतला वायव्य कोपरा. मानसिक स्थैर्याशी जोडला जातो.'};
const GRP={'ब्रह्मा':'मध्य (ब्रह्मस्थान)','अर्यमा':'आतले चार','विवस्वान':'आतले चार','मित्र':'आतले चार','पृथ्वीधर':'आतले चार','आप':'आतले आठ','आपवत्स':'आतले आठ','सावित्र':'आतले आठ','सविता':'आतले आठ','इंद्र':'आतले आठ','जय':'आतले आठ','रुद्र':'आतले आठ','राजयक्ष्मा':'आतले आठ'};
const ZN={E:'पूर्व',SE:'आग्नेय',S:'दक्षिण',N:'उत्तर',NE:'ईशान्य',W:'पश्चिम',C:'ब्रह्मस्थान (मध्य)',ALL:'सर्व दिशा'};
const pos=[];for(let r=0;r<8;r++)pos.push([r,8]);for(let c=8;c>0;c--)pos.push([8,c]);for(let r=8;r>0;r--)pos.push([r,0]);for(let c=0;c<8;c++)pos.push([0,c]);
const cell=(r,c)=>{const k=pos.findIndex(p=>p[0]===r&&p[1]===c);if(k>=0)return{n:OUT[k],t:'o',k};
 if(r>=3&&r<=5&&c>=3&&c<=5)return{n:'ब्रह्मा',t:'b'};
 if(c>=6&&r>=3&&r<=5)return{n:'अर्यमा',t:'4'};if(r>=6&&c>=3&&c<=5)return{n:'विवस्वान',t:'4'};
 if(c<=2&&r>=3&&r<=5)return{n:'मित्र',t:'4'};if(r<=2&&c>=3&&c<=5)return{n:'पृथ्वीधर',t:'4'};
 if(r<=2&&c>=6)return{n:r===1?'आप':'आपवत्स',t:'8'};if(r>=6&&c>=6)return{n:r===6?'सावित्र':'सविता',t:'8'};
 if(r>=6&&c<=2)return{n:r===6?'इंद्र':'जय',t:'8'};return{n:r===1?'रुद्र':'राजयक्ष्मा',t:'8'}};
const zoneOf=(r,c)=>{const z=[];if(r>=3&&r<=5&&c>=3&&c<=5)z.push('C');if(c===8)z.push('E');if(r===8)z.push('S');if(r===0)z.push('N');if(c===0)z.push('W');if(r>=7&&c>=7)z.push('SE');if(r<=1&&c>=7)z.push('NE');return z};
const groupOf=n=>{const k=OUT.indexOf(n);return k>=0?SIDE[k>>3]+` · प्रदक्षिणा क्रमांक ${D(k+1)}/३२`:GRP[n]};
const FILL={b:'var(--hal)','4':'#f6d77a','8':'#f3c9a8',o:'var(--bg)'};
const LBL={'ब्रह्मा':[4,4],'अर्यमा':[4,6.5],'विवस्वान':[6.5,4],'मित्र':[4,1.5],'पृथ्वीधर':[1.5,4]};
const DEFCAP='८१ पदांचे वास्तुमंडल (उत्तर वर, पूर्व उजवीकडे). कोणत्याही पदाला स्पर्श करा.';
function mandal(svg,cap){
 const Z=44,O=20;let sel=null,zone=null;
 svg.setAttribute('viewBox','0 0 436 436');svg.setAttribute('role','img');
 svg.setAttribute('aria-label','८१ पदांचे वास्तुमंडल; पदाला स्पर्श केल्यास देवतेची माहिती');
 const draw=()=>{let h='';for(let r=0;r<9;r++)for(let c=0;c<9;c++){const d=cell(r,c);const on=sel===d.n||(zone&&(zone==='ALL'?!zoneOf(r,c).includes('C'):zoneOf(r,c).includes(zone)));
  h+=`<rect class="p" data-n="${d.n}" x="${O+c*Z}" y="${O+r*Z}" width="${Z}" height="${Z}" fill="${on?'var(--kum)':FILL[d.t]}" stroke="var(--kum)" stroke-width=".8"><title>${d.n}</title></rect>`;
  if(d.t==='o'||d.t==='8')h+=`<text x="${O+c*Z+Z/2}" y="${O+r*Z+Z/2+4}" text-anchor="middle" font-size="${d.n.length>6?9.5:11}" font-family="Mukta,sans-serif" fill="${on?'#fff':(d.t==='o'?'var(--ink)':'#2a1210')}" pointer-events="none">${d.n}</text>`}
  for(const [n,[r,c]] of Object.entries(LBL)){const on=sel===n||(zone==='C'&&n==='ब्रह्मा');h+=`<text x="${O+c*Z+Z/2}" y="${O+r*Z+Z/2+5}" text-anchor="middle" font-size="${n==='ब्रह्मा'?18:13}" font-family="'Tiro Devanagari Marathi',serif" fill="${on?'#fff':'#2a1210'}" pointer-events="none">${n}</text>`}
  h+=`<rect x="${O}" y="${O}" width="${9*Z}" height="${9*Z}" fill="none" stroke="var(--kum)" stroke-width="3"/>`;
  h+=`<g font-family="Mukta,sans-serif" font-size="13" font-weight="700" fill="var(--kum)" text-anchor="middle" pointer-events="none"><text x="218" y="14">उत्तर</text><text x="218" y="432">दक्षिण</text><text x="430" y="222" transform="rotate(90 430 218)">पूर्व</text><text x="8" y="222" transform="rotate(-90 8 218)">पश्चिम</text></g>`;
  svg.innerHTML=h};
 const setCap=html=>{if(cap)cap.innerHTML=html};
 svg.addEventListener('click',e=>{const r=e.target.closest('rect.p');if(!r)return;const n=r.dataset.n;sel=sel===n?null:n;zone=null;draw();
  setCap(sel?`<b>${n}</b> · ${groupOf(n)}<br>${INFO[n]||''}`:DEFCAP)});
 draw();setCap(DEFCAP);
 return{zone(z,text){zone=z;sel=null;draw();setCap(z?text||`जागा: ${ZN[z]}`:DEFCAP)},select(n){sel=n;zone=null;draw();setCap(`<b>${n}</b> · ${groupOf(n)}<br>${INFO[n]||''}`)}};
}
const mandalList=()=>[['मध्य — ९ पदे',['ब्रह्मा']],['आतले चार — प्रत्येकी ६ पदे',['अर्यमा (पूर्व)','विवस्वान (दक्षिण)','मित्र (पश्चिम)','पृथ्वीधर (उत्तर)']],['आतले आठ — कोपऱ्यांत जोडीने, प्रत्येकी २ पदे',['आप, आपवत्स (ईशान्य)','सावित्र, सविता (आग्नेय)','इंद्र, जय (नैऋत्य)','रुद्र, राजयक्ष्मा (वायव्य)']],['बाहेरचे ३२ — शिखीपासून प्रदक्षिणा',OUT]];

/* ---------- तयारीची यादी (मुख्य पान व SOP) ---------- */
const TL=[
['२५ डिसेंबर २०२६ — ताबा व राहायला जाणे',['नूतनीकरण झालेल्या घराचा ताबा; कुटुंब राहायला जाते','साधा प्रवेश: गणपती स्मरण, पाण्याचा कलश घेऊन उजवे पाऊल आत, देवघर स्थापना, दूध उतू घालवणे','शास्त्रोक्त गृहप्रवेश व वास्तुशांती ११ फेब्रुवारीला — त्यापूर्वी घरात होम/बली नाही','धनुर्मासात (साधारण १६ डिसेंबर–१४ जानेवारी) गृहप्रवेश टाळण्याची प्रथा आहे; म्हणूनच हा प्रवेश साधा ठेवला आहे — गुरुजींचा सल्ला प्रमाण']],
['जानेवारी — पहिला पंधरवडा',['निक्षेपाची ठरलेली जागा: फरशीचा चौकोन कापून उचलता-बसवता येईल अशी तयारी (गवंडी; waterproofing, पाइप, वायरिंग तपासून)','होमकुंडाची जागा व हवा खेळती राहील अशी सोय ठरवणे; सोसायटीला कल्पना','बलिविसर्जनाची जागा (आवाराबाहेर) प्रत्यक्ष पाहून ठरवणे; बलिवाहक कोण ते ठरवणे']],
['जानेवारी अखेर',['गुरुजी: मोठ्या पठणांचे YouTube दुवे अंतिम करणे','गुरुजी: लहान मंत्र आईच्या पोथीतून वाचून रेकॉर्ड करणे (audio/ फोल्डर — <a href="index.html#pathan">पठण योजना</a>)','वास्तुप्रतिमा, पंचरत्ने, सोन्याची शलाका, औदुंबराची डबी — सराफ/पूजा भांडारातून मागवणे']],
['३ फेब्रुवारी (८ दिवस आधी)',['गुरुजींशी यादी व क्रम अंतिम; गोत्र-नावे लिहून ठेवणे','साहित्य खरेदी सुरू (साहित्य टॅबमधील खुणा)','सुवासिनी, बलिवाहक, सहाय्यक — कोण काय करणार ते पक्के']],
['८ फेब्रुवारी (३ दिवस आधी)',['उरलेले साहित्य खरेदी','होमकुंड किंवा १६ विटा + वाळू','सर्व YouTube व्हिडिओ ऑफलाइन डाउनलोड; रेकॉर्डिंग्स फोनमध्ये']],
['१० फेब्रुवारी (आदल्या दिवशी)',['घराची पूर्ण स्वच्छता; दाराला तोरणासाठी खिळे','पूर्व दिशेला मांडणीची जागा; निक्षेपाची फरशी उचलून खड्डा तयार','फोन/स्पीकर चार्ज; प्ले-लिस्ट क्रमाने','हळदीच्या कणकेचे दिवे, दहीभात यांची तयारी ठरवणे']],
['११ फेब्रुवारी सकाळी',['यजमान दांपत्याचे मंगलस्नान, सोवळे/पारंपरिक वस्त्र','रांगोळी, तोरण, समई प्रज्वलन','पाट-चौरंग मांडणी','सुमारे ०८.५५ ला आसनावर (यमघंट ०७.१७–०८.४८ नंतर); संकल्प ०९.१० च्या सुमारास — रेवती सुरू झाल्यावर (०८.०५) आणि गुलिक (१०.१८) पूर्वी; सर्व वेळा सिंगापूरच्या — <a href="index.html#vel">वेळापत्रक</a>']],
['पूजेनंतर',['ब्राह्मण/गुरुजी भोजन, दक्षिणा, वायनदान','निर्माल्य विसर्जन (वाहत्या पाण्यात / निर्माल्य कलशात)','निक्षेपाच्या जागी "शिवं वास्तु" व स्वस्तिक; रोज दिवा/नैवेद्य']]];


/* ---------- पठण योजना — संचातील एकच यादी (मुख्य पान, SOP, पोथी) ---------- */
const STEPS=['जागा शुद्धी व मांडणी','यजमान आसन, आचमन, प्राणायाम','देवता आमंत्रण (विडा-नारळ)','प्रधान संकल्प','आदिपूजन: गणपती स्मरण, कलश-शंख-घंटा-दीप पूजन','श्री गणेश षोडशोपचार पूजन','पुण्याहवाचन (वरुण कलश)','मातृकापूजन व सप्त घृतमातृका','नांदीश्राद्ध','ब्राह्मणवरण','दिग्रक्षण','पंचगव्य करण व प्रोक्षण','भूमी पूजन व अग्निस्थापना','वास्तुमंडल, प्रधान कलश, ध्रुव-नाग स्थापना','नवग्रह मंडल व रुद्र पूजन','प्रधान होम','उत्तरपूजा, दिक्बली, क्षेत्रपाल, बलिविसर्जन','पूर्णाहुती, वसोर्धारा, भस्मधारण','सांगता: अभिषेक, दान, आशीर्वाद, प्रार्थना','वास्तुनिक्षेप व गृहप्रवेश'];
const YTV={mand:'https://www.youtube.com/watch?v=0ylztzJESrs',svasti:'https://www.youtube.com/watch?v=xpoPkXGQh4o',vast:'https://www.youtube.com/watch?v=hnaI8ICuY_8',vpm:'https://www.youtube.com/watch?v=W8K7ZlRUJfI',shanti:'https://www.youtube.com/watch?v=GNlbyXObJTo'};
const PATHAN=[
{s:1,k:'yt',n:'वास्तुशांती मांडणी (पाहण्यासाठी)',u:YTV.mand},
{s:2,k:'rec',n:'आचमन',f:'01-achaman'},
{s:3,k:'live',n:'कुलदेवता प्रार्थना'},
{s:4,k:'live',n:'प्रधान संकल्प — देशकाल, गोत्र, नावे',m:'mahajan-sankalp'},
{s:4,k:'rec',n:'प्रधान संकल्प — सरावासाठी',f:'03-sankalp',m:'mahajan-sankalp'},
{s:5,k:'rec',n:'वक्रतुण्ड; कलश-शंख-घंटा-दीप पूजन',f:'04-vakratunda'},
{s:6,k:'yt',n:'गणपती षोडशोपचार पूजन',q:'गणपती षोडशोपचार पूजा मराठी मंत्र'},
{s:7,k:'yt',n:'पुण्याहवाचन / स्वस्तिवाचन',u:YTV.svasti},
{s:7,k:'rec',n:'वरुण आवाहन',f:'06-varun',m:'m-varun'},
{s:8,k:'yt',n:'षोडश मातृका व सप्त घृतमातृका',q:'षोडश मातृका पूजन सप्त घृत मातृका'},
{s:9,k:'live',n:'नांदीश्राद्ध'},
{s:10,k:'live',n:'ब्राह्मणवरण'},
{s:11,k:'live',n:'दिग्रक्षण'},
{s:12,k:'live',n:'पंचगव्य मंत्र'},
{s:13,k:'rec',n:'स्योना पृथिवि — भूमीपूजन',f:'12-syona',m:'m-syona'},
{s:13,k:'live',n:'अग्निस्थापना'},
{s:14,k:'yt',n:'वास्तोष्पती सूक्त',u:YTV.vast,m:'m-vastoshpati'},
{s:14,k:'yt',n:'वास्तुपुरुष मंत्र',u:YTV.vpm},
{s:14,k:'live',n:'मंडलदेवता आवाहन (४५ नावे)'},
{s:15,k:'yt',n:'नवग्रह स्थापना व रुद्र',q:'नवग्रह स्थापना पूजन मंत्र'},
{s:16,k:'live',n:'होमाचे मंत्र'},
{s:16,k:'yt',n:'वास्तु होम आहुती मंत्र (संदर्भासाठी)',q:'वास्तु होम मंत्र आहुती'},
{s:16,k:'rec',n:'होमाचे नाममंत्र (… स्वाहा, इदं न मम)',f:'15-hom'},
{s:17,k:'rec',n:'दिक्बली व क्षेत्रपाल प्रार्थना',f:'16-bali'},
{s:17,k:'live',n:'बलिविसर्जनाचे निर्देश'},
{s:18,k:'rec',n:'पूर्णाहुती',f:'17-purnahuti'},
{s:19,k:'rec',n:'वास्तुपुरुष प्रार्थना (सर्वांनी मिळून)',f:'18-prarthana',m:'m-prarthana'},
{s:19,k:'yt',n:'शांतिपाठ',u:YTV.shanti,m:'m-shanti'},
{s:20,k:'rec',n:'धरापूजन, शिवं वास्तु व गृहप्रवेश',f:'19-nikshep'}];
PATHAN.forEach((p,i)=>p.id=i+1);
const KIND={yt:'YouTube',rec:'गुरुजींचे रेकॉर्डिंग',live:'गुरुजी प्रत्यक्ष'};
const ytq=q=>'https://www.youtube.com/results?search_query='+encodeURIComponent(q);
const pno=p=>`<span class="pt-no">प${D(p.id)}</span>`;
/* एका पठणाचे चित्र: o.text = पाठाचा दुवा पोथीकडे ('' = याच पानात) */
function pt(p,o={}){const base=o.text===undefined?'pothi.html':o.text;
 const tx=p.m?` <a class="pt-tx" href="${base}#${p.m}">पाठ</a>`:'';
 if(p.k==='yt')return `<span class="pt">${pno(p)}<a class="pt-yt${p.u?'':' s'}" href="${p.u||ytq(p.q)}" target="_blank" rel="noopener">${p.u?'▶':'🔍'} ${p.n}</a>${tx}</span>`;
 if(p.k==='rec')return `<span class="pt">${pno(p)}<span class="rec"><audio controls preload="metadata" src="audio/${p.f}.mp3" onerror="this.parentNode.classList.add('miss')"></audio><small>🎙 ${p.n}</small></span>${tx}</span>`;
 return `<span class="pt">${pno(p)}<span class="pt-live">🙏 गुरुजी प्रत्यक्ष: ${p.n}</span>${tx}</span>`}
const pathanFor=s=>PATHAN.filter(p=>p.s===s);

window.VS={D,bind,tabs,mandal,mandalList,INFO,ZN,TL,lsOK:LSOK,STEPS,PATHAN,KIND,pt,pathanFor,ytq};
})();
