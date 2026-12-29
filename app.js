"use strict";
const $=s=>document.querySelector(s), main=$("#main"), nav=$("#nav"), modal=$("#modal");
const esc=s=>String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const key="untitled-library-v1";
let store={mode:"main",sound:true,slots:{}};
try{const saved=JSON.parse(localStorage.getItem(key));if(saved&&saved.slots)store={...store,...saved}}catch{}
let mode=STORIES[store.mode]?store.mode:"main", view="home", busy=false, reading=false, ctx;
const data=()=>STORIES[mode];
const blank=()=>({version:data().version,introSeen:false,book:data().start,page:0,read:[],clues:[],unlocked:[],notes:"",entries:{},ending:null,completed:false,archive:[],endings:[]});
function state(){return store.slots[mode]??(store.slots[mode]=blank())}
function save(){store.mode=mode;try{localStorage.setItem(key,JSON.stringify(store));$("#saved").textContent="· 저장됨"}catch{$("#saved").textContent="· 저장 불가 (브라우저 설정 확인)"}}
function sound(kind){if(!store.sound)return;try{ctx??=new (window.AudioContext||window.webkitAudioContext)();ctx.resume();const len=kind==="pen"?.11:.24, buf=ctx.createBuffer(1,Math.floor(ctx.sampleRate*len),ctx.sampleRate), arr=buf.getChannelData(0);for(let i=0;i<arr.length;i++){const t=i/arr.length;arr[i]=(Math.random()*2-1)*Math.sin(t*Math.PI)*(kind==="pen"?.11:.17)}const src=ctx.createBufferSource(),filter=ctx.createBiquadFilter();filter.type="bandpass";filter.frequency.value=kind==="pen"?2400:900;filter.Q.value=.8;src.buffer=buf;src.connect(filter);filter.connect(ctx.destination);src.start()}catch{}}
const find=id=>data().books.find(b=>b.id===id);
function title(){const s=state();return s.ending?.name||data().title}
function head(t,sub=""){return '<div class="workspace-head"><div><p class="eyebrow">THE LIBRARY</p><h1>'+esc(t)+'</h1></div>'+(sub?'<span class="pill">'+esc(sub)+'</span>':'')+'</div>'}
function setView(v){if(busy)return;if(v==="book"&&view!=="book")reading=false;view=v;render();window.scrollTo({top:0,behavior:"instant"})}
function render(){const s=state();$("#home").textContent="["+title()+"]";document.title="["+title()+"]";$("#sound").textContent=store.sound?"소리 켜짐":"소리 꺼짐";$("#sound").setAttribute("aria-pressed",String(store.sound));nav.hidden=view==="home"||view==="intro"||view==="ending";nav.innerHTML=[["book","마법의 책"],["clues","책갈피"],["register","방문자 명부"],["shelf","개인 서가"]].map(([v,t])=>'<button data-view="'+v+'" class="'+(view===v?"active":"")+'">'+t+(v==="clues"?'<span class="badge">'+s.clues.length+'</span>':'')+'</button>').join("");
if(view==="home")home();else if(view==="intro")intro();else if(view==="book")book();else if(view==="clues")clues();else if(view==="register")register();else if(view==="shelf")shelf();else if(view==="ending")ending();save()}
function home(){main.innerHTML='<section class="hero"><div class="cover"><div class="ornament">✦</div><h1>['+esc(title())+']</h1><p>한 권의 기록, 하나의 이름</p></div><p>기록을 읽고 흩어진 이름을 찾아내십시오.<br>마지막으로 남은 한 권의 제목은 무엇일까요?</p><div class="hero-actions"><button class="primary" data-action="start">도서관 입장</button><button data-action="new">새 기록</button><button data-action="intro">프롤로그</button><button data-view="shelf">개인 서가</button><button data-action="switch">'+(mode==="main"?"기능 시험판":"본편으로 돌아가기")+'</button></div><div class="hint">'+(mode==="main"&&!data().ready?"본편 집필 중 · 기능 시험판에서 모든 기능을 체험할 수 있습니다.":"기능 시험판 · 본편과 별도의 기록입니다.")+'</div></section>'}
function intro(){
  const s=state(),first=find(data().start);
  const firstTitle=first?.title||"";
  if(firstTitle&&!s.clues.some(c=>c.id==="intro-first-title"))s.clues.push({id:"intro-first-title",text:firstTitle,source:"프롤로그"});
  main.innerHTML='<section class="intro-scene"><div class="intro-paper"><div class="intro-ornament" aria-hidden="true">✦</div><h1>프롤로그</h1>'+window.LIBRARY_INTRO.paragraphs.map(p=>'<p>'+esc(p)+'</p>').join("")+'<blockquote class="intro-note">「<span>'+esc(firstTitle)+'</span>」</blockquote><p class="intro-last">'+esc(window.LIBRARY_INTRO.last)+'</p><button class="primary" data-action="intro-continue">책을 펼친다</button></div></section>';
}
function enterLibrary(){reading=false;setView(state().introSeen?"book":"intro")}
function finishIntro(){state().introSeen=true;reading=false;setView("book")}
function content(parts,b,offset){return (parts||[]).map((p,i)=>p.clue?'<span class="'+(p.highlight?"clue":"plain-clue")+'" '+(!p.highlight?'tabindex="0" role="button" aria-label="문장 기록" ':'')+'data-clue="'+esc(p.clue)+'" data-book="'+esc(b.id)+'" data-segment="'+(offset+i)+'">'+esc(p.text)+'</span>':esc(p.text)).join("")}
function acquire(p,b){if(!p.clue||state().clues.some(c=>c.id===p.clue))return false;state().clues.push({id:p.clue,text:p.text,book:b.id});save();return true}
function readPage(b,index){(b.pages[index]||[]).filter(p=>p.highlight).forEach(p=>acquire(p,b));let s=state();if(index===b.pages.length-1&&!s.read.includes(b.id)){s.read.push(b.id);save()}}
function readerMarkup(b,index){
  if(!b.pages[index])return '<div class="page-label">'+esc(b.title)+'</div><div class="number">✦</div>';
  const body=content(b.pages[index],b,0);
  return '<div class="page-label">'+esc(b.title)+'</div>'+(index===0?'<h2>'+esc(b.title)+'</h2>':'')+'<p>'+body+'</p><div class="number">'+(index+1)+' / '+b.pages.length+'</div>';
}
function book(){
  const s=state();
  if(!reading){
    main.innerHTML=head("마법의 책",mode==="demo"?"기능 시험판":"")+'<div class="book search-book" id="book"><article class="page left search-blank" aria-hidden="true"><span class="search-ornament">✦</span></article><article class="page right search-page"><div class="search-center"><span class="quill" aria-hidden="true">✒</span><h2>어떤 책을 찾으시겠습니까?</h2><form class="search-form" id="search"><input id="query" aria-label="도서 제목" placeholder="도서 제목을 적으세요" autocomplete="off" maxlength="100" required><button type="submit">책 펼치기</button></form></div></article></div><div class="status" id="status" aria-live="polite"></div>';
    $("#search").addEventListener("submit",e=>{e.preventDefault();search($("#query").value)});
    $("#query").addEventListener("input",()=>sound("pen"));
    return;
  }
  const b=find(s.book)||find(data().start);
  if(!b){reading=false;book();return}
  const index=Math.max(0,Math.min(Math.floor(s.page/2)*2,Math.floor((b.pages.length-1)/2)*2));s.page=index;
  readPage(b,index);if(b.pages[index+1])readPage(b,index+1);
  main.innerHTML='<div class="workspace-head"><div><p class="eyebrow">기록 열람</p><h1>'+esc(b.title)+'</h1></div><button data-action="back-search" class="quiet return-search">← 이전</button></div><div class="book reader-book" id="book"><article class="page left">'+readerMarkup(b,index)+'</article><article class="page right'+(!b.pages[index+1]?' empty-facing':'')+'">'+readerMarkup(b,index+1)+'</article></div><div class="book-controls"><button data-action="prev" '+(index===0?"disabled":"")+'>← 이전 장</button><span>'+(index+1)+(b.pages[index+1]?" – "+(index+2):"")+' / '+b.pages.length+'</span><button data-action="next" '+(index+2>=b.pages.length?"disabled":"")+'>다음 장 →</button></div><div class="status" id="status" aria-live="polite"></div>';
  updateBadge();
}
function updateBadge(){const n=nav.querySelector(".badge");if(n)n.textContent=state().clues.length}
const pause=ms=>new Promise(r=>setTimeout(r,ms));
// A real double-sided leaf rotates around the spine; a second page remains beneath.
function motionReduced(){return window.matchMedia?.("(prefers-reduced-motion: reduce)").matches??false}
function sheetFace(markup,side){const face=document.createElement("div");face.className="turn-face "+side;face.innerHTML=markup||'<div class="turn-paper-line"></div>';return face}
function setTurning(on){
  const el=$("#book");if(!el)return;
  el.classList.toggle("turning",on);
  if(on){el.setAttribute("aria-busy","true");document.querySelectorAll("#main input,#main button,#nav button,#home").forEach(x=>{if(!x.disabled){x.dataset.turnDisabled="1";x.disabled=true}})}
  else{el.removeAttribute("aria-busy");document.querySelectorAll("[data-turn-disabled]").forEach(x=>{x.disabled=false;delete x.dataset.turnDisabled})}
}
async function turnLeaf({reverse=false,duration=480,front="",back="",under=null}={}){
  const bookEl=$("#book");let reader=bookEl?.querySelector(".page.right");if(reader&&!reader.offsetHeight)reader=bookEl.querySelector(".page.left");if(!bookEl||!reader)return;
  if(motionReduced()){if(under!==null)reader.innerHTML=under;return}
  const frame=document.createElement("div");frame.className="turn-layer";frame.setAttribute("aria-hidden","true");frame.inert=true;
  // Match the real reading page (also when pages stack on a phone).
  Object.assign(frame.style,{top:reader.offsetTop+"px",left:reader.offsetLeft+"px",width:reader.offsetWidth+"px",height:reader.offsetHeight+"px"});
  const sheet=document.createElement("div");sheet.className="turn-sheet"+(reverse?" reverse-turn":"");sheet.style.setProperty("--turn-duration",duration+"ms");
  sheet.append(sheetFace(front,"front"),sheetFace(back,"back"));
  frame.append(sheet);bookEl.append(frame);
  if(under!==null)reader.innerHTML=under;
  sound("page");
  await new Promise(resolve=>{let timer;const finish=()=>{clearTimeout(timer);sheet.removeEventListener("animationend",finish);frame.remove();resolve()};sheet.addEventListener("animationend",finish,{once:true});timer=setTimeout(finish,duration+180)});
}
async function manualPage(direction){
  if(busy||!reading)return;const s=state(),b=find(s.book);if(!b)return;
  const target=s.page+direction*2;if(target<0||target>=b.pages.length)return;
  const oldRight=readerMarkup(b,s.page+1),nextRight=readerMarkup(b,target+1),oldLeft=readerMarkup(b,s.page),nextLeft=readerMarkup(b,target);
  busy=true;setTurning(true);
  try{
    await turnLeaf({reverse:direction<0,duration:720,front:direction>0?oldRight:nextRight,back:direction>0?nextLeft:oldLeft,under:direction>0?nextRight:oldRight});
    s.page=target;
  }finally{busy=false;setTurning(false);render()}
}
async function backSearch(){
  if(busy||!reading)return;busy=true;setTurning(true);
  try{await turnLeaf({reverse:true,duration:610,front:'<div class="turn-paper-line"></div>',back:$("#book .page.left")?.innerHTML||""});reading=false}
  finally{busy=false;setTurning(false);render();window.scrollTo({top:0,behavior:"instant"})}
}
async function search(q){
  if(busy||reading)return;busy=true;
  const b=data().books.find(b=>b.title===q.trim().normalize("NFC"));
  const blank='<div class="turn-paper-line"></div>', inscription='<p class="turn-inscription">'+esc(q)+'</p>';
  setTurning(true);$("#status").textContent="책을 찾고 있습니다…";
  try{
    for(let i=0;i<3;i++)await turnLeaf({duration:[480,360,440][i],front:i===0?inscription:blank,back:blank});
    if(!b){for(let i=0;i<3;i++)await turnLeaf({reverse:true,duration:[400,300,480][i],front:i===2?inscription:blank,back:blank});$("#query").value="";$("#status").textContent="그 이름의 책은 찾을 수 없습니다.";return}
    const missing=(b.requires||[]).filter(id=>!state().read.includes(id));
    if(missing.length||(b.password&&!state().unlocked.includes(b.id))){$("#status").textContent="열람이 제한된 도서입니다.";lock(b);return}
    openBook(b);
  }finally{busy=false;setTurning(false)}
}
function openBook(b){state().book=b.id;state().page=0;view="book";reading=true;render();sound("page");updateBadge()}
function lock(b){const missing=(b.requires||[]).filter(id=>!state().read.includes(id));modal.innerHTML='<p class="eyebrow">RESTRICTED</p><h2>'+esc(b.title)+'</h2><p>열람 조건을 충족해야 이 기록을 열 수 있습니다.</p><ul class="lock-list">'+(b.requires||[]).map(id=>'<li class="'+(state().read.includes(id)?"done":"pending")+'">'+(state().read.includes(id)?"☑ "+esc(find(id)?.title):"☐ 아직 열람하지 않은 선행 도서")+'</li>').join("")+(b.password?'<li>☐ 암호 확인</li>':'')+'</ul><form id="unlock">'+(b.password?'<input name="password" aria-label="비밀번호" placeholder="비밀번호" '+(missing.length?"disabled":"")+' required>':'')+'<div class="actions"><button class="primary" '+(missing.length?"disabled":"")+'>열람하기</button><button type="button" data-action="close">닫기</button></div><p id="lock-error" role="status"></p></form>';modal.showModal();$("#unlock").onsubmit=e=>{e.preventDefault();if(missing.length)return;const pass=new FormData(e.target).get("password");if(b.password&&pass!==b.password){$("#lock-error").textContent="암호가 일치하지 않습니다.";return}if(!state().unlocked.includes(b.id))state().unlocked.push(b.id);modal.close();openBook(b)}}
function clues(){const s=state();main.innerHTML=head("책갈피",s.clues.length+"개 발견")+'<section class="panel"><div class="card-list">'+(s.clues.length?s.clues.map(c=>'<article class="record"><small>'+esc(c.source||find(c.book)?.title||"기록")+'</small><p>'+esc(c.text)+'</p>'+(c.book?'<button data-reopen="'+esc(c.book)+'">도서 다시 열기</button>':'<button data-action="intro">프롤로그 다시 보기</button>')+'</article>').join(""):'<div class="empty">아직 기록된 단서가 없습니다.</div>')+'</div><h2 style="font-size:17px;margin-top:28px">나의 메모</h2><textarea id="notes" rows="5" placeholder="추리한 내용을 적어 두세요." style="width:100%;background:#19171d;color:#e9ddc5;border:1px solid #675442;padding:12px;resize:vertical">'+esc(s.notes)+'</textarea></section>';$("#notes").oninput=e=>{s.notes=e.target.value;save()}}
const getEntry=id=>state().entries[id]??(state().entries[id]={name:"",job:"",status:"",cause:""});
function register(){const s=state();main.innerHTML=head("방문자 명부",data().visitors.length+"명")+'<section class="panel"><p class="muted">기록을 대조하여 모든 방문자의 정보를 작성하십시오. 개별 정답은 공개되지 않습니다.</p><div class="entry-grid">'+data().visitors.map(v=>{const a=getEntry(v.id);return '<article class="entry" data-id="'+v.id+'"><h3>방문 번호 '+v.id+'</h3><div class="fields"><label>성명<input data-field="name" value="'+esc(a.name)+'" autocomplete="off"></label><label>직업<input data-field="job" value="'+esc(a.job)+'"></label><label>생사<select data-field="status"><option value="">미확인</option>'+["생존","사망"].map(x=>'<option '+(a.status===x?"selected":"")+'>'+x+'</option>').join("")+'</select></label><label>사인<input data-field="cause" value="'+esc(a.cause)+'" '+(a.status!=="사망"?"disabled":"")+'></label></div></article>'}).join("")+'</div><div class="actions"><button class="primary" data-action="check-register" '+(!data().ready?"disabled":"")+'>명부 제출</button>'+(s.completed?'<button data-action="exit">퇴관 절차</button>':'')+'</div><div class="status" id="reg-status" role="status">'+(!data().ready?"본편 집필 완료 후 명부 제출이 활성화됩니다.":"")+'</div></section>';main.querySelectorAll("[data-field]").forEach(el=>el.addEventListener("input",()=>{const a=getEntry(el.closest(".entry").dataset.id);a[el.dataset.field]=el.value;if(el.dataset.field==="status"){const cause=el.closest(".entry").querySelector('[data-field="cause"]');cause.disabled=el.value!=="사망";if(cause.disabled){a.cause="";cause.value=""}}s.completed=false;save()}))}
const normalize=s=>String(s??"").trim().replace(/\s+/g,"").normalize("NFC");
function checkRegister(){const s=state();if(!data().ready)return;const missing=data().visitors.some(v=>{const a=getEntry(v.id);return !a.name.trim()||!a.job.trim()||!a.status||(a.status==="사망"&&!a.cause.trim())});if(missing){$("#reg-status").textContent="아직 빈칸이 남아 있습니다.";return}const correct=data().visitors.every(v=>v.answer&&["name","job","status","cause"].every(k=>normalize(getEntry(v.id)[k])===normalize(v.answer[k])));if(!correct){$("#reg-status").textContent="기록이 일치하지 않습니다. 명부를 다시 검토하십시오.";return}s.completed=true;save();exit()}
function exit(){if(!state().completed||!data().ready)return;modal.innerHTML='<p class="eyebrow">FINAL RECORD</p><h2>이 책의 제목을 적어 주십시오.</h2><p>방문자 전원의 기록이 확인되었습니다. 본인의 성명을 기입하면 퇴관 절차가 완료됩니다.</p><form id="exit-form"><input name="name" aria-label="본인 성명" required autocomplete="off"><div class="actions"><button class="primary">이름 확정</button><button type="button" data-action="close">취소</button></div><p id="exit-error" role="status"></p></form>';modal.showModal();$("#exit-form").onsubmit=e=>{e.preventDefault();const name=String(new FormData(e.target).get("name")).trim();const v=data().visitors.find(v=>v.answer?.name===name);if(!v){$("#exit-error").textContent="명부에 없는 이름입니다.";return}modal.innerHTML='<h2>['+esc(name)+']</h2><p>이 이름으로 기록을 마치겠습니까?</p><div class="actions"><button class="primary" data-confirm-name="'+esc(v.id)+'">확정</button><button data-action="close">다시 생각하기</button></div>'}}
function complete(v){const s=state();s.ending={id:v.id,name:v.answer.name};if(!s.endings.includes(v.id))s.endings.push(v.id);for(const visitor of data().visitors)if(visitor.bookIds.length&&visitor.bookIds.every(id=>s.read.includes(id))&&!s.archive.includes(visitor.id))s.archive.push(visitor.id);modal.close();save();setView("ending")}
function ending(){const v=data().visitors.find(x=>x.id===state().ending?.id);main.innerHTML='<section class="hero"><div class="cover"><div class="ornament">✦</div><h1>['+esc(title())+']</h1><p>THE END</p></div><p>'+esc(v?.ending||"기록이 마무리되었습니다.")+'</p><div class="hero-actions"><button class="primary" data-view="home">표지로 돌아가기</button><button data-view="shelf">개인 서가</button></div></section>'}
function shelf(){const s=state();main.innerHTML=head("개인 서가",s.archive.length+" / "+data().visitors.length)+'<section class="panel"><p class="muted">관련 도서를 모두 열람하고 엔딩에 도달하면 해당 인물의 기록을 한 권으로 이어 읽을 수 있습니다.</p><div class="shelf">'+data().visitors.map(v=>{const unlocked=s.archive.includes(v.id), n=v.bookIds.filter(id=>s.read.includes(id)).length;return '<button data-archive="'+v.id+'" '+(unlocked?"":"disabled")+'><span>✦</span><strong>'+esc(unlocked?v.answer?.name:"미완성 기록")+'</strong><small>'+v.id+" · "+n+"/"+(v.bookIds.length||"?")+'</small></button>'}).join("")+'</div></section>'}
function showArchive(id){const v=data().visitors.find(v=>v.id===id);if(!v||!state().archive.includes(id))return;main.innerHTML=head(v.answer.name+"의 기록","개인 서가")+'<section class="panel"><button data-view="shelf">← 서가</button>'+v.bookIds.map(id=>{let b=find(id);return b?'<article class="record" style="margin-top:15px"><h3>'+esc(b.title)+'</h3>'+b.pages.map(p=>'<p>'+p.map(x=>esc(x.text)).join("")+'</p>').join("")+'</article>':""}).join("")+'</section>'}
function reset(){modal.innerHTML='<h2>새 기록을 시작할까요?</h2><p>현재 회차의 추리와 단서는 초기화됩니다. 엔딩과 개인 서가는 남습니다.</p><div class="actions"><button class="primary" data-action="reset-confirm">새 기록 시작</button><button data-action="close">취소</button></div>';modal.showModal()}
document.addEventListener("click",e=>{const el=e.target.closest("button,[data-clue]");if(!el||busy)return;if(el.dataset.clue){const b=find(el.dataset.book);const p=b?.pages.flat().find(p=>p.clue===el.dataset.clue);if(p&&acquire(p,b)){updateBadge();$("#status").textContent="책갈피에 단서가 기록되었습니다.";el.classList.add("clue");sound("pen")}return}if(el.dataset.view){setView(el.dataset.view);return}if(el.dataset.reopen){const b=find(el.dataset.reopen);if(b)openBook(b);return}if(el.dataset.archive){showArchive(el.dataset.archive);return}if(el.dataset.confirmName){const v=data().visitors.find(v=>v.id===el.dataset.confirmName);if(v)complete(v);return}switch(el.dataset.action){case"start":enterLibrary();break;case"intro":setView("intro");break;case"intro-continue":finishIntro();break;case"guide":{const b=find(data().start);if(b)openBook(b);break}case"back-search":backSearch();break;case"new":reset();break;case"reset-confirm":{const prev=state();store.slots[mode]={...blank(),archive:prev.archive,endings:prev.endings};modal.close();reading=false;setView("intro");break}case"switch":reading=false;mode=mode==="main"?"demo":"main";setView("home");break;case"prev":case"next":manualPage(el.dataset.action==="next"?1:-1);break;case"check-register":checkRegister();break;case"exit":exit();break;case"close":modal.close();break}});
document.addEventListener("keydown",e=>{if(e.target.matches(".plain-clue")&&(e.key==="Enter"||e.key===" ")){e.preventDefault();e.target.click()}});
$("#home").onclick=()=>setView("home");$("#sound").onclick=()=>{store.sound=!store.sound;$("#sound").textContent=store.sound?"소리 켜짐":"소리 꺼짐";$("#sound").setAttribute("aria-pressed",String(store.sound));save()};render();
