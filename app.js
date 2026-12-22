const paths = {
 feather:'M20 3c-7 0-13 4-14 12l-3 6 6-3C17 17 21 10 20 3ZM4 20 15 9M8 16h6',
 pen:'M4 20l4-1 12-12-4-4L4 15zM13 6l4 4M4 15l4 4',
 archive:'M3 7h7l2 2h9v11H3zM3 7V4h7l2 3h9v2',
 guide:'M4 4h6a3 3 0 0 1 3 3v13a4 4 0 0 0-4-2H4zM13 7a3 3 0 0 1 3-3h5v14h-5a4 4 0 0 0-3 2',
 user:'M20 21v-2a7 7 0 0 0-14 0v2M13 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8',
 chevron:'M9 6l6 6-6 6',
 spark:'M12 2l2.5 7.5L22 12l-7.5 2.5L12 22l-2.5-7.5L2 12l7.5-2.5z',
 game:'M7 7h10c3 0 4 4 5 9 1 4-3 5-5 2l-2-2H9l-2 2c-2 3-6 2-5-2 1-5 2-9 5-9ZM7 10v5m-2-2.5h4m7-1h.1m2 3h.1',
 book:'M3 5h7l2 2 2-2h7v14h-7l-2 2-2-2H3zM12 7v14',
 copy:'M8 8h12v13H8zM16 8V3H3v13h5',
 save:'M4 3h14l3 3v15H3V3zM7 3v6h10V3M7 21v-8h10v8',
 refresh:'M20 8a8 8 0 0 0-14-2L3 9m0-6v6h6m-5 7a8 8 0 0 0 14 2l3-3m0 6v-6h-6',
 trash:'M4 7h16M9 7V4h6v3M7 7l1 14h8l1-14M10 10v8m4-8v8',
 sliders:'M4 6h16M4 12h16M4 18h16M8 4v4m8 2v4m-6 2v4',
 close:'M6 6l12 12M18 6 6 18'
};
const icon = n => `<svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><path d="${paths[n]||''}"/></svg>`;
const esc = s => String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const genres=['판타지','SF','미스터리','로맨스','모험','드라마','공포'];
const defaults=()=>({type:'game',topic:'',genre:'판타지',characters:'',relations:'',world:'',goal:'',play:'',length:'보통',detail:'보통',mood:'몽환적',audience:'일반'});
const readStore=(key,fallback)=>{try{return JSON.parse(localStorage.getItem(key))??fallback}catch{return fallback}};
const writeStore=(key,value)=>{localStorage.setItem(key,JSON.stringify(value))};
let profile=readStore('seosa-profile',''), form=defaults(), page='studio', current=null, previous=null, selected='current', busy=false, count=0, errors={}, revisionText='', toastTimer;
const app=document.querySelector('#app');
const sample={title:'유리 숲의 마지막 등불',conditions:{type:'game',genre:'판타지',mood:'몽환적',length:'보통'},paragraphs:[
 ['도입','해가 지면 유리처럼 투명한 나무들이 별빛을 품었다. 숲의 끝에 사는 지도 제작자 연우는 매일 밤 꺼져 가는 등불을 돌보았다. 어느 저녁, 등불 안에서 아직 가 보지 못한 길의 지도가 떠올랐다.'],
 ['전개','연우는 숲의 문을 지키는 소년 해진과 함께 지도에 새겨진 호수로 향했다. 길을 찾을수록 숲의 나무들은 하나씩 빛을 잃었다. 두 사람은 등불이 숲의 기억을 모아 길을 만든다는 사실을 알아냈다.'],
 ['결말','호수 한가운데서 연우는 등불을 내려놓았다. 지도는 사라졌지만 숲의 별빛이 돌아왔다. 두 사람은 기억에 의지해 집으로 걸었고, 이튿날부터 누구나 숲의 길을 그릴 수 있도록 지도를 함께 만들었다.']
]};
const selectedStory=()=>selected==='previous'&&previous?previous:current;
function toast(msg){let el=document.querySelector('#toast');el.textContent=msg;el.className='show';clearTimeout(toastTimer);toastTimer=setTimeout(()=>el.className='',2800)}
function navButton(id,label,i){return `<button type="button" data-page="${id}" class="${page===id?'active':''}" aria-label="${label}" ${page===id?'aria-current="page"':''}>${icon(i)}<span>${label}</span></button>`}
function field(label,key,placeholder,max=150,kind='input',required=false){
 const id='f-'+key, val=esc(form[key]);
 return `<div class="field"><label for="${id}">${label}${required?'<span class="required">*</span>':''}</label>${kind==='textarea'? `<textarea id="${id}" data-field="${key}" maxlength="${max}" placeholder="${esc(placeholder)}" class="${errors[key]?'invalid':''}">${val}</textarea>`:`<input id="${id}" data-field="${key}" maxlength="${max}" value="${val}" placeholder="${esc(placeholder)}" class="${errors[key]?'invalid':''}" ${required?'aria-required="true"':''}>`}${errors[key]?'<span class="error">필수 항목을 입력해 주세요.</span>':''}</div>`;
}
function selectField(label,key,options){return `<div class="field"><label for="f-${key}">${label}</label><select id="f-${key}" data-field="${key}">${options.map(v=>`<option ${v===form[key]?'selected':''}>${v}</option>`).join('')}</select></div>`}
function formPanel(){
 return `<section class="panel"><div class="panelhead"><div><h2>창작 조건</h2><p>이야기의 방향을 설정해 주세요.</p></div><span class="headicon">${icon('sliders')}</span></div>
 <form id="create-form" class="formbody" novalidate>
 <div class="sectiontitle"><span class="num">01</span> 기본 설정</div>
 <div class="typebar" aria-label="이야기 유형">${[['game','게임 이야기','game'],['novel','소설 이야기','book']].map(([v,l,i])=>`<button type="button" data-type="${v}" aria-pressed="${form.type===v}" class="${form.type===v?'active':''}">${icon(i)}${l}</button>`).join('')}</div>
 ${field('이야기 주제','topic','예: 기억을 잃은 여행자가 별의 도시를 찾는다',200,'textarea',true)}
 <div class="field"><span class="label" id="genre-label">장르<span class="required">*</span></span><div class="choices" role="group" aria-labelledby="genre-label">${genres.map(g=>`<button type="button" class="chip ${form.genre===g?'selected':''}" data-genre="${g}" aria-pressed="${form.genre===g}">${g}</button>`).join('')}</div>${errors.genre?'<span class="error">장르를 선택해 주세요.</span>':''}</div>
 <div class="divider"></div><div class="sectiontitle"><span class="num">02</span> 세부 조건 <span class="muted">선택</span></div>
 ${field('등장인물','characters','예: 지도 제작자 연우, 수수께끼의 안내인',300)}
 ${field('인물 관계','relations','예: 서로를 믿지 못하는 동료',200)}
 ${form.type==='game'? `${field('게임 세계관','world','예: 기억을 보관하는 공중 도시',250)}<div class="grid2">${field('게임 목표','goal','예: 잃어버린 기록 찾기',150)}${field('플레이 방식','play','예: 탐험과 선택',150)}</div>`:''}
 <div class="grid2">${selectField('분량','length',['짧게','보통','길게'])}${selectField('상세도','detail',['간결','보통','상세'])}${selectField('분위기','mood',['몽환적','따뜻함','긴장감','어두움','유쾌함'])}${selectField('대상 독자','audience',['일반','청소년','성인'])}</div>
 <div class="divider"></div><button class="primary generate" type="submit" ${busy?'disabled':''}>${icon('spark')} 이야기 생성하기</button><p class="hint">입력한 조건으로 시작부터 결말까지 작성합니다.</p>
 </form></section>`;
}
function storyPanel(){
 const story=selectedStory()||sample, isSample=!current;
 return `<div><section class="panel previewpanel"><div class="panelhead"><div><h2>${isSample?'예시 이야기':'이야기 결과'}</h2><p>${isSample?'완성된 이야기의 예시를 살펴보세요.':'생성된 전체 이야기를 읽고 활용하세요.'}</p></div><span class="headicon">${icon('book')}</span></div>
 <div class="cover"><div class="covertext"><small>${isSample?'STORY SAMPLE':'STORY DRAFT'}</small><h3>${esc(story.title)}</h3></div></div>
 <div class="reading">
 ${busy?'<div class="loading"><span class="spinner"></span> 이야기를 작성하고 있습니다. 기존 결과는 계속 볼 수 있습니다.</div>':''}
 <div class="tagrow"><span class="tag">${story.conditions.type==='game'?'게임 이야기':'소설 이야기'}</span><span class="tag">${esc(story.conditions.genre)}</span><span class="tag">${esc(story.conditions.mood)}</span></div>
 ${previous? `<div class="compare"><button class="chip ${selected==='previous'?'selected':''}" data-select="previous">이전 결과</button><button class="chip ${selected==='current'?'selected':''}" data-select="current">새 결과</button></div>`:''}
 <div class="storytext">${(isSample?story.paragraphs.slice(0,2):story.paragraphs).map(([h,p])=>`<h3>${esc(h)}</h3><p>${esc(p)}</p>`).join('')}</div>
 <div class="readfoot">${isSample?`<button class="secondary" data-action="sample">${icon('book')} 예시 전체 보기</button>`:`<button class="secondary" data-action="copy">${icon('copy')} 복사</button><button class="secondary" data-action="save">${icon('save')} ${profile&&story.saved?'저장됨':'저장'}</button>`}</div>
 </div></section>
 ${current?`<section class="panel revision"><h2>이야기 다시 쓰기</h2><p class="muted">바꾸고 싶은 전개나 결말을 적거나 왼쪽 조건을 변경하세요.</p><label for="revision-text">수정 지시</label><textarea id="revision-text" maxlength="500" placeholder="예: 조력자의 숨겨진 동기를 중심으로 결말을 바꿔 주세요.">${esc(revisionText)}</textarea><div class="revisionactions"><button class="secondary" data-action="revise" ${busy?'disabled':''}>${icon('refresh')} 수정 지시로 재작성</button><button class="ghost" data-action="reconfigure" ${busy?'disabled':''}>변경 조건으로 재작성</button></div></section>`:''}</div>`;
}
function archive(){
 if(!profile)return `<section class="panel empty"><h2>저장된 작업</h2><p>이야기를 보관하려면 로컬 프로필로 로그인해 주세요.</p><button class="primary" data-action="profile">프로필 로그인</button></section>`;
 let list=readStore('seosa-archive:'+profile,[]);
 return `<section class="panel"><div class="panelhead"><div><h2>내 이야기</h2><p>이 브라우저에 보관한 작업입니다.</p></div></div>${list.length?list.map(s=>`<div class="archiveitem"><div><h3>${esc(s.title)}</h3><p class="muted">${esc(s.conditions.genre)} · ${esc(s.date)}</p></div><div class="actions"><button class="secondary" data-open="${esc(s.id)}">다시 열기</button><button class="ghost" data-delete="${esc(s.id)}" aria-label="${esc(s.title)} 삭제">${icon('trash')} 삭제</button></div></div>`).join(''):'<div class="empty">저장된 이야기가 없습니다.</div>'}</section>`;
}
function guide(){return `<section class="panel"><div class="panelhead"><h2>작업실 이용 안내</h2></div><div class="formbody storytext"><h3>1. 조건 설정</h3><p>게임 또는 소설을 선택하고 주제와 장르를 입력하세요. 인물, 세계관과 분위기 등은 선택 사항입니다.</p><h3>2. 이야기 생성</h3><p>생성 버튼을 누르면 도입부터 결말까지 작성된 이야기를 확인할 수 있습니다. 이 버전은 브라우저의 로컬 이야기 생성 규칙을 사용합니다.</p><h3>3. 수정과 활용</h3><p>수정 지시를 입력하거나 창작 조건을 바꿔 새 이야기를 작성하세요. 이전 결과와 새 결과를 선택해 비교하고 복사할 수 있습니다.</p><h3>4. 작업 보관</h3><p>로컬 프로필에 로그인하면 이야기를 이 브라우저에 저장하고 다시 열거나 삭제할 수 있습니다. 프로필은 기기 내 구분용이며 실제 인증을 제공하지 않습니다.</p></div></section>`}
function render(){
 const name=page==='studio'?'이야기 작업실':page==='archive'?'저장된 작업':'이용 안내';
 app.innerHTML=`<div class="shell"><aside class="sidebar"><div class="brand"><span class="brandmark">${icon('feather')}</span><div><div class="brandname">서사공방</div><div class="brandenglish">STORY WORKS</div></div></div>
 <div class="navlabel">WORKSPACE</div><nav class="nav" aria-label="주 메뉴">${navButton('studio','이야기 작업실','pen')}${navButton('archive','저장된 작업','archive')}${navButton('guide','이용 안내','guide')}</nav>
 <div class="sidebottom"><button class="profile" data-action="profile" aria-label="프로필 설정"><span class="avatar">${icon('user')}</span><span class="profiletext">${esc(profile||'방문 사용자')}<small>${profile?'로컬 프로필':'프로필 로그인'}</small></span><span class="chev">${icon('chevron')}</span></button></div></aside>
 <main class="main"><header class="topbar"><div class="crumb"><span>작업 공간</span>${icon('chevron')}<strong>${name}</strong></div><span class="status">로컬 작업 공간</span></header>
 <div class="content"><div class="pagehead"><div class="eyebrow">${page==='studio'?'CREATIVE STUDIO':page==='archive'?'STORY LIBRARY':'USER GUIDE'}</div><h1>${name}</h1><p class="intro">${page==='studio'?'주제와 장르를 설정하고, 나만의 이야기를 완성해 보세요.':page==='archive'?'보관한 이야기를 찾아 다시 이어가세요.':'이야기 작업실의 사용 방법을 확인하세요.'}</p></div>
 ${page==='studio'?`<div class="workspace">${formPanel()}${storyPanel()}</div>`:page==='archive'?archive():guide()}</div></main></div>`;
 if(busy)app.querySelectorAll('#create-form input, #create-form textarea, #create-form select, #create-form button, #revision-text, [data-select]').forEach(el=>el.disabled=true);
}

const worlds={
 '판타지':['별빛을 모으는 숲','잊힌 문지기','빛을 품은 지도','숲의 기억'],
 'SF':['궤도 위의 도시','기록 기술자','오래된 신호기','도시의 통신망'],
 '미스터리':['안개 낀 항구','기록 보관인','찢어진 편지','사라진 기록'],
 '로맨스':['비 내리는 작은 역','서점 주인','전하지 못한 편지','두 사람의 약속'],
 '모험':['바람 부는 고원','길잡이','낡은 나침반','오래된 길'],
 '드라마':['겨울의 작은 마을','도서관 사서','빛바랜 수첩','마을의 기억'],
 '공포':['불이 꺼진 산장','야간 관리인','멈춘 시계','산장의 메아리']
};
const plots={
 '판타지':[
  ['지도에 나타난 길은 해가 지면 사라졌다.','안내인은 숲의 문이 잊힌 이름을 기억하는 사람에게만 열린다고 말했다. 두 사람은 지도에 없는 호수에서 그 이름의 흔적을 찾았다.','호수에 비친 별을 따라 이름을 부르자 문이 열렸다. 두 사람은 발견한 길을 마을에 알렸고, 숲은 다시 여행자에게 빛을 내주었다.'],
  ['문을 열려던 시도는 번번이 실패했다.','기록을 대조하던 두 사람은 문을 닫은 사람이 안내인이라는 사실을 알아냈다. 안내인은 숲의 기억을 지키려고 그랬다고 털어놓았다.','문을 여는 대신 두 사람은 기억을 마을 사람들과 나누기로 했다. 사람들은 함께 새 길을 만들었고 숲은 그대로 남았다.'],
  ['안내인은 길을 잃을까 두려워 처음에는 동행을 거절했다.','홀로 길을 찾던 주인공은 같은 장소로 돌아오고 있음을 깨달았다. 다시 만난 안내인과 기억을 맞춰 보니 길은 두 사람이 함께 걸을 때만 나타났다.','두 사람은 등불을 나누어 들고 숲을 빠져나왔다. 이후 마을에는 길을 잃은 이와 동행하는 약속이 생겼다.']
 ],
 'SF':[
  ['도시의 통신망은 매일 같은 시각에 끊겼다.','안내인과 함께 신호를 추적하자 오래된 관측소에서 도시가 지운 기록이 발견됐다. 신호는 아직 작동 중인 탐사선에서 오고 있었다.','두 사람은 신호를 시민에게 공개했다. 시민들은 관측소를 다시 연결해 탐사선과 연락을 이어 갔다.'],
  ['신호를 복원하자 서로 다른 두 개의 응답이 돌아왔다.','기록을 비교한 두 사람은 하나가 오래된 자동 응답임을 알아냈다. 다른 응답에는 도시 밖에서 길을 잃은 사람의 목소리가 담겨 있었다.','두 사람은 자동 응답을 끄고 직접 연락망을 열었다. 탐사선은 새 좌표를 받아 도시로 돌아올 수 있었다.'],
  ['기록 기술이 고장 나 도시의 기억이 조금씩 사라졌다.','안내인이 보관한 종이 기록과 신호기의 데이터를 맞춰 보자 오류가 시작된 지점이 드러났다. 두 사람은 기억을 복원할 방법을 찾았다.','기억은 완전히 돌아오지 않았지만 시민들은 새 기록을 함께 만들었다. 기술자는 관측소를 모두가 이용하는 기록실로 바꾸었다.']
 ],
 '미스터리':[
  ['편지에는 날짜와 부두 번호만 남아 있었다.','안내인과 부두의 기록을 대조하자 같은 날 두 사람이 서로 다른 이름으로 방문했다는 사실이 드러났다. 두 사람은 편지의 주인을 찾아 나섰다.','편지의 주인은 기록을 옮기던 사서였다. 사서는 빠진 기록을 돌려주었고 항구의 오래된 오해가 풀렸다.'],
  ['편지의 내용과 항구 사람들의 기억이 서로 달랐다.','안내인은 자신이 편지를 찢었다고 고백했다. 둘은 남은 조각을 맞춰 편지가 누군가를 숨기려던 것이었음을 알아냈다.','두 사람은 편지의 주인에게 먼저 진실을 전했다. 주인의 허락으로 기록이 바로잡혔고 항구 사람들은 오해를 풀었다.'],
  ['단서를 따라갈수록 처음의 의심은 틀린 것으로 밝혀졌다.','안내인이 뒤늦게 가져온 기록에는 사라진 날짜가 적혀 있었다. 두 사람은 그날의 방문자들을 만나 편지가 전달되지 않은 까닭을 알아냈다.','편지는 분실된 우편함에 남아 있었다. 두 사람은 편지를 수신인에게 돌려주고 기록의 빈칸을 채웠다.']
 ],
 '로맨스':[
  ['편지에는 오래전 함께 걷기로 했던 길이 적혀 있었다.','안내인과 함께 길을 따라가며 서로의 지난 선택을 알게 됐다. 두 사람은 헤어지기 전에 전하지 못했던 말을 꺼내기로 했다.','두 사람은 역 앞에서 각자의 마음을 전했다. 서둘러 미래를 정하는 대신 매주 같은 길을 함께 걷기로 약속했다.'],
  ['편지를 읽은 두 사람은 서로가 떠날 준비를 한다고 오해했다.','안내인이 편지를 쓴 사정을 밝히면서 오해가 풀리기 시작했다. 두 사람은 각자의 꿈을 포기하지 않고 만날 방법을 의논했다.','두 사람은 서로 다른 도시에서 지내면서도 편지를 주고받기로 했다. 역에서 나눈 인사는 새로운 만남의 약속이 되었다.'],
  ['비 때문에 길이 막혀 두 사람은 작은 역에 머물렀다.','처음에는 침묵하던 안내인이 편지에 담긴 기억을 이야기했다. 서로 다른 기억을 나누자 두 사람은 같은 날 서로를 기다렸다는 것을 알았다.','비가 그친 뒤 두 사람은 함께 걷기로 했다. 이번에는 마음을 숨기지 않겠다는 약속이 길의 끝을 따뜻하게 밝혔다.']
 ],
 '모험':[
  ['나침반은 북쪽 대신 지도에 없는 고개를 가리켰다.','안내인과 고개를 넘자 오래된 길이 무너져 있었다. 둘은 주변의 흔적을 살펴 우회로를 찾아야 했다.','두 사람은 마을로 이어지는 안전한 길을 찾아 돌아왔다. 새 지도 덕분에 다음 여행자들도 고원을 건널 수 있었다.'],
  ['나침반이 멈추면서 원래의 경로를 쓸 수 없게 됐다.','안내인은 자신이 알고 있던 지름길을 털어놓았다. 두 사람은 지름길이 마을의 물길을 막는다는 사실을 알아냈다.','둘은 지름길을 포기하고 긴 길을 개척했다. 마을은 물길을 지켰고 여행자에게 새로운 쉼터를 내주었다.'],
  ['홀로 고원에 오른 주인공은 안개 속에서 길을 잃었다.','돌아온 안내인과 각자의 흔적을 맞춰 보니 나침반은 오래된 쉼터를 가리키고 있었다. 두 사람은 그곳의 지도를 펼쳤다.','쉼터에서 길을 확인한 두 사람은 무사히 마을에 돌아왔다. 지도는 다음 원정대를 위해 쉼터에 남겨졌다.']
 ],
 '드라마':[
  ['수첩에는 마을 사람들이 잊고 지낸 약속이 적혀 있었다.','안내인과 함께 사람들을 만나며 약속이 지켜지지 못한 이유를 들었다. 서로의 사정을 알게 된 사람들은 다시 모이기로 했다.','마을 사람들은 약속을 새로 정하고 빈 도서관을 함께 열었다. 주인공은 첫 모임의 기록을 수첩에 남겼다.'],
  ['수첩의 기록은 마을에 전해진 이야기와 달랐다.','안내인은 오래전 자신의 선택이 기록에서 빠졌다고 고백했다. 두 사람은 관련된 이들을 찾아가 각자의 기억을 들었다.','모두의 기억을 담은 기록이 완성됐다. 마을은 지난 일을 인정하고 앞으로의 모임을 함께 준비했다.'],
  ['수첩의 마지막 장은 비어 있었고 모임은 취소될 위기에 놓였다.','안내인과 주인공은 사람들을 찾아다니며 모임이 필요한 이유를 들었다. 서로 다른 바람을 한 자리에 모을 방법이 필요했다.','두 사람은 작은 모임부터 시작했다. 비어 있던 마지막 장에는 다시 만난 사람들의 이름이 채워졌다.']
 ],
 '공포':[
  ['시계가 멈춘 뒤에도 복도에서 같은 발소리가 들렸다.','안내인과 소리의 방향을 살피자 오래된 녹음 장치가 발견됐다. 그러나 장치를 끈 뒤에도 창가에서는 희미한 메아리가 남았다.','두 사람은 새벽이 오기 전에 산장을 떠났다. 돌아본 창가에는 아무도 없었지만 시계는 다시 움직이고 있었다.'],
  ['복도의 메아리는 두 사람이 멈출 때마다 한 박자 늦게 멈췄다.','안내인은 오래된 산장 기록을 꺼냈다. 기록에는 닫힌 방의 벽을 통해 소리가 돌아온다고 적혀 있었고, 둘은 그 방을 열었다.','방 안의 낡은 장치를 멈추자 메아리가 사라졌다. 두 사람은 산장을 떠났지만 기록에 없던 마지막 소리의 정체는 끝내 알 수 없었다.'],
  ['시계를 들고 혼자 나가려 하자 문이 다시 같은 복도로 열렸다.','안내인이 돌아와 시계를 원래 자리에 놓자 복도의 소리가 멎었다. 두 사람은 어둠 속에서 출구의 불빛을 찾아 걸었다.','새벽빛이 비치자 문은 바깥으로 열렸다. 두 사람은 산장을 떠났고 시계는 그 자리에 멈춘 채 남았다.']
 ]
};
function makeStory(c,old=null,instruction=''){
 const kit=worlds[c.genre]||worlds['판타지'];
 const variant=old?((old.variant||0)+1)%3:0;
 const place=c.type==='game'&&c.world.trim()?c.world.trim():kit[0];
 const cast=c.characters.trim()||'지안';
 const object=kit[2], theme=c.topic.trim();
 const mood={
  '몽환적':'공기 속에는 별가루 같은 빛이 느리게 흘렀다.',
  '따뜻함':'창가의 작은 불빛만은 언제나처럼 따뜻했다.',
  '긴장감':'멀리서 들려온 발소리가 갑자기 멎었다.',
  '어두움':'해가 기울자 거리에는 긴 그림자만 남았다.',
  '유쾌함':'그때 고양이 한 마리가 세상에서 가장 중요한 일처럼 길을 가로질렀다.'
 }[c.mood]||'바람이 조용히 불어왔다.';
 const opening=`${place}에서 ${cast}에게 뜻밖의 소식이 전해졌다. 소식의 핵심은 ‘${theme.replace(/[.!?。]+$/,'')}’였다. 그 이야기를 확인하기 위해 찾아간 곳에는 ${object} 하나만 남아 있었다. ${mood}`;
 const plot=plots[c.genre][variant];
 const middle=`${cast}가 ${object}를 살펴보는 동안 길에서 만난 안내인이 다가왔다. ${plot[0]} ${plot[1]}`;
 const relationship=c.relations.trim()? `두 사람 사이에는 ‘${c.relations.trim()}’라는 사정이 있었다. 그럼에도 이번만은 서로의 말을 끝까지 듣기로 했다.`:'서로를 경계하던 두 사람은 한 번씩 단서를 맡아 살피며 신뢰를 쌓았다.';
 const game=c.type==='game'&&[c.goal,c.play].some(v=>v.trim())?`${c.goal.trim()?`그들이 이루려는 목표는 ‘${c.goal.trim()}’였다. `:''}${c.play.trim()?`‘${c.play.trim()}’의 방식으로 길을 탐색하며 선택의 결과를 확인해야 했다.`:''}`:'';
 const ending=plot[2];
 const title=variant===0?`${place}의 ${['마지막 단서','숨은 기록','약속된 길'][variant]}`:`${place}의 ${variant===1?'바뀐 지도':'돌아오는 길'}`;
 let paragraphs=[['도입',opening],['전개',middle],['갈등',relationship+(game?' '+game:'')]];
 if(c.length!=='짧게') paragraphs.push(['발견',`처음에 ${cast}는 쉽게 답을 찾을 수 있을 거라고 생각했다. 하지만 ${object}에 남은 흔적을 자세히 볼수록 알고 있던 사실과 맞지 않는 부분이 늘었다. 안내인은 서두르지 말고 이야기를 처음부터 다시 짚어 보자고 제안했다.`]);
 if(c.detail==='상세'||c.length==='길게') paragraphs.push(['전환',`${cast}는 ${object}를 다시 살펴보았다. 처음에는 의미 없어 보였던 흔적이 안내인의 기억과 맞아떨어졌다. 길을 고르는 순간마다 누군가의 선택이 남아 있었고, 두 사람은 그 선택이 지금의 상황을 만들었다는 것을 깨달았다.`]);
 if(c.length==='길게') paragraphs.push(['선택',`돌아갈 기회는 한 번뿐이었다. ${cast}는 지금까지 모은 단서를 하나씩 펼쳐 놓고 어떤 선택이 더 많은 사람에게 길을 남길 수 있을지 물었다. 안내인은 잠시 생각한 뒤 자신이 알고 있는 마지막 단서를 건넸다.`]);
 if(instruction.trim()) {
  const turn=/밝|희망|행복|따뜻/.test(instruction)?'두 사람은 서로를 믿고 주변 사람들에게 도움을 청했다. 함께 모인 사람들의 제안이 새로운 선택지를 열었다.':/어둡|긴장|비밀|반전/.test(instruction)?'마지막 순간에 드러난 기록은 지금까지 믿었던 설명을 뒤집었다. 두 사람은 누가 진실을 알고 있었는지 다시 살폈다.':'안내인은 자신이 놓쳤던 단서를 떠올렸다. 두 사람은 이전에 지나쳤던 장소를 다시 찾아 마지막 선택을 바꾸기로 했다.';
  paragraphs.push(['수정의 계기',turn]);
 }
 paragraphs.push(['결말',ending]);
 return {id:globalThis.crypto?.randomUUID?.()||String(Date.now())+Math.random(),title,conditions:{...c},paragraphs,variant,instruction};
}
function storyText(s){return s.title+'\n\n'+s.paragraphs.map(([h,p])=>h+'\n'+p).join('\n\n')}
function modal(title,body){
 const d=document.createElement('dialog');d.innerHTML=`<h2>${esc(title)}</h2>${body}`;
 document.body.append(d);d.addEventListener('close',()=>d.remove());d.showModal();return d;
}
function profileModal(onLogin){
 if(busy){toast('작성 중에는 프로필을 변경할 수 없습니다.');return}
 const d=modal('로컬 프로필',`<p>이 브라우저에서 이야기를 구분할 이름을 입력하세요. 실제 계정 인증은 제공하지 않습니다.</p>
 <form id="profile-form"><div class="field"><label for="profile-name">프로필 이름</label><input id="profile-name" maxlength="30" required value="${esc(profile)}" placeholder="예: 창작자"></div>
 <div class="actions"><button class="primary" type="submit">로그인</button>${profile?'<button class="secondary" type="button" id="logout">로그아웃</button>':''}<button class="ghost" type="button" id="cancel-profile">닫기</button></div></form>`);
 d.querySelector('#profile-form').onsubmit=e=>{e.preventDefault();const name=d.querySelector('#profile-name').value.trim();if(!name)return;
  try{writeStore('seosa-profile',name)}catch{toast('프로필을 저장할 수 없습니다.');return}
  if(profile&&profile!==name){current=null;previous=null;selected='current';form=defaults()}profile=name;d.close();render();toast('로컬 프로필로 로그인했습니다.');if(onLogin)onLogin();
 };
 d.querySelector('#cancel-profile').onclick=()=>d.close();
 if(d.querySelector('#logout'))d.querySelector('#logout').onclick=()=>{try{writeStore('seosa-profile','')}catch{toast('로그아웃하지 못했습니다.');return}profile='';current=null;previous=null;selected='current';form=defaults();d.close();render();toast('로그아웃했습니다.')};
}
function valid(c){
 errors={};if(!c.topic.trim())errors.topic=true;if(!c.genre)errors.genre=true;
 if(Object.keys(errors).length){render();document.querySelector('#f-topic')?.focus();toast('주제와 장르를 확인해 주세요.');return false}return true;
}
async function generate(mode='new'){
 if(busy)return;
 const base=selectedStory();
 if(mode!=='new'&&!base){toast('먼저 이야기를 생성해 주세요.');return}
 if(mode==='instruction'&&!revisionText.trim()){document.querySelector('#revision-text')?.focus();toast('수정 지시를 입력해 주세요.');return}
 const c={...(mode==='instruction'?base.conditions:form)};
 if(!valid(c))return;
 if(count>=30){toast('이 세션의 생성 한도에 도달했습니다. 페이지를 새로 열어 주세요.');return}
 busy=true;render();
 try{
  await new Promise(resolve=>setTimeout(resolve,850));
  const result=makeStory(c,mode==='new'?null:base,mode==='instruction'?revisionText:'');
  previous=mode==='new'?null:base;current=result;selected='current';form={...c};revisionText='';count++;
  toast(mode==='new'?'이야기가 완성되었습니다.':'새 이야기가 완성되었습니다.');
 }catch{toast('작성을 완료하지 못했습니다. 다시 시도해 주세요.')}
 finally{busy=false;render()}
}
async function copyStory(){
 const s=selectedStory();if(!s)return;
 try{
  if(!navigator.clipboard?.writeText)throw Error('clipboard');
  await navigator.clipboard.writeText(storyText(s));toast('이야기 전체를 복사했습니다.');
 }catch{
  const d=modal('이야기 복사',`<p>자동 복사를 사용할 수 없습니다. 아래 본문을 선택해 복사해 주세요.</p><textarea readonly rows="10">${esc(storyText(s))}</textarea><button class="secondary">닫기</button>`);
  d.querySelector('button').onclick=()=>d.close();d.querySelector('textarea').select();
 }
}
function saveStory(){
 const s=selectedStory();if(!s)return;if(!profile){profileModal(saveStory);return}
 try{
  const key='seosa-archive:'+profile,list=readStore(key,[]);
  const saved={...s,saved:true,date:new Date().toLocaleDateString('ko-KR')};
  const idx=list.findIndex(x=>x.id===s.id);if(idx<0)list.unshift(saved);else list[idx]=saved;
  writeStore(key,list);s.saved=true;render();toast('이야기를 저장했습니다.');
 }catch{toast('저장하지 못했습니다. 브라우저 저장 공간을 확인해 주세요.')}
}
document.addEventListener('input',e=>{
 const key=e.target.dataset.field;if(key){form[key]=e.target.value;if(errors[key]&&e.target.value.trim()){delete errors[key];e.target.classList.remove('invalid');e.target.parentElement.querySelector('.error')?.remove()}}
 if(e.target.id==='revision-text')revisionText=e.target.value;
});
document.addEventListener('change',e=>{if(e.target.dataset.field)form[e.target.dataset.field]=e.target.value});
document.addEventListener('submit',e=>{if(e.target.id==='create-form'){e.preventDefault();generate()}});
document.addEventListener('click',e=>{
 const b=e.target.closest('button');if(!b)return;
 if(b.dataset.page){if(busy){toast('작성 완료 후 이동해 주세요.');return}if(page==='studio'&&b.dataset.page!=='studio'){form=defaults();current=null;previous=null;selected='current';revisionText='';errors={}}page=b.dataset.page;render();window.scrollTo(0,0);return}
 if(b.dataset.type){form.type=b.dataset.type;render();return}
 if(b.dataset.genre){form.genre=b.dataset.genre;delete errors.genre;render();return}
 if(b.dataset.select){selected=b.dataset.select;const s=selectedStory();if(s)form={...s.conditions};render();return}
 if(b.dataset.open){
  const s=profile&&readStore('seosa-archive:'+profile,[]).find(x=>x.id===b.dataset.open);
  if(!s){toast('이야기를 찾을 수 없습니다.');return}
  current=s;previous=null;selected='current';form={...s.conditions};revisionText='';page='studio';render();window.scrollTo(0,0);return;
 }
 if(b.dataset.delete){
  if(!profile)return;const id=b.dataset.delete;
  const d=modal('이야기 삭제', '<p>이 이야기를 로컬 보관함에서 삭제할까요?</p><div class="actions"><button class="primary" id="confirm-delete">삭제</button><button class="secondary" id="cancel-delete">취소</button></div>');
  d.querySelector('#cancel-delete').onclick=()=>d.close();
  d.querySelector('#confirm-delete').onclick=()=>{try{const key='seosa-archive:'+profile;writeStore(key,readStore(key,[]).filter(x=>x.id!==id));if(current?.id===id)current.saved=false;if(previous?.id===id)previous.saved=false;d.close();render();toast('보관함에서 삭제했습니다.')}catch{toast('삭제하지 못했습니다.')}};
  return;
 }
 switch(b.dataset.action){
  case 'profile':profileModal();break;
  case 'sample':{const d=modal(sample.title,`<div class="storytext">${sample.paragraphs.map(([h,p])=>`<h3>${esc(h)}</h3><p>${esc(p)}</p>`).join('')}</div><button class="secondary">닫기</button>`);d.querySelector('button').onclick=()=>d.close();break}
  case 'copy':copyStory();break;
  case 'save':saveStory();break;
  case 'revise':generate('instruction');break;
  case 'reconfigure':generate('conditions');break;
 }
});
render();
