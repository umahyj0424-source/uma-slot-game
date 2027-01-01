'use strict';
const $=id=>document.getElementById(id), rarity=['일반','고급','희귀','초희귀'], letters=['스','스','파','근','지'];const fmt=n=>Number(n).toLocaleString('ko-KR');const SAVE_KEY='lbt_v016_momentum', BACKUP_KEY=SAVE_KEY+'_recovery_backup';let s,rawSave=null,startupNotice='';
function backupSave(raw){if(!raw)return false;try{if(localStorage.getItem(BACKUP_KEY)===null)localStorage.setItem(BACKUP_KEY,raw);return true}catch(e){return false}}
function validateSave(v){
 if(!v||v.version!==3||!Array.isArray(v.deck)||!v.deck.length||v.deck.some(x=>!x||!D[x.id]||!Number.isSafeInteger(x.uid)||!Number.isFinite(x.bonus)))throw Error('덱 또는 저장 버전 오류');
 if(!Number.isSafeInteger(v.turn)||v.turn<0||!['ready','draft','race','relic','lost','won'].includes(v.phase))throw Error('진행 상태 오류');
 if(!Array.isArray(v.stats)||v.stats.length!==5||!v.stats.every(n=>Number.isFinite(n)&&n>=0))throw Error('스탯 오류');
 const validRace=Number.isSafeInteger(v.race)&&v.race>=0&&v.race<=Math.floor(v.turn/6)+1;
 if(!validRace){if(Array.isArray(v.raceHistory)&&v.raceHistory.every(r=>r&&typeof r.pass==='boolean')){let r=v.raceHistory.filter(r=>r.pass).length;if(r<=Math.floor(v.turn/6)&&((v.phase!=='won')||r===CAMPAIGN_STAGES)){v.race=r;startupNotice='저장된 레이스 진행 정보를 복구했습니다.';}else throw Error('레이스 진행 오류');}else throw Error('레이스 진행 오류');}
 v.research=researchOf(v);v.researchGain=Number.isSafeInteger(v.researchGain)&&v.researchGain>=0&&v.researchGain<=v.research?v.researchGain:0;
 if(!v.endless&&v.race>CAMPAIGN_STAGES)throw Error('레이스 단계 오류');
 if(!Array.isArray(v.gain)||v.gain.length!==5||!v.gain.every(Number.isFinite))v.gain=[0,0,0,0,0];
 for(const key of ['skills','relics','board','choices','relChoices','bingo','log','history','raceHistory'])if(!Array.isArray(v[key]))v[key]=[];
 const knownSkills=new Set(SK.map(x=>x[0])),knownRelics=new Set(REL.map(x=>x[0]));
 v.skills=v.skills.filter(id=>knownSkills.has(id));v.bingo=v.bingo.filter(id=>knownSkills.has(id));v.relics=v.relics.filter(id=>knownRelics.has(id));v.relChoices=v.relChoices.filter(id=>knownRelics.has(id));v.choices=v.choices.filter(id=>D[id]);
 v.board=v.board.slice(0,20).map(x=>x&&D[x.id]&&Number.isInteger(x.a)&&x.a>=0&&x.a<5?x:null);
 if(v.phase==='draft'&&!v.choices.length){v.choices=offer(v);startupNotice='저장된 심볼 선택지를 복구했습니다.';}
 if(v.phase==='relic'&&(!v.relChoices.length||!v.raceResult)){throw Error('유물 선택 상태 오류');}
 if(['lost','won'].includes(v.phase)&&!v.raceResult)throw Error('레이스 결과 오류');
 if(!currentRace(v)||!Number.isFinite(raceScore(v)))throw Error('레이스 평가 오류');
 return v;
}
try{rawSave=localStorage.getItem(SAVE_KEY);if(rawSave)s=validateSave(JSON.parse(rawSave));}catch(e){console.error('저장 데이터 불러오기 실패',e);let backed=backupSave(rawSave);s=null;startupNotice='기존 저장을 불러오지 못했습니다: '+String(e.message||e)+(backed?' · 원본 백업 보존':' · 원본 저장은 아직 덮어쓰지 않았습니다');}
if(!s)s=newGame();
let removeMode=false, animating=false, skipMotion=false;function save(){try{localStorage.setItem(SAVE_KEY,JSON.stringify(s))}catch(e){}}function action(f){if(animating)return;f();save();render();}function tagName(t){return ({BREAKABLE:'파괴 대상',DESTROYER:'파괴자',DESTROY_SYNERGY:'파괴 연계',RECYCLER:'재활용',NEGATIVE:'부정적 상태',STRESS_SOURCE:'역경 공급',ADVERSITY:'역경 연계',RECOVERY:'회복',RECOVERED:'회복 보상',INGREDIENT:'식재료',MEAL:'일반 요리',PREMIUM:'고급 요리',FOOD_SOURCE:'식재료 공급',CHEF:'조리',FOOD_SUPPORT:'음식 지원',PRIMARY_FOOD:'1차 생산',FARM_SUPPORT:'농장 육성',CONSUMER:'섭취',SPEED_TEAM:'스피드 군집',RESEARCH:'연구',RESEARCH_ACTION:'연구 실행'})[t]||t}function attrStyle(a){return `--a:${COLORS[a]}`}
function rankBadge(d){
 const stars=d.r?`<i aria-hidden="true">${'★'.repeat(d.r)}</i>`:'';
 return `<span class="rank-label">${stars}${rarity[d.r]}</span>`;
}
function choice(d){return `<button class="choice r${d.r}" data-rank="${d.r}" style="${attrStyle(d.a)}" data-pick="${d.id}"><span class="ic">${symbolArt(d)}</span><span class="rar">${rankBadge(d)}<span class="affinity">${ATTR[d.a]}</span>${d.tags.includes('BREAKABLE')?' · 파괴 대상':d.tags.includes('DESTROYER')?' · 파괴자':d.tags.includes('NEGATIVE')?' · 부정적 상태':d.tags.includes('STRESS_SOURCE')?' · 역경 공급':d.tags.includes('RECOVERY')?' · 회복':d.tags.includes('ADVERSITY')?' · 역경 연계':d.tags.includes('RESEARCH')?' · 연구':''}</span><strong>${d.name}</strong><small>기본 ${ATTR[d.a]} +${d.baseProduction||1} · ${d.desc}</small></button>`}function detail(id,x){let d=D[id];modal(d.name,`<div class="detail"><div class="choice" data-rank="${d.r}" style="${attrStyle(d.a)}"><span class="ic">${symbolArt(d,true)}</span><strong>${rankBadge(d)}　${ATTR[d.a]} · ${d.id}</strong><p>기본 생산량: ${x?base(x):d.baseProduction||1} / 특기 일치 ×2</p><p>${d.desc}</p>${d.tags.includes('PRIMARY_FOOD')?'<p>농장 영구 생산 보너스: +'+farmBonusOf(s)+'</p>':''}${id==='POW13'?'<p>농장 영구 보너스: +'+farmBonusOf(s)+' / 섭취 누적 '+farmCreditOf(s)+'/3</p>':''}${d.nutrition?'<p>영양가: '+nutritionOf(s,id)+'</p>':''}${d.tags.includes('RESEARCH')?'<p>누적 RP '+fmt(researchOf(s))+' · 연구 Lv.'+researchLevel(s)+' · 연구 생산 ×'+researchMultiplier(s)+'</p>':''}${d.retired?'<p class="muted">퇴역 심볼 · 기존 덱에서만 유지</p>':''}${x&&['STA26','GUT18'].includes(id)?'<p>영양 누적: '+(x.nutritionCredit||0)+'/'+(id==='GUT18'?5:8)+'</p>':''}${x&&id==='GUT18'?'<p>식사 기록: '+(x.mealHistory||[]).length+'/10</p>':''}${x&&x.storedFood?'<p>보관 재료: '+D[x.storedFood].name+'</p>':''}${x&&id==='SPD24'?'<p>가공 진행: '+(x.cookCharge||0)+'/2</p>':''}${d.tags.includes('STRESS_SOURCE')?'<p class="muted">공통 역경 효과: 회복 노출 4회분 누적마다 영구 +1(기본 최대 +1/턴). 재기 최대 ×2, 회복의 증표 하나당 ×2 (중첩).</p>':''}<p class="muted">${d.tags.map(tagName).join(' · ')}${d.generated?' · 생성 전용':''}</p>${x?`<p>영구 성장 +${x.bonus} / 등장 ${x.count}회 / 성장 카운트 ${x.charge}${d.tags.includes('STRESS_SOURCE')?' / 회복 성장 진행 '+(x.sourceRecoveryCredit||0)+'/4':''}${id==='GUT06'?' / 회복 성장 진행 '+(x.resolveRecoveryCredit||0)+'/3':''}${id==='WIS23'?' / 회복 성장 진행 '+(x.logRecoveryCredit||0)+'/2':''}${id==='WIS21'?' / 파괴 누적 '+(x.breakCharge||0):d.tags.includes('NEGATIVE')?' / 노출 '+(x.stress||0)+'/4 · 회복 기준 '+recoveryThreshold(s):''}</p>`:''}</div></div>`)}function modal(title,body){$('modalTitle').textContent=title;$('modalBody').innerHTML=body;if(!$('modal').open)$('modal').showModal()}
function boardMarkup(state){return ATTR.map((a,c)=>`<div class="lane" style="${attrStyle(c)}"><div class="lane-title">${ICON[c]} ${a}</div>${Array.from({length:4},(_,rr)=>{let v=state.board[rr*5+c];if(!v)return `<div class="tile empty"><span class="muted">—</span></div>`;let d=D[v.id];return `<button class="tile ${v.match?'match':''} ${v.bingo?'bingo':''} ${v.removed?'dead':''} ${d.tags.includes('BREAKABLE')?'breakable':d.tags.includes('NEGATIVE')?'negative':''}" style="${attrStyle(v.a)}" data-rank="${d.r}" data-detail="${v.id}" data-uid="${v.uid}" title="${d.name}: ${d.desc}"><span class="attrdot">${ICON[v.a]}</span><span class="star">${d.tags.includes('BREAKABLE')?'⚒ ':d.tags.includes('NEGATIVE')?'⚠ '+(v.stress||0)+'/4 ':''}<span class="rank-stars">${'★'.repeat(d.r)}</span></span><span class="ic">${symbolArt(d)}</span><span class="nm">${d.name}</span><span class="val">${v.removed?'소멸':'+'+fmt(v.value)}${v.extra?' ↻':''}</span></button>`}).join('')}<div class="lane-foot">${state.board.filter((v,i)=>v&&i%5===c&&v.match).length}/4 특기 일치</div></div>`).join('');}
function canCut(){
 return !animating && s.remove>0 && s.deck.length>1 && ['ready','draft'].includes(s.phase);
}
// Snapshot the old button position before the deck is redrawn.
function cutPixels(anchor){
 if(!anchor||instant()||reduced()||!anchor.getBoundingClientRect||!document.body)return;
 const rect=anchor.getBoundingClientRect(),x=rect.left+rect.width/2,y=rect.top+rect.height/2;
 for(let i=0;i<9;i++){
  const node=document.createElement('span'),label=i===8;
  node.className=label?'pixel-minus':'pixel-dust';
  node.setAttribute('aria-hidden','true');
  if(label)node.textContent='−1';
  else node.style.background=['#ff6966','#ffcc5e','#fff3ce'][i%3];
  node.style.left=Math.round(x-(label?15:3))+'px';
  node.style.top=Math.round(y-(label?10:3))+'px';
  document.body.append(node);
  const dx=label?0:(i%4-1.5)*14,dy=label?-32:Math.floor(i/4)*40-22;
  playFrames(node,[{transform:'translate(0,0)',opacity:1},{transform:`translate(${dx}px,${dy}px)`,opacity:1,offset:.68},{transform:`translate(${dx}px,${dy+(label?-7:8)}px)`,opacity:0}],label?460:300,{easing:'steps(7)'},true);
 }
}
let cutTimer;
function cutOne(id,anchor){
 if(!removeMode||!canCut())return;
 const x=s.deck.filter(v=>v.id===id).sort((a,b)=>(a.bonus||0)-(b.bonus||0))[0];
 if(!x)return;
 action(()=>{
  s.deck.splice(s.deck.indexOf(x),1);
  s.remove--;
  record(s,'제거권 사용: '+D[id].name);
 });
 const notice=$('cutNotice');
 notice.textContent=D[id].name+' −1  ·  제거권 '+s.remove+'장 남음';
 notice.hidden=false;
 if(typeof setTimeout==='function'){
  clearTimeout(cutTimer);
  cutTimer=setTimeout(()=>notice.hidden=true,1400);
 }
 cutPixels(anchor);
}
function render(){let r=currentRace(s),score=raceScore(s),pct=Math.min(100,score/r[2]*100),final=['lost','won'].includes(s.phase);$('status').innerHTML=`<div class="racehead"><div><div class="sub">${s.endless?'무한 모드':s.turn<=12?'주니어급':s.turn<=30?'클래식급':s.turn<=48?'시니어급':'URA 도전'} · TURN ${s.turn}${s.endless?' / ∞':' / '+CAMPAIGN_TURNS}</div><h2>${s.phase==='won'?'정규 육성 클리어!':s.phase==='lost'?(s.endless?'무한 모드 종료':'육성 종료'):r[0]}</h2><span class="muted">${final?'최종 기록':`목표 레이스까지 ${Math.max(0,r[1]-s.turn)}턴 · 최소 3착`}</span></div><span class="pill">${s.endless?'무한 '+(s.race-CAMPAIGN_STAGES)+'단계 통과':s.race+'/'+CAMPAIGN_STAGES+' 통과'}</span></div><div class="progress"><div style="width:${pct}%"></div></div><div class="spread muted"><span>레이스 준비도 · ${Math.round(score/r[2]*100)}%</span><strong>${fmt(score)} / ${fmt(r[2])}</strong></div><div class="stage-preview"><span>${final?'최종 레이스':'다음 커트라인'} <b>${fmt(final?r[2]:raceAt(s.race+1,s)[2])}</b></span><button class="btn" id="raceRoadmap">레이스 일정</button></div><div class="stats">${ATTR.map((a,i)=>`<div class="stat" style="${attrStyle(i)}"><small>${ICON[i]} ${a}</small><strong>${fmt(s.stats[i])}</strong><em>+${fmt(s.gain[i])}</em></div>`).join('')}</div>${hasResearch(s)||researchOf(s)>0?`<div class="research-status"><div><strong>🔬 연구 Lv.${researchLevel(s)}</strong><small>누적 ${fmt(researchOf(s))} RP · 이번 턴 +${fmt(s.researchGain||0)}</small></div><strong>연구 심볼 ×${researchMultiplier(s)}</strong></div>`:''}`;
$('raceRoadmap').onclick=showRoadmap;
$('board').innerHTML=boardMarkup(s);
const pending=['draft','relic','won','lost'].includes(s.phase);
const popup=$('pickWindow');
const reveal=()=>{if(!popup.open)popup.showModal()};
$('inspectBoard').onclick=()=>popup.close();
const mainText={ready:'훈련하기 ↻',draft:'심볼 선택',race:'목표 레이스 출전 →',relic:'유물 선택',lost:'결과 보기',won:'결과 보기'}[s.phase];
$('actions').innerHTML=`<div><span class="muted">덱 ${s.deck.length}개 · 재선택권 ${s.reroll} · 제거권 ${s.remove}</span><div class="mini">${s.bingo.length?'빙고 '+s.bingo.map(k=>SK.find(x=>x[0]===k)[1]).join(' · '):'금색 테두리 = 빙고 완성 칸'}</div></div><button class="btn primary" id="mainAction">${mainText}</button>`;
$('mainAction').onclick=()=>{
 if(animating)return;
 if(pending)return reveal();
 removeMode=false;
 if(s.phase==='ready')animateTraining();else if(s.phase==='race')animateRace();
};
$('raceInfo').hidden=s.phase!=='race';
let draft=$('draft');if(s.phase==='draft'){draft.innerHTML=`<div class="heading"><h2>신규 심볼 선택</h2><span class="muted">하나를 영입하거나 건너뛰기</span></div><div class="choicegrid">${s.choices.map(id=>choice(D[id])).join('')}</div><div class="actions"><button class="btn" id="reroll" ${s.reroll<=0?'disabled':''}>재선택 (${s.reroll})</button><button class="btn" id="skip">건너뛰기 →</button></div>`;$('reroll').onclick=()=>action(()=>{if(s.reroll>0){s.reroll--;s.choices=offer(s)}});$('skip').onclick=()=>action(()=>chooseSymbol(s,null));draft.querySelectorAll('[data-pick]').forEach(b=>b.onclick=()=>action(()=>chooseSymbol(s,b.dataset.pick)));}else if(s.phase==='relic'){draft.innerHTML=`<div class="banner">${s.raceResult.name} ${s.raceResult.rank}착 · 목표 달성! 제거권 및 재선택권 획득</div><div class="heading"><h2>육성 보상 — 유물 선택</h2><span class="muted">영구 효과 1개</span></div><div class="choicegrid">${s.relChoices.map(id=>{let a=REL.find(r=>r[0]===id);return `<button class="choice" data-rel="${id}"><span class="ic">🎁</span><strong>${a[1]}</strong><small>${a[2]}</small></button>`}).join('')}</div>`;draft.querySelectorAll('[data-rel]').forEach(b=>b.onclick=()=>action(()=>chooseRelic(s,b.dataset.rel)));}else if(final){draft.innerHTML=`<div class="banner ${s.phase==='lost'?'bad':''}">${s.raceResult.name} ${s.raceResult.rank}착 · ${s.raceResult.score}/${s.raceResult.target} · ${s.phase==='won'?'정규 목표 달성!':s.endless?'무한 '+(s.race-CAMPAIGN_STAGES)+'단계 통과 후 종료':'목표 미달성'}</div><p>최종 스탯 합계 <strong>${fmt(s.stats.reduce((a,b)=>a+b,0))}</strong> · 스킬 ${s.skills.length}개 · 유물 ${s.relics.length}개</p>${s.phase==='won'?`<div class="endless-card"><h2>∞ 무한 모드</h2><p>현재 덱과 스탯, 스킬, 유물을 그대로 이어갑니다. URA 통과 점수의 50%를 기준으로 첫 레이스부터 20%씩 복리로 올립니다. 기본 커트라인이 더 높으면 그 점수를 적용합니다.</p><strong>첫 목표 ${fmt(raceAt(CAMPAIGN_STAGES,s)[2])}점 · TURN ${raceAt(CAMPAIGN_STAGES,s)[1]}</strong><button class="btn primary" id="continueEndless">무한 모드 도전 →</button></div>`:''}<button class="btn ${s.phase==='won'?'':'primary'}" id="again">다시 육성하기</button>`;if($('continueEndless'))$('continueEndless').onclick=()=>action(()=>continueEndless(s));$('again').onclick=reset;}else if(s.phase==='race'){$('raceInfo').innerHTML=`<div class="heading"><h2>목표 레이스</h2><span class="pill">${score>=r[2]?'준비 완료':'준비도 부족'}</span></div><p>레이스 요구 점수 ${r[2]} · 현재 점수 ${score}. 스탯은 소모되지 않으며 3착 이상이면 통과합니다.</p><div class="muted">거리별 가중치: ${r[3].map((v,i)=>ATTR[i]+' '+Math.round(v*100)+'%').join(' / ')}</div>`;}
if(pending){
 draft.inert=false;
 if(!removeMode && (popup.open || popup.dataset.phase!==s.phase))reveal();
}else if(popup.open)popup.close();
popup.dataset.phase=s.phase;
if(!canCut())removeMode=false;
const previousScroll=$('deck').querySelector('.listbox')?.scrollTop||0;
let grouped={};for(let x of s.deck)(grouped[x.id]??=[]).push(x);$('deck').innerHTML=`<div class="heading"><h2>보유 심볼 <span class="muted">${s.deck.length}</span></h2><button class="btn" id="removeBtn" aria-pressed="${removeMode}" ${!canCut()?'disabled':''}>${removeMode?'완료 · '+s.remove+'장':'제거 '+s.remove}</button></div><div class="muted" style="margin-bottom:8px">${removeMode?'빨간 버튼으로 즉시 1개 제거 · 성장치 낮은 순':`개별 등장 확률 ${s.deck.length?Math.min(100,2000/s.deck.length).toFixed(0):0}% (고정 제외)${farmBonusOf(s)>0||farmCreditOf(s)>0?' · 농장 +'+farmBonusOf(s)+' · 섭취 '+farmCreditOf(s)+'/3':''}${(hasAdversity(s)||momentumOf(s)>0)?' · 재기 '+momentumOf(s)+'/8 · 부정적 상태 '+s.deck.filter(x=>has(x,'NEGATIVE')).length+'개 / 회복 가능 '+s.deck.filter(x=>has(x,'NEGATIVE')&&stressOf(x)>=recoveryThreshold(s)).length+'개':''}`}</div><div class="listbox">${Object.entries(grouped).sort((a,b)=>a[0].localeCompare(b[0])).map(([id,xs])=>{let d=D[id];return `<div class="deck-entry"><button class="deckrow" style="${attrStyle(d.a)}" data-rank="${d.r}" data-deck="${id}"><span class="ic">${symbolArt(d)}</span><strong>${d.name}${xs.some(x=>x.bonus)?` <span class="mini">+${Math.max(...xs.map(x=>x.bonus))}</span>`:''}</strong><span class="muted">×${xs.length}</span></button>${removeMode?`<button class="cut-one" data-cut="${id}" aria-label="${d.name} 1개 제거">제거</button>`:''}</div>`}).join('')}</div>`;
const list=$('deck').querySelector('.listbox');
if(list)list.scrollTop=previousScroll;
$('removeBtn').onclick=()=>{if(canCut()){removeMode=!removeMode;render()}};
$('deck').querySelectorAll('[data-deck]').forEach(b=>b.onclick=()=>{const x=grouped[b.dataset.deck][0];detail(x.id,x)});
$('deck').querySelectorAll('[data-cut]').forEach(b=>b.onclick=()=>cutOne(b.dataset.cut,b));

$('skills').innerHTML=`<div class="heading"><h2>빙고 스킬 <span class="muted">${s.skills.length}/16</span></h2><button class="btn" id="skillGuide">조건</button></div><div class="chips">${SK.map(a=>{let l=skillLevel(s,a[0]);return `<button class="chip ${l?'':'off'} ${l===5?'evolved':''}" data-skill="${a[0]}" title="${a[2]} · ${a[3]}">${l?'✓ ':''}${skillName(s,a[0])}${l&&SPEED_SKILLS.includes(a[0])?' Lv.'+l:''}</button>`}).join('')}</div>`;
$('skillGuide').onclick=()=>modal('빙고 스킬 조건',`<p>최초 빙고에서 획득, 실제 스피드 심볼로 재완성하면 강화 경험치 획득(종류당 턴 1회). 누적 3/8/16/28에서 Lv.2/3/4/5. 강화 효과는 다음 훈련부터 적용. 공통 스킬의 추가 강화분은 스피드만 적용. 궁극의 훈련은 모든 열이 각자의 속성 4개로 채워져야 합니다.</p><div class="detail">${SK.map(a=>`<p><strong>${H(s,a[0])?'✓ ':''}${skillName(s,a[0])}</strong> — ${a[2]}<br><small>${a[3]}</small></p>`).join('')}</div>`);
$('skills').querySelectorAll('[data-skill]').forEach(b=>b.onclick=()=>{let a=SK.find(k=>k[0]===b.dataset.skill),l=skillLevel(s,a[0]),xp=skillXP(s,a[0]),tier=Math.max(0,l-1);let effect={spd:'스피드 특기 배율 +'+(.5+.25*tier)+(l===5?' · 특기 빙고 칸 +3':''),row:'스피드 가로 빙고 +'+[10,20,30,45,60][tier],basic:'기본 스피드 +'+(1+Math.floor(tier/2)),uma:'스피드 우마무스메의 인접 스피드 동료 추가 보너스 +'+Math.floor(tier/2),square:'스피드 2×2 칸 +'+(1+tier),cross:'스피드 십자가 중심 추가 발동 '+(1+Math.floor(tier/2))+'회',corner:'스피드 모서리 ×'+(1.5+.25*tier),two:'스피드 빙고 보상 배율 ×'+(1+.5*tier),three:'스피드 꼬리 올리기 배율 ×'+(2+.25*tier)}[a[0]];modal(skillName(s,a[0]),`<p>${a[2]}</p><p>${a[3]}</p>${l&&effect?`<p>Lv.${l} · ${effect}</p><p>강화 경험치 ${xp}/${SKILL_XP[Math.min(4,l)]}${l===5?' · 진화 완료':''}</p>`:''}<p class="muted">${l?'획득 완료':'미획득 · 최초 빙고 시 자동 획득'}</p>`)});
$('relics').innerHTML=`<div class="heading"><h2>육성 유물 <span class="muted">${s.relics.length}/${REL.length}</span></h2><button class="btn" id="relicGuide">도감</button></div>${s.relics.length?`<div class="chips">${s.relics.map(id=>{let r=REL.find(x=>x[0]===id);return `<button class="chip" data-owned="${id}">${r[1]}</button>`}).join('')}</div>`:'<div class="emptymsg">목표 레이스 통과 시 획득</div>'}`;$('relicGuide').onclick=()=>modal('유물 도감 · '+REL.length+'종',`<div class="detail">${REL.map(r=>`<p><strong>${R(s,r[0])?'✓ ':''}${r[1]}</strong>${BREAK_RELICS.includes(r[0])?' <small>· 파괴 연계</small>':''}<br>${r[2]}</p>`).join('')}</div>`);$('relics').querySelectorAll('[data-owned]').forEach(b=>b.onclick=()=>{let r=REL.find(x=>x[0]===b.dataset.owned);modal(r[1],`<p>${r[2]}</p>`)});
$('logs').innerHTML=`<div class="heading"><h2>훈련 기록</h2><span class="muted">최근 100건</span></div><div class="log">${s.log.length?s.log.map(t=>`<div>${String(t).replaceAll('메지로 팔머',D.STA18.name).replaceAll('맨해튼 카페',D.STA14.name)}</div>`).join(''):'첫 훈련을 시작하세요.'}</div>`;$('board').querySelectorAll('[data-detail]').forEach(b=>b.onclick=()=>detail(b.dataset.detail,s.deck.find(x=>x.uid===+b.dataset.uid&&x.id===b.dataset.detail)));}
function showRoadmap(){let start=s.endless?Math.max(0,s.race-5):0,end=s.endless?s.race+7:CAMPAIGN_STAGES+5;let rows=Array.from({length:end-start},(_,i)=>start+i).map(i=>{let r=raceAt(i,s),v=s.raceHistory.find(x=>x.stage===i+1);let prev=i?(s.raceHistory.find(x=>x.stage===i)?.target??raceAt(i-1,s)[2]):0;return `<tr class="${i===s.race&&s.phase!=='won'?'current-stage':''}"><td>${i<CAMPAIGN_STAGES?i+1:'∞ '+(i-CAMPAIGN_STAGES+1)}</td><td>${r[0]}<small> T${r[1]}</small></td><td>${fmt(v?.target??r[2])}<small>${v?'기록 당시 목표':'+'+fmt(r[2]-prev)}</small></td><td>${v?(v.pass?'✓ ':'✕ ')+fmt(v.score):'—'}</td></tr>`;}).join('');modal('레이스 일정 · 커트라인',`<p>정규 72턴 / 12개 레이스 · 이후 무한 6턴 주기. 점수는 거리별 가중 평균입니다.</p><p>${uraClearScore(s)?`URA ${fmt(uraClearScore(s))}점의 50%에서 매 레이스 20% 복리 · 기본 커트라인 이상`:'무한 모드는 기본 커트라인으로 표시됩니다. URA 통과 후 실제 점수의 50%에서 매 레이스 20%씩 복리로 올린 값과 비교해 높은 쪽을 적용합니다.'}</p><div class="roadmap-scroll"><table class="roadmap"><thead><tr><th>단계</th><th>레이스</th><th>목표 / 증가</th><th>기록</th></tr></thead><tbody>${rows}</tbody></table></div>`);}
function reset(){if(animating)return;if(s.turn>0&&!confirm('현재 육성을 초기화하고 새로 시작할까요?'))return;action(()=>{s=newGame();$('cutNotice').hidden=true;resetCombo();removeMode=false});}
$('reset').onclick=reset;$('closeModal').onclick=()=>$('modal').close();
// The guide reads the same names, artwork and effect text as the symbol catalog.
function trainerGuide(){
 const fold=(title,hint,body)=>`<details class="tg-fold"><summary><b>${title}</b><span>${hint}</span></summary><div class="tg-body">${body}</div></details>`;
 const pattern=(label,cells)=>`<div><div class="tg-grid" aria-hidden="true">${Array.from({length:20},(_,i)=>cells.includes(i)?'<i class="hit"></i>':'<i></i>').join('')}</div>${label}</div>`;
 function deck(a,title,flow,example,tip,rules,ids){
  const name=ATTR[a];
  return `<details class="tg-deck" style="${attrStyle(a)}">
   <summary>${symbolArt(D[ids[0]])}<b>${name}</b><span>${title}</span></summary>
   <div class="tg-body">
    <div class="tg-flow">${flow.join('<span aria-hidden="true"> → </span>')}</div>
    <p>${example}</p><p class="tg-tip"><b>영입 팁</b> ${tip}</p>
    ${rules}
    <details class="tg-examples"><summary>관련 심볼 효과 ${ids.length}개</summary>
     ${ids.map(id=>`<div>${symbolArt(D[id])}<div><b>${D[id].name}</b><br>${D[id].desc}</div></div>`).join('')}
    </details>
   </div></details>`;
 }
 return `<div class="tg">
 <div class="tg-intro"><b>6턴마다 레이스에서 3착 안에 들어야 해요.</b>
  <p>상단의 <b>현재 점수</b>가 <b>커트라인</b> 이상이면 통과해요. 72턴까지 12개 레이스를 통과하면 정규 육성 성공!</p>
 </div>
 <ol class="tg-steps">
  <li><b>훈련하기</b><br>덱에서 최대 20개를 뽑아 자동 배치해요. 자기 속성 열에 놓이면 기본 생산량이 2배예요.</li>
  <li><b>심볼 선택</b><br>훈련 후 하나를 영입해요. 조합에 맞지 않으면 건너뛰어도 돼요.</li>
  <li><b>레이스 출전</b><br>준비도가 낮다면 레이스 일정과 출전 전 거리별 가중치를 확인해요.</li>
 </ol>
 <h3>다섯 가지 덱과 핵심 효과</h3>
 <p class="tg-note">덱 이름을 눌러 조합 예시와 영입 팁을 확인하세요. 예시는 유물이나 스킬 보너스를 제외한 값이에요.</p>
 ${deck(0,'배치와 빙고로 배율 올리기',['스피드 영입','인접 보너스','빙고 강화'],
 '<b>사쿠라 바쿠신 오</b> 옆에 스피드 심볼이 2개 있으면 자신의 생산이 +4예요. 스피드 열 4칸을 스피드로 채우면 <b>스피드 스타</b>도 얻어요.',
 '기본 스피드를 남겨 두고 키타산 블랙을 영입해 보세요. 인접한 기본 스피드의 생산을 3배로 올려요.',
 '<p>강화 가능한 빙고를 실제 스피드 심볼로 다시 완성하면 종류마다 턴당 한 번 경험치를 얻어요. 누적 3·8·16·28에서 레벨이 오르고 Lv.5에 진화해요. 와일드로 대신 채운 칸은 강화에 쓰이지 않아요.</p>',
 ['SPD07','SPD19','SPD13','SPD16','SPD29'])}
 ${deck(1,'음식을 만들어 먹고 영구 성장',['재료 생산','조리 또는 바로 섭취','영구 성장'],
 '<b>텃밭</b>에서 나온 당근을 <b>오구리 캡</b>이 하나 먹으면 영구 +1, 이번 생산 ×2.5예요. 당근 2개를 먹으면 영구 +2, 이번 생산 ×6.25가 돼요.',
 '음식만 쌓이면 소비자를, 먹을 게 부족하면 텃밭이나 논을 영입하세요. 조리실은 인접한 식재료 2개로 일반 요리를 만들어요.',
 '<p><b>기본 영양</b>　식재료 1 · 일반 요리 3 · 고급 요리 7</p><p>복제 → 조리 → 섭취 → 생산 순서예요. 조리에 쓴 재료는 섭취 보상을 주지 않아요. 새 음식은 다음 턴부터 등장하고, 덱에 음식이 8개 이상이면 식재료 자동 생성이 멈춰요.</p><p>한 번이라도 먹은 턴에는 1차 생산 시설이 인접한 1차 생산 시설을 각각 ×1.5로 강화해요. 아케보노가 누적 3개를 먹을 때마다 1차 생산 심볼의 기본 생산량이 영구 +3 올라요.</p>',
 ['SPD15','SPD02','STA08','STA24','POW09','POW13','GUT18','POW17','STA26'])}
 ${deck(2,'시설을 부수고 고철 재활용',['파괴 대상 공급','파괴 보상','고철 재활용'],
 '<b>젠틸돈나</b>가 인접한 철구 하나를 부수면 파워 +8과 고철을 얻어요. 젠틸돈나는 철구의 기본 생산량을 영구 흡수하고 이번 생산이 2배가 돼요.',
 '파괴자만 많으면 부술 대상이 부족해요. 샌드백과 철구를 보충하고 정비 도구를 추가하세요.',
 '<p><b>⚒ 파괴 대상</b> 표시가 있어야 부술 수 있어요. 정비 도구는 파괴 전에 인접 고철 하나를 소비해 철구를 만들어요. 재활용에 성공하면 인접 파괴자의 생산이 3배가 돼요. 고철을 직접 부수면 파워 +3을 받아요.</p>',
 ['POW15','POW02','POW04','POW05','POW08','POW12'])}
 ${deck(3,'불이익을 견딘 뒤 회복 보상 받기',['부정적 상태 생성','노출 누적','회복과 재기'],
 '<b>과훈련</b>이 만든 피로가 주변을 2회 방해한 뒤 <b>양호실</b>로 회복되면 모든 스탯 +6과 재기 2를 얻어요. 다음에 역경 공급 심볼이 나오면 재기 2를 써서 생산이 1.5배가 돼요.',
 '피로가 계속 쌓이면 휴식이나 양호실을 보충하세요. 빨간 제거 버튼으로 지우면 회복 보상이 없어요.',
 '<p><b>⚠ 노출</b>은 실제로 방해할 대상이 있을 때만 올라요. 기본 2회부터 회복할 수 있고 최대 4회까지 쌓여요. 회복하는 턴에도 불이익을 받아요. 회복 보상은 노출 1회당 모든 스탯 +3이에요.</p><p><b>재기</b>는 최대 8까지 저장하고 한 턴에 최대 4를 써요. 재기 1당 배율 +0.25로 최대 ×2예요. 매 턴 첫 회복 때 생기는 회복의 증표는 보드에 나온 동안 역경 공급 심볼을 하나당 ×2로 강화해요.</p><p>회복한 턴에 나온 공급 심볼은 회복 노출 누적 4회분마다 영구 +1을 얻어요(기본 턴당 최대 +1). 부정적 상태는 덱에 최대 6개까지 생성돼요. 자연 소멸과 온천으로 없앤 상태는 회복 보상에서 제외돼요.</p>',
 ['GUT08','GUT02','WIS07','GUT22','GUT06','GUT11','WIS23'])}
 ${deck(4,'배치를 개선해 연구 배율 키우기',['배치 개선·개량','연구 포인트 누적','연구 생산 증가'],
 '<b>아그네스 타키온</b>이 인접한 기본 심볼을 같은 속성의 고급 심볼로 영구 개량하면 연구 포인트(RP) +5를 얻어요. 5 RP에서 성공하면 10 RP가 되어 연구 심볼 생산이 1.5배가 돼요.',
 '타키온이 개량할 기본 심볼을 남겨 두세요. 분석 컴퓨터는 이번 턴에 얻은 RP, 연구 노트는 누적 RP가 높을수록 강해요.',
 `<p>특기 일치 개선, 일시 변환, 새 고정, 영구 개량, 계획 성공으로 RP를 얻어요. RP는 소모되지 않으며 <b>연구 태그</b>가 있는 심볼만 배율을 받아요.</p>
 <div class="tg-rp">${[10,30,60,100,200].map(research=>`<div>${research} RP<b>×${researchMultiplier({research})}</b></div>`).join('')}</div><p>200 RP 이후에는 100 RP마다 배율이 1씩 올라요.</p>`,
 ['WIS15','WIS03','WIS09','WIS26','WIS27','WIS28'])}
 <h3>헷갈리기 쉬운 규칙</h3>
 ${fold('보드 읽기','인접 · 특기 · 추가 발동',`
 <p>파란 <b>발동</b> 표시는 효과를 쓴 심볼이에요. 적용된 칸 아래에 배율이나 결과가 표시돼요. 훈련이 끝나면 <b>시너지 보기</b>에서 직전 턴의 효과를 확인하세요.</p><p><b>인접</b>은 대각선을 포함한 주변 8칸이에요. 모서리에서는 3칸만 인접해요. <b>같은 열</b>은 위아래로 이어진 세로 4칸을 말해요.</p>
 <p>예를 들어 기본 스피드가 스피드 열에 놓이면 스피드 +2, 파워 열에 놓이면 스피드 +1이에요. 빈칸은 생산하지 않아요.</p>
 <p><b>영구 +1</b>은 이번 육성에서 그 심볼이 다시 나와도 남아요. <b>이번 생산 ×2</b>는 이번 턴만 적용돼요. <b>추가 발동</b>은 생산만 반복하고 섭취·파괴·연구는 반복하지 않아요.</p>`)}
 ${fold('빙고와 스킬','금색 테두리 · 배열 예시',`
 <p>색칠한 칸에 조건을 맞추면 자동으로 스킬을 얻고 다음 턴부터 적용돼요. 금색 테두리는 빙고가 완성된 칸이에요.</p>
 <div class="tg-patterns">${pattern('특기 열 일치',[0,5,10,15])}${pattern('가로 스피드',[5,6,7,8,9])}${pattern('같은 속성 2×2',[6,7,11,12])}${pattern('같은 속성 십자가',[2,6,7,8,12])}</div>
 <p><b>궁극의 훈련</b>은 20칸 모두 각자의 특기 열에 맞아야 해요. 전체 16개 조건과 보상은 <b>빙고 스킬 → 조건</b>에서 볼 수 있어요.</p>`)}
 ${fold('덱 편집','영입 · 재선택 · 제거',`
 <p>덱이 20개를 넘으면 일부 심볼은 쉬게 돼요. 필요한 심볼이 자주 빠지면 덱을 줄이세요.</p>
 <p><b>보드 보기</b>로 선택창을 닫아도 후보는 유지돼요. <b>심볼 선택</b>으로 다시 열거나 재선택권을 써서 후보를 바꿀 수 있어요.</p>
 <p><b>보유 심볼 → 제거</b>를 누르고 원하는 심볼 옆 빨간 버튼을 누르면 제거권 1장을 써서 <b>확인 없이 즉시</b> 한 개를 지워요. 중복이면 영구 성장치가 가장 낮은 것부터 지워요. 끝나면 완료를 누르세요.</p>`)}
 ${fold('레이스와 무한 모드','순위 · 유물 · 커트라인',`
 <p>레이스 점수는 다섯 스탯에 거리별 가중치를 곱해 더한 값이에요. 스탯은 소모되지 않아요.</p>
 <p><b>준비도 100% 이상</b>이면 3착, <b>108% 이상</b>이면 2착, <b>122% 이상</b>이면 1착이에요. 화면의 퍼센트는 반올림되므로 통과 여부는 점수와 커트라인을 비교하세요.</p>
 <p>통과하면 제거권과 재선택권을 받고 유물 하나를 골라요. 모든 유물을 모으면 대신 두 종류의 이용권을 더 받아요.</p>
 <p>URA 파이널스 통과 후에는 같은 덱으로 6턴마다 계속 도전할 수 있어요. URA 실제 점수의 50%에서 시작해 매 단계 20%씩 복리로 올린 값과 기본 커트라인 중 높은 쪽을 써요. 예를 들어 50,000점으로 통과하면 첫 세 목표는 30,000 → 36,000 → 43,200점이에요.</p>`)}
 ${fold('연출과 저장','효과음 · 건너뛰기 · 자동 저장',`
 <p>상단에서 연출 속도와 효과음 크기를 조절해요. 스피커를 누르면 음소거돼요. 연속 효과는 일부 소리만 재생하고 즉시 결과나 연출 건너뛰기는 소리도 건너뛰어요.</p><p>진행 상황은 현재 브라우저에 자동 저장돼요. 다른 기기나 브라우저로는 자동으로 옮겨지지 않아요.</p>`)}
 </div>`;
}
$('guide').onclick=()=>{
 modal('트레이너 가이드',trainerGuide());
 $('modal').scrollTop=0;
};
$('codex').onclick=()=>{modal('심볼 도감 · '+DB.length+'종',`<div class="filters"><input id="search" placeholder="이름, 기믹, 태그 검색"><select id="attr"><option value="all">모든 속성</option>${ATTR.map((a,i)=>`<option value="${i}">${a}</option>`).join('')}</select><select id="rarity"><option value="all">모든 희귀도</option>${rarity.map((a,i)=>`<option value="${i}">${a}</option>`).join('')}</select></div><div class="muted" id="count"></div><div class="catalog" id="catalog"></div>`);let update=()=>{let q=$('search').value.toLowerCase(),a=$('attr').value,r=$('rarity').value;let p=DB.filter(d=>(a==='all'||+a===d.a)&&(r==='all'||+r===d.r)&&`${d.name} ${d.desc} ${d.tags.join(' ')} ${d.tags.map(tagName).join(' ')} ${d.id}`.toLowerCase().includes(q));$('count').textContent=`${p.length}개 · 생성 전용 포함`;$('catalog').innerHTML=p.map(d=>choice(d)).join('');$('catalog').querySelectorAll('[data-pick]').forEach(b=>b.onclick=()=>detail(b.dataset.pick));};['search','attr','rarity'].forEach(id=>$(id).addEventListener(id==='search'?'input':'change',update));update()};
// v0.11: replay actual engine events; no game RNG is consumed by animation.
const motion=$('motionSpeed');
// Audio is optional presentation, never part of the simulation or saved run.
const SFX_KEY='lbt_sfx_volume',SFX_LAST_KEY='lbt_sfx_last_volume';
let initialVolume=20,lastAudible=20;
try{let raw=localStorage.getItem(SFX_KEY),lastRaw=localStorage.getItem(SFX_LAST_KEY);if(raw!==null&&raw!==''&&Number.isFinite(Number(raw)))initialVolume=Math.max(0,Math.min(100,Math.round(Number(raw))));if(lastRaw!==null&&Number(lastRaw)>0&&Number.isFinite(Number(lastRaw)))lastAudible=Math.min(100,Math.round(Number(lastRaw)));}catch(e){}
const sound=typeof LbtSound!=='undefined'?LbtSound.createSound({AudioContext:window.AudioContext||window.webkitAudioContext,volume:initialVolume}):{supported:false,unlock:()=>Promise.resolve(false),play:()=>false,playEvent:()=>false,stop(){},setVolume:()=>0,getVolume:()=>0};
const soundVolume=$('soundVolume'),soundMute=$('soundMute'),soundValue=$('soundValue');
function syncSound(){let v=sound.getVolume();soundVolume.value=String(v);soundValue.textContent=v+'%';soundMute.textContent=v?'🔈':'🔇';soundMute.setAttribute('aria-pressed',String(!v));soundMute.setAttribute('aria-label',v?'효과음 음소거':'효과음 켜기');soundMute.title=v?'효과음 끄기':'효과음 켜기';soundVolume.disabled=soundMute.disabled=!sound.supported;if(!sound.supported)soundValue.textContent='미지원';}
function changeSound(v){let previous=sound.getVolume();let next=sound.setVolume(v);if(next>0)lastAudible=next;else if(previous>0)lastAudible=previous;try{localStorage.setItem(SFX_KEY,String(next));localStorage.setItem(SFX_LAST_KEY,String(lastAudible));}catch(e){}syncSound();if(next>0)sound.unlock();}
soundVolume.oninput=()=>changeSound(soundVolume.value);
soundVolume.onchange=()=>{if(!animating&&sound.getVolume()>0)sound.unlock().then(ok=>{if(ok&&!animating&&!document.hidden)sound.play('preview')});};
soundMute.onclick=()=>changeSound(sound.getVolume()>0?0:lastAudible||20);
syncSound();
function sfx(kind){if(!instant()&&!document.hidden)sound.play(kind);}
function sfxEvent(e){if(!instant()&&!document.hidden)sound.playEvent(e);}
document.addEventListener?.('visibilitychange',()=>{if(document.hidden)sound.stop()});
try{motion.value=localStorage.getItem('lbt_motion')||'1'}catch(e){}
if(!['1','2','0','auto'].includes(motion.value))motion.value='1';
motion.onchange=()=>{try{localStorage.setItem('lbt_motion',motion.value)}catch(e){}syncMotion();if(instant()&&animating){skipMotion=true;sound.stop();finishFX();pendingDelay?.();}};
$('skipMotion').onclick=()=>{skipMotion=true;sound.stop();finishFX();pendingDelay?.();$('animMessage').textContent='최종 결과로 이동 중…'};
const reduced=()=>typeof window.matchMedia==='function'&&window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const instant=()=>skipMotion||motion.value==='0'||(motion.value==='auto'&&reduced());
function syncMotion(){let off=motion.value==='0'||(motion.value==='auto'&&reduced());document.documentElement.classList.toggle('motion-reduced',off);if(off)sound.stop();}
syncMotion();
if(typeof window.matchMedia==='function'){const mq=window.matchMedia('(prefers-reduced-motion: reduce)');if(mq.addEventListener)mq.addEventListener('change',syncMotion);else if(mq.addListener)mq.addListener(syncMotion);}
let pendingDelay=null;const delay=ms=>instant()?Promise.resolve():new Promise(resolve=>{let timer;const done=()=>{clearTimeout(timer);pendingDelay=null;resolve()};pendingDelay=done;timer=setTimeout(done,ms/(Number(motion.value)||1))});
function setStage(label,message){$('animStage').textContent=label;$('animMessage').textContent=message;}
function tileAt(i){return i>=0&&i<20?$('board').querySelector(`[data-cell="${i}"]`):null}
function pulse(el,cls='firing'){if(!el)return;el.classList.remove(cls);void el.offsetWidth;el.classList.add(cls)}
function floatAt(el,label,color){if(!el||instant())return;let f=document.createElement('span');f.className='float-score';f.textContent=label;f.style.setProperty('--float-color',color||'#237d67');f.style.animationDuration=(650/(Number(motion.value)||1))+'ms';el.append(f);setTimeout(()=>f.remove(),700/(Number(motion.value)||1));}
function markCells(){[...$('board').children].forEach((lane,c)=>[...lane.querySelectorAll('.tile')].forEach((tile,r)=>{tile.dataset.cell=r*5+c;tile.classList.remove('dead','bingo');let v=tile.querySelector('.val');if(v)v.textContent='·';tile.disabled=true;}));}
function clearFX(){hideSynergy(); $('board').querySelectorAll('.firing,.targeted,.growing,.shaking').forEach(e=>e.classList.remove('firing','targeted','growing','shaking')); }
function lockUI(on){['deck','skills','relics','logs','draft'].forEach(id=>$(id).inert=on);['reset','guide','codex'].forEach(id=>$(id).disabled=on);$('board').inert=on;const btn=$('mainAction');if(btn)btn.disabled=on;$('skipMotion').hidden=!on;}
function statNodes(){return [...$('status').querySelectorAll('.stat')]}
async function animateStats(shown,totals,start,changes,ms){
 const stats=statNodes(), old=[...shown];changes.forEach((n,i)=>totals[i]+=n);let duration=instant()?0:ms/(Number(motion.value)||1);let begin=performance.now();
 function draw(t){for(let i=0;i<5;i++){shown[i]=Math.round(old[i]+(start[i]+totals[i]-old[i])*t);stats[i].querySelector('strong').textContent=fmt(shown[i]);stats[i].querySelector('em').textContent='+'+fmt(shown[i]-start[i]);if(changes[i])stats[i].classList.add('stat-hot');}}
 if(!duration){draw(1);return;}
 await new Promise((resolve,reject)=>{function tick(now){try{let p=instant()?1:Math.min(1,(now-begin)/duration);draw(1-Math.pow(1-p,3));if(p<1)requestAnimationFrame(tick);else resolve();}catch(err){reject(err)}}requestAnimationFrame(tick)});
 stats.forEach(e=>e.classList.remove('stat-hot'));
}
async function animateTraining(){
 if(animating||s.phase!=='ready')return;
 if(!instant())sound.unlock();
 resetCombo();
 animating=true;skipMotion=false;let initial=[...s.stats],shown=[...initial],totals=[0,0,0,0,0],events=[],playbackError=null;
 // Calculate on a clone and commit once, before playback (reload resumes at rewards).
 try{
  const next=JSON.parse(JSON.stringify(s));spin(next,events);s=next;save();cacheSynergies(events);lockUI(true);$('mainAction').textContent='훈련 진행 중…';$('draft').innerHTML='<div class="emptymsg">훈련 연출 완료 후 신규 심볼을 선택합니다.</div>';
  statNodes().forEach(e=>e.querySelector('em').textContent='+0');
  const template=document.createElement('template');template.innerHTML=boardMarkup(s);const finalLanes=[...template.content.children];
  if(!instant()){
   setStage('01 · SPIN','훈련 슬롯 회전 중');$('board').classList.add('in-motion');
   $('board').innerHTML=ATTR.map((a,c)=>`<div class="lane reel-spinning" style="${attrStyle(c)}"><div class="lane-title">${ICON[c]} ${a}</div>${Array.from({length:4},(_,r)=>`<div class="tile reel-window"><div class="reel-strip">${Array.from({length:7},(_,k)=>`<span>${symbolArt(DB[(c*17+r*7+k*13)%DB.length])}</span>`).join('')}</div></div>`).join('')}<div class="lane-foot">회전 중…</div></div>`).join('');
   await delay(350);for(let c=0;c<5;c++){if(instant())break;let old=$('board').children[c];old.replaceWith(finalLanes[c].cloneNode(true));markCells();pulse($('board').children[c],'reel-stop');$('board').children[c].querySelector('.lane-foot').textContent='정지';await delay(135);}
  }
  $('board').innerHTML=boardMarkup(s);markCells();$('board').classList.remove('in-motion');
  for(const e of events){if(instant())break;sfxEvent(e);clearFX(); if(comboTypes.includes(e.type)){bumpCombo(e);showSynergy(synergyRows[combo-1]);}let el=tileAt(e.cell), name=e.name||(el?.querySelector('.nm')?.textContent)||'훈련 보너스';
   switch(e.type){
    case 'bingo':await bingoFX(e);break;
    case 'research':setStage('03 · RESEARCH',e.reason+' · RP +'+fmt(e.value));pulse(el,'growing');await delay(synergyDelay());break;
    case 'buff':setStage('03 · SYNERGY',synergyRows[combo-1].route+' · '+synergyRows[combo-1].amount);pulse(el);e.targets.forEach(i=>{let x=tileAt(i);pulse(x,'targeted');if(i!==e.cell&&e.targets.length<=3) linkFX(e.cell,i,synergyRows[combo-1].tone==='red'?'#c84450':'#e1b34c');});await delay(synergyDelay());break;
    case 'growth':setStage('03 · SYNERGY',name+' 영구 성장 +'+e.value);pulse(el,'growing');burstFX(e.cell,'#e5b44c',8,'star');await delay(synergyDelay());break;
    case 'remove':await removalFX(e,name);break;
    case 'spawn':setStage('03 · SYNERGY','생성: '+D[e.id].name+' (다음 턴부터)');pulse(el,'growing');spawnFX(e.cell,e.id);await delay(synergyDelay());break;
    case 'transform':setStage('03 · SYNERGY',name+' → '+D[e.id].name+' (다음 턴부터)');if(e.source!==e.cell)linkFX(e.source,e.cell,'#aa79e0');pulse(el,'growing');transformFX(e.cell,e.id);await delay(420);break;
    case 'production':case 'gain':case 'allGain':{let change=[0,0,0,0,0];if(e.type==='allGain')change.fill(e.value);else change[e.a]=e.value;let label=e.type==='allGain'?'전체 +'+fmt(e.value):ATTR[e.a]+' +'+fmt(e.value);setStage(e.type==='production'?'04 · TRAINING':'03 · BONUS',name+' · '+label+(e.extra?' (추가 발동 '+e.extra+'회)':''));pulse(el);if(e.extra){burstFX(e.cell,COLORS[e.a],6,'star');}floatAt(el,'+'+fmt(e.value)+(e.extra?' ↻':''),e.type==='allGain'?'#237d67':COLORS[e.a]);if(e.type==='production'&&el){let v=el.querySelector('.val');if(v)v.textContent='+'+fmt(e.value)+(e.extra?' ↻':'');}await animateStats(shown,totals,initial,change,e.type==='production'?90:140);break;}
   }
  }
  hideSynergy();
  // Verify the playback total; game state stays authoritative in all modes.
  if(!instant()&&totals.some((v,i)=>v!==s.gain[i]))console.warn('Animation trace mismatch',totals,s.gain);
  setStage('05 · RESULT',s.gain.map((v,i)=>ATTR[i]+' +'+fmt(v)).join(' · ')); if(!instant())await summaryFX(s.gain); 
 }catch(err){console.error(err);playbackError=err;sound.stop();}
 finally{setComboTotal(events.filter(e=>comboTypes.includes(e.type)).length);$('comboLabel').textContent='이번 훈련 시너지 발동 '+combo+'회';finishFX();animating=false;syncSynergyButtons();skipMotion=false;$('board').classList.remove('in-motion');render();lockUI(false);setStage(playbackError?'연출 오류 · 결과 보존':'훈련 완료',playbackError?'연출을 완료하지 못했습니다. 게임 결과는 저장되었습니다. '+String(playbackError.message||playbackError).slice(0,160):s.gain.map((v,i)=>ATTR[i]+' +'+fmt(v)).join(' · '));}
}

// v0.12 presentation-only effects. No calls to game RNG or mutations of game state.
// Keep the last training trace in memory. No changes to the simulation or save.
let synergyRows=[];
const effectNames={consume:'섭취',cook:'조리',destroy:'파괴',cleanse:'회복',expire:'소멸'};
function describeSynergy(e,board){
 const from=['remove','transform'].includes(e.type)?e.source:e.cell;
 const origin=board[from]?.id;
 const targets=[...new Set(e.type==='buff'?e.targets:e.type==='spawn'?[]:[e.cell])].filter(i=>board[i]);
 const names=targets.map(i=>D[board[i].id].name);
 const label=String(e.label||'').replace(/×(\d+\.\d{6,})/g,(_,n)=>'×'+Number(Number(n).toFixed(3)));
 const down=/^-|×0(?:\.|$)/.test(label);
 let kind,amount='',mark='',tone='gold';
 switch(e.type){
  case 'buff':
   kind=down?'약화':label.includes('재발동')?'추가 생산':'강화';
   amount=label;mark=label.length<=7?label:kind;tone=down?'red':'gold';break;
  case 'growth':kind='영구 성장';amount='+'+fmt(e.value);mark=amount;tone='green';break;
  case 'research':kind='연구';amount='RP +'+fmt(e.value);mark=amount;tone='purple';break;
  case 'spawn':kind='생성';amount=D[e.id].name+' +1';tone='green';break;
  case 'transform':kind='변환';amount=D[e.id].name;mark=kind;tone='purple';break;
  case 'remove':
   kind=effectNames[e.why]||'제거';mark=kind;
   tone=e.why==='cleanse'?'green':['destroy','expire'].includes(e.why)?'red':'gold';
   if(e.why==='cleanse')amount='노출 '+e.stress+'회';
   break;
 }
 const dest=targets.length===1&&targets[0]===from?'':names.length>1?names[0]+' 외 '+(names.length-1)+'칸':names[0]||'';
 const title=origin?D[origin].name:'훈련 효과';
 const route=title+(dest?' → '+dest:'');
 const detail=targets.length>1?'적용 '+names.join(' · '):e.reason||(['spawn','transform'].includes(e.type)?'다음 턴부터 적용':'');
 return {from,origin,targets,kind,amount,mark,tone,route,detail};
}
function cacheSynergies(events){
 synergyRows=events.filter(e=>comboTypes.includes(e.type)).map(e=>describeSynergy(e,s.board));
 syncSynergyButtons();
}
function syncSynergyButtons(){
 for(const id of ['reviewBoard','reviewPick']){
  const b=$(id);b.hidden=animating||!synergyRows.length;
  b.textContent='시너지 '+synergyRows.length+'회 보기';
  b.onclick=showSynergies;
 }
}
function showSynergies(){
 if(animating||!synergyRows.length)return;
 modal('직전 훈련 · 시너지 '+synergyRows.length+'회', '<ol class="sy-list">'+synergyRows.map((r,i)=>
  `<li data-tone="${r.tone}"><small>${i+1}</small>${r.origin?symbolArt(D[r.origin]):'<span>✦</span>'}<div><b>${r.route}</b>${r.detail?`<small>${r.detail}</small>`:''}</div><strong>${r.kind} ${r.amount}</strong></li>`).join('')+'</ol>');
 $('modal').scrollTop=0;
}
function synergyDelay(){return synergyRows.length<=8?480:synergyRows.length<=18?380:290}
function showSynergy(r){
 const strip=$('synergyStrip');
 strip.dataset.tone=r.tone;
 strip.innerHTML=`<b>${r.kind}</b><span>${r.route}</span><strong>${r.amount}</strong>`;
 strip.hidden=false;
 const board=$('board');
 board.dataset.tone=r.tone;
 board.classList.add('sy-on');
 const src=tileAt(r.from);
 if(src)src.dataset.trigger='발동';
 if(!instant()&&!reduced()&&$('fxLayer').append){
  if(r.kind==='연구')burstFX(r.from,'#d1a5ff',6,'star');
  if(r.kind==='강화'||r.kind==='추가 생산')burstFX(r.from,'#ffe076',5,'star');
 }
 for(const i of r.targets){
  const el=tileAt(i);
  if(el)el.dataset.effect=r.mark;
 }
}
function hideSynergy(){
 const strip=$('synergyStrip');
 if(strip.hidden)return;
 strip.hidden=true;
 const board=$('board');
 board.classList.remove('sy-on');
 board.querySelectorAll('[data-trigger],[data-effect]').forEach(el=>{
  delete el.dataset.trigger;delete el.dataset.effect;
 });
}

const comboTypes=['buff','growth','remove','spawn','transform','research'];let combo=0,bestCombo=0;try{bestCombo=Math.max(0,Number(localStorage.getItem('lbt_combo_best'))||0)}catch(e){}
$('comboBest').textContent='BEST '+bestCombo;
function resetCombo(){cacheSynergies([]);combo=0;$('comboCount').innerHTML='0 <small>COMBO</small>';$('comboLabel').textContent='시너지 효과를 기다리는 중';$('comboCount').classList.remove('combo-hot')}
function setComboTotal(n){combo=n;$('comboCount').innerHTML=combo+' <small>COMBO</small>';$('comboCount').classList.toggle('combo-hot',combo>=5);if(combo>bestCombo){bestCombo=combo;$('comboBest').textContent='BEST '+bestCombo;try{localStorage.setItem('lbt_combo_best',String(bestCombo))}catch(e){}}}
function bumpCombo(e){setComboTotal(combo+1);$('comboLabel').textContent=({buff:'훈련 강화',growth:'영구 성장',remove:'심볼 제거',spawn:'신규 심볼 생성',transform:'심볼 변환',research:'연구 성공'})[e.type]||'시너지';pulse($('comboCount'),'combo-pop');$('comboCount').classList.toggle('combo-hot',combo>=5);if(combo>bestCombo){bestCombo=combo;$('comboBest').textContent='BEST '+bestCombo;try{localStorage.setItem('lbt_combo_best',String(bestCombo))}catch(e){}}}
function finishFX(){hideSynergy();$('fxLayer').replaceChildren();dismiss();}
function center(i){let el=tileAt(i);if(!el)return null;let r=el.getBoundingClientRect(),b=$('boardStage').getBoundingClientRect();return {x:r.left-b.left+r.width/2,y:r.top-b.top+r.height/2,w:r.width,h:r.height};}
function fxNode(cls,x,y,text){let n=document.createElement('div');n.className=cls;n.style.left=x+'px';n.style.top=y+'px';if(text)n.textContent=text;$('fxLayer').append(n);return n}
function playFrames(node,frames,ms,options={},remove=false){if(!node)return;const duration=ms/(Number(motion.value)||1),done=()=>{if(remove)node.remove()};try{if(typeof node.animate==='function'){const a=node.animate(frames,{duration,easing:'cubic-bezier(.2,.7,.25,1)',fill:'forwards',...options});if(a?.finished?.then)a.finished.then(done,done);else setTimeout(done,duration+50);return;}}catch(err){console.warn('Web Animations fallback',err)}const styles=frame=>{for(const [k,v] of Object.entries(frame))if(!['offset','easing','composite'].includes(k))node.style[k]=String(v)};styles(frames[0]);void node.getBoundingClientRect();node.style.transition=`all ${duration}ms ease-out`;requestAnimationFrame(()=>styles(frames[frames.length-1]));setTimeout(()=>{if(!remove)node.style.transition='';done()},duration+50);}
function fxAnim(node,frames,ms){if(instant()){node.remove();return}playFrames(node,frames,ms,{},true);}
function linkFX(from,to,color='#e1b34c'){if(instant()||from===to)return;let a=center(from),b=center(to);if(!a||!b)return;let n=fxNode('fx-link',a.x,a.y),len=Math.hypot(b.x-a.x,b.y-a.y),ang=Math.atan2(b.y-a.y,b.x-a.x)*180/Math.PI;n.style.width=len+'px';n.style.setProperty('--fx',color);let tr=`rotate(${ang}deg)`;fxAnim(n,[{transform:tr+' scaleX(0)',opacity:1},{transform:tr+' scaleX(1)',opacity:1,offset:.45},{transform:tr+' scaleX(1)',opacity:0}],430);}
function burstFX(i,color,n=10,shape='dot'){if(instant()||reduced())return;let a=center(i);if(!a)return;for(let k=0;k<n;k++){let p=fxNode('fx-particle '+shape,a.x,a.y);p.style.setProperty('--fx',shape==='shard'?['#ff695c','#ffb134','#fff2ca'][k%3]:color);let ang=(k/n)*Math.PI*2+0.13,dist=22+(k%4)*9;playFrames(p,[{transform:'translate(-50%,-50%) scale(.6)',opacity:1},{transform:`translate(${Math.cos(ang)*dist}px,${Math.sin(ang)*dist}px) rotate(${k*90}deg) scale(.3)`,opacity:0}],250+(k%3)*24,{easing:'steps(6)'},true)}}
function flyFX(from,to,icon,color){let a=center(from),b=center(to);if(!a||!b||instant())return;let n=fxNode('fx-fly',a.x,a.y);n.innerHTML=icon;n.style.setProperty('--fx',color);fxAnim(n,[{transform:'translate(-50%,-50%) scale(1)',opacity:1},{transform:`translate(${(b.x-a.x)*.5}px,${(b.y-a.y)*.5-18}px) scale(.8)`,opacity:1,offset:.55},{transform:`translate(${b.x-a.x}px,${b.y-a.y}px) scale(.1)`,opacity:0}],400)}
function spawnFX(i,id){let a=center(i);if(!a)return;let n=fxNode('fx-spawn',a.x,a.y);n.innerHTML=symbolArt(D[id])+' +1';n.style.setProperty('--fx',COLORS[D[id].a]);fxAnim(n,[{transform:'translate(-50%,-20%) scale(.4)',opacity:0},{transform:'translate(-50%,-85%) scale(1.1)',opacity:1,offset:.35},{transform:'translate(-50%,-150%) scale(.9)',opacity:0}],650)}
function transformFX(i,id){let a=center(i);if(!a)return;burstFX(i,'#a477dc',12,'star');let n=fxNode('fx-transform',a.x,a.y);n.innerHTML=`<span>${symbolArt(D[id])}</span><strong>${D[id].name}</strong><small>다음 턴 변환</small>`;n.style.setProperty('--fx',COLORS[D[id].a]);n.style.width=a.w+'px';fxAnim(n,[{transform:'translate(-50%,-50%) scale(.45) rotateY(90deg)',opacity:0},{transform:'translate(-50%,-50%) scale(1) rotateY(0)',opacity:1,offset:.35},{transform:'translate(-50%,-50%) scale(1)',opacity:1,offset:.8},{transform:'translate(-50%,-50%) scale(.9)',opacity:0}],570)}
async function removalFX(e,name){let el=tileAt(e.cell),src=tileAt(e.source),label={consume:'섭취',cook:'조리',destroy:'파괴',cleanse:'회복',expire:'소멸'}[e.why]||'제거';setStage('03 · SYNERGY',name+' · '+label+(e.why==='cleanse'?' · 노출 '+e.stress+'회 극복':''));pulse(src);if(!el)return;if(e.why==='consume'||e.why==='cook'){linkFX(e.cell,e.source,'#e5a455');flyFX(e.cell,e.source,el.querySelector('.ic')?.innerHTML||'✦','#e5a455');el.classList.add('fx-eaten');}else if(e.why==='destroy'){pulse(el,'shaking');burstFX(e.cell,'#dfa841',14,'shard');linkFX(e.source,e.cell,'#df9a42');}else{burstFX(e.cell,e.why==='cleanse'?'#59c3a1':'#a0aabc',9,'star');if(e.source!==e.cell)linkFX(e.source,e.cell,'#59c3a1');}await delay(Math.max(320,synergyDelay()));el.classList.add('vanishing','dead');let v=el.querySelector('.val');if(v)v.textContent=label;}
function reveal(kind,html){if(instant())return;let el=$('showcase');el.className='showcase '+kind;el.innerHTML=html;el.hidden=false;playFrames(el,[{opacity:0,transform:'translate(-50%,-48%) scale(.94)'},{opacity:1,transform:'translate(-50%,-50%) scale(1)'}],220,{fill:'both'});}
function dismiss(){let el=$('showcase');el.hidden=true;el.getAnimations?.().forEach(a=>a.cancel());el.style.opacity='';el.style.transform='';el.style.transition='';el.replaceChildren()}
function bingoLine(indices){if(!indices.length)return;let pts=indices.map(center).filter(Boolean);if(!pts.length)return;let layer=$('fxLayer'),svg=document.createElementNS('http://www.w3.org/2000/svg','svg');svg.classList.add('bingo-svg');let add=(tag,attrs)=>{let x=document.createElementNS(svg.namespaceURI,tag);Object.entries(attrs).forEach(([k,v])=>x.setAttribute(k,v));svg.append(x);return x};let minX=Math.min(...pts.map(p=>p.x)),maxX=Math.max(...pts.map(p=>p.x)),minY=Math.min(...pts.map(p=>p.y)),maxY=Math.max(...pts.map(p=>p.y));if(pts.every(p=>p.x===pts[0].x)||pts.every(p=>p.y===pts[0].y)){add('line',{x1:minX,y1:minY,x2:maxX,y2:maxY,stroke:'#ffcf50','stroke-width':7,'stroke-linecap':'round',opacity:.85});}else if(pts.length===5&&pts.some(p=>pts.filter(q=>q.x===p.x).length===3)&&pts.some(p=>pts.filter(q=>q.y===p.y).length===3)){let c=pts.find(p=>pts.filter(q=>q.x===p.x).length===3&&pts.filter(q=>q.y===p.y).length===3);if(c){add('line',{x1:minX,y1:c.y,x2:maxX,y2:c.y,stroke:'#ffcf50','stroke-width':5});add('line',{x1:c.x,y1:minY,x2:c.x,y2:maxY,stroke:'#ffcf50','stroke-width':5});}}else{add('rect',{x:minX-pts[0].w*.44,y:minY-pts[0].h*.44,width:maxX-minX+pts[0].w*.88,height:maxY-minY+pts[0].h*.88,rx:10,fill:'none',stroke:'#ffcf50','stroke-width':3,'stroke-dasharray':'7 4'});}pts.forEach(p=>add('circle',{cx:p.x,cy:p.y,r:5,fill:'#fff6cb',stroke:'#e9b744','stroke-width':2}));layer.append(svg);fxAnim(svg,[{opacity:0},{opacity:1,offset:.2},{opacity:1,offset:.65},{opacity:0}],1050);}
async function bingoFX(e){let skills=e.skills.map(id=>SK.find(k=>k[0]===id)), patterns=e.patterns.map(id=>SK.find(k=>k[0]===id));setStage('02 · BINGO',skills.length?'스킬 획득: '+skills.map(k=>k[1]).join(' · '):'빙고 완성!');e.cells.forEach(i=>{let x=tileAt(i);x?.classList.add('bingo');pulse(x,'firing')});let groups=Object.values(e.groups||{}).flat();if(!groups.length)groups=[e.cells];groups.filter(p=>p.length).forEach(bingoLine);reveal('bingo-show',`<div class="show-kicker">TRAINING PATTERN COMPLETE</div><div class="show-title">BINGO!</div><div class="show-caption">${patterns.length}종 패턴 완성</div>`);await delay(650);if(instant())return;dismiss();if(skills.length){sfx('skill');for(let offset=0;offset<skills.length&&!instant();offset+=6){let batch=skills.slice(offset,offset+6);reveal('skill-show',`<div class="show-kicker">NEW SKILL · ${skills.length}개 획득${skills.length>6?' · '+(offset+1)+'–'+(offset+batch.length):''}</div><div class="show-title small">✦ 스킬 획득!</div><div class="skill-reveal-list">${batch.map(k=>`<div><strong>${k[1]}</strong><small>${k[3]}</small></div>`).join('')}</div><div class="show-caption">다음 훈련부터 적용</div>`);await delay(1050+Math.min(450,batch.length*90));dismiss();}}else await delay(180);if(e.upgrades?.length&&!instant()){sfx('skill');let up=e.upgrades;reveal('skill-show',`<div class="show-kicker">SKILL EVOLUTION</div><div class="show-title small">✦ 스킬 강화!</div><div class="skill-reveal-list">${up.map(k=>`<div><strong>${k.name}</strong><small>Lv.${k.from} → Lv.${k.level}${k.level===5?' · 진화':''}</small></div>`).join('')}</div><div class="show-caption">다음 훈련부터 적용</div>`);await delay(1000);dismiss();}}
function overdriveRank(total){return total>=1000000?'이사장이 너무해!':total>=100000?'LEGENDARY':total>=50000?'LIMIT BREAK':total>=10000?'OVERDRIVE':total>=5000?'SUPER TRAINING':total>=1000?'EXCELLENT':total>=500?'GREAT TRAINING':total>=100?'GOOD TRAINING':'훈련 성과';}
async function summaryFX(gain){sfx('summary');let total=gain.reduce((a,b)=>a+b,0);reveal('summary-show',`<div class="show-kicker">TRAINING COMPLETE</div><div class="show-title small">${overdriveRank(total)}</div><div class="summary-gains">${gain.map((v,i)=>`<div style="--a:${COLORS[i]}"><small>${ATTR[i]}</small><strong>+${fmt(v)}</strong></div>`).join('')}</div><div class="show-caption">총 +${fmt(gain.reduce((a,b)=>a+b,0))} · 시너지 ${combo}회</div>`);await delay(570);dismiss()}
async function animateRace(){if(animating||s.phase!=='race')return;if(!instant())sound.unlock();animating=true;skipMotion=false;let playbackError=null;try{let next=JSON.parse(JSON.stringify(s));runRace(next);s=next;save();lockUI(true);$('mainAction').textContent='레이스 결과 확인 중…';let r=s.raceResult;setStage('RACE','목표 레이스 · '+r.name);$('draft').innerHTML='<div class="emptymsg">레이스 결과를 확인하는 중입니다.</div>';if(!instant()){reveal('race-show',`<div class="show-kicker">GOAL RACE · ${r.name}</div><div class="show-title small">레이스 결과 판정</div><div class="race-track"><span class="track-runner">🏇</span><span class="track-finish">▥</span></div><div class="show-caption">육성 점수 평가 · 실제 주행 시뮬레이션 아님</div>`);let runner=$('showcase').querySelector('.track-runner');playFrames(runner,[{left:'3%'},{left:'83%'}],740,{easing:'cubic-bezier(.2,.6,.3,1)'});await delay(830);if(!instant()){sfx(r.pass?'pass':'fail');reveal('race-show '+(r.pass?'race-pass':'race-fail'),`<div class="show-kicker">${r.name}</div><div class="show-title race-rank">${r.rank}<small>착</small></div><div class="race-verdict">${r.pass?'목표 달성!':'목표 미달성'}</div><div class="race-meter"><i style="width:${Math.min(100,r.score/r.target*100)}%"></i></div><div class="show-caption">평가 ${fmt(r.score)} / 요구 ${fmt(r.target)}</div><div class="show-caption">${r.pass?(s.phase==='won'?'정규 육성 클리어 · 무한 모드 해금':s.phase==='relic'?'유물 선택 · 재선택권 및 제거권 지급':'재선택권 및 제거권 지급'):'이번 육성이 종료됩니다'}</div>`);await delay(1150);}}}catch(err){console.error(err);playbackError=err;sound.stop()}finally{finishFX();animating=false;skipMotion=false;render();lockUI(false);setStage(playbackError?'연출 오류 · 결과 보존':'RACE RESULT',playbackError?'레이스 연출 오류: '+String(playbackError.message||playbackError).slice(0,160):s.raceResult?`${s.raceResult.name} ${s.raceResult.rank}착 · ${s.raceResult.pass?'목표 달성':'목표 미달성'}`:'레이스 결과');}}

// Startup rendering must not leave a blank screen or erase the original save.
try{render();if(startupNotice)setStage('저장 확인',startupNotice);}
catch(err){console.error('게임 초기 화면 오류',err);const backed=backupSave(rawSave);try{s=newGame();render();setStage('저장 복구 안내','이전 육성 화면을 표시하지 못해 새 육성 화면을 열었습니다. '+(backed?'기존 저장 백업을 보존했습니다. ':'')+String(err.message||err));}catch(fatal){console.error(fatal);window.lbtBootError?.(fatal);}}
window.lbtBootComplete=true;
