'use strict';
const ATTR=['스피드','스태미나','파워','근성','지능'], PRE=['SPD','STA','POW','GUT','WIS'], ICON=['↗','♥','✊','🔥','✦'], COLORS=['#398ddc','#dc6470','#d89a32','#db6799','#42a67d'];
// name | icon | tags | text | optional generated-only marker
const raw=[
`기본 스피드|↗|BASIC|고유 효과 없음
당근|🥕|FOOD|소비 시 스피드 +2
러닝머신|🏃|FACILITY|인접 기본 스피드 +1
운동화|👟|TOOL|같은 열의 다른 스피드마다 자신의 생산 +1
스타팅 게이트|🚦|FACILITY|최상단 행에서 자신의 생산 ×3
스톱워치|⏱|TOOL|인접 기본 스피드 하나 추가 생산
사쿠라 바쿠신 오|🌸|UMA|가로로 연속된 스피드마다 자신의 생산 +2
고성능 러닝머신|🏃|FACILITY|인접 스피드 생산 +2
당근 주스|🧃|FOOD|소비 시 스피드 +8
직선 주로|🛤|FACILITY|같은 행의 다른 스피드 생산 +1
스파이크|👟|TOOL|특기 일치 시 인접 시설 하나 추가 생산
사일런스 스즈카|🍃|UMA|인접 우마무스메가 없으면 자신의 생산 ×3
트윈 터보|💨|UMA|최초 3회 등장 시 자신의 생산 ×4
니시노 플라워|🌷|UMA|인접 식물 성장 카운트 +1
오구리 캡|🍚|UMA,CONSUMER,SCALING|인접 음식 최대 3개 소비, 각각 영구 +1
타이키 셔틀|🎯|UMA|인접한 스피드 빙고가 있으면 자신의 생산 ×4
마루젠스키|🏎|UMA|같은 행의 다른 스피드 생산 ×2
사쿠라 치요노 오|🌺|UMA,SCALING|인접 식물 변환마다 영구 +2
키타산 블랙|🎆|UMA|인접 스피드 생산 ×2, 기본 스피드는 대신 ×3
아몬드 아이|💎|UMA|특기 일치 시 인접 스피드 최대 3개 추가 생산`,
`기본 스태미나|♥|BASIC|고유 효과 없음
우유|🥛|FOOD|소비자의 기본 생산량 영구 +1
당근 씨앗|🌱|PLANT|성장 3회마다 당근 2개로 변환
수영장|🏊|FACILITY|인접 기본 스태미나 생산 +1
스포츠 드링크|🥤|TOOL|인접 부정적 심볼 하나 제거 후 자신도 소멸
장거리 훈련|⛰|FACILITY|3회 등장마다 스태미나 +6
트레이닝 노트|📓|TOOL,SCALING|특기 일치 2회마다 영구 +1
텃밭|🌿|PLANT,PRODUCER|3회 성장마다 당근 생성
재능의 씨앗|🌰|PLANT|성장 10회 후 재능의 꽃으로 변환
재능의 꽃|🌻|PLANT|기본 생산 +5|G
학생식당|🍽|FACILITY,PRODUCER|3회 등장마다 당근 또는 우유 생성
은빛 트로피|🏆|TROPHY,SCALING|목표 레이스 달성마다 영구 +2
메지로 맥퀸|🍰|UMA,SCALING|특기 일치 시 영구 +1
맨해튼 카페|☕|UMA|최초 등장 제외, 직전 턴 미등장 시 생산 ×4
슈퍼 크릭|🍼|UMA,SCALING|인접 부정적 심볼 최대 2개 제거, 각각 영구 +2
라이스 샤워|🌹|UMA|기본 생산 1 이하인 인접 심볼마다 자신의 생산 +3
세이운 스카이|🎣|UMA,SCALING|외부 생산 강화가 없으면 영구 +1
메지로 팔머|⛳|UMA|외곽의 다른 스태미나 생산 ×2
타마모 크로스|⚡|UMA,PRODUCER|인접 음식 최대 2개 복제
황금 트로피|🏅|TROPHY,SCALING|GⅠ 레이스 승리마다 영구 +5`,
`기본 파워|✊|BASIC|고유 효과 없음
샌드백|🥊|FACILITY,BREAKABLE|파괴 시 파워 +12
웨이트 기구|🏋|FACILITY,BREAKABLE|인접 기본 파워 생산 +2. 파괴 시 파워 +6, 고철 생성
철구|⚙|FACILITY,BREAKABLE|파괴 시 파워 +8, 고철 생성
고철|🔩|MATERIAL,BREAKABLE|파괴 시 파워 +3
주먹밥|🍙|FOOD|소비 시 파워 +4
훈련 교재|📚|MATERIAL,BREAKABLE|파괴 시 무작위 기본 심볼 2개 생성
정비 도구|🔧|TOOL,RECYCLER|인접 고철 하나 소비 후 철구 생성. 파괴보다 먼저 처리
조리실|🍳|FACILITY|인접 당근 2개 소비 후 햄버그 생성
당근 햄버그|🍔|FOOD|소비 시 모든 스탯 +3
강화 웨이트|🏋|FACILITY,BREAKABLE|인접 파워 생산 +2. 파괴 시 파워 +15
카와카미 프린세스|👑|UMA,DESTROY_SYNERGY|인접 파괴 대상이 파괴될 때마다 파워 +5
히시 아케보노|🍲|UMA|인접 음식 2개 소비 후 특대 정식 생성
비와 하야히데|🔬|UMA|인접 시설 종류마다 자신의 생산 +2
젠틸돈나|💪|UMA,DESTROYER,SCALING|인접 파괴 대상 최대 2개 파괴, 각각의 기본 생산량 영구 흡수
보드카|🏍|UMA,DESTROYER|인접 파괴 대상 하나 파괴, 자신의 생산 ×3
히시 아마존|🔥|UMA,CONSUMER|인접 음식 하나 소비 시 자신의 생산 ×4
특대 당근 정식|🍱|FOOD|소비자 영구 +3|G
나리타 브라이언|🐺|UMA,DESTROYER,SCALING|인접 파괴 대상 최대 3개 파괴, 각각 영구 +2
킹 헤일로|🎀|UMA|특기 일치 시 인접 기본 하나를 같은 속성 희귀 이상으로 변환`,
`기본 근성|🔥|BASIC|고유 효과 없음
피로|🌙|NEGATIVE|인접 심볼 생산 -1|G
편두통|🌩|NEGATIVE|인접 우마무스메 영구 성장 차단|G
훈련 실패|💥|NEGATIVE|같은 열의 다른 심볼 생산 절반, 이후 소멸|G
응원 깃발|🚩|TOOL|인접 기본 근성 생산 +1
불굴의 의지|🔥|SCALING|인접 부정적 심볼마다 자신의 생산 +3
하루 우라라|🌸|UMA,SCALING|목표 달성했지만 1착이 아닌 레이스마다 영구 +3
과훈련|🥵|TOOL|자신의 생산 ×4, 3회 등장마다 피로 생성
응원 메가폰|📣|TOOL|인접 근성 생산 ×2, 3회 등장 후 소멸
연습 능숙○|🛡|TOOL,SCALING|인접 훈련 실패 제거, 성공 시 영구 +1
역경|⚡|TOOL|이번 턴 제거된 부정적 심볼마다 근성 +3
나이스 네이처|🥉|UMA|같은 열에 근성 정확히 3개면 자신의 생산 ×3
토카이 테이오|🎵|UMA|지난 등장 이후 훈련 실패 발생 시 자신의 생산 ×5
마치카네 탄호이저|🎺|UMA|3회 등장마다 인접 부정적 심볼 하나를 피로로 변환
엘 콘도르 파사|🦅|UMA|외곽 ×2, 모서리 ×3
그래스 원더|🍵|UMA|자신보다 기본 생산량 높은 인접 심볼마다 자신의 생산 +3
메이쇼 도토|🐑|UMA,SCALING|인접 부정적 심볼 2개 이상이면 하나 제거하고 영구 +3
스페셜 위크|🍙|UMA,CONSUMER|인접 음식 하나 소비, 인접 다른 우마무스메마다 근성 +2
스틸 인 러브|💗|UMA|인접 근성 3개 이상이면 최대 3개 추가 생산
오르페브르|👑|UMA,DESTROY_SYNERGY|인접 파괴 대상이 파괴될 때마다 근성 +5`,
`기본 지능|✦|BASIC|고유 효과 없음
교과서|📖|FACILITY|인접 기본 지능 생산 +1
훈련 계획표|📋|TOOL|인접 심볼 하나의 다음 턴 특기 배치 가중치 ×3
클로버|🍀|TOOL|심볼 재선택권 +1 후 소멸
전술 보드|📐|TOOL|인접 서로 다른 속성마다 자신의 생산 +1
연습 파트너|🤝|TOOL|인접 기본 심볼 3개 이상이면 지능 +4
양호실|🏥|FACILITY|인접 부정적 심볼 하나 제거
트레이너|🧢|MANIPULATOR|인접 특기 불일치 심볼 하나를 자신의 특기 열로 교환
고정 훈련|📌|MANIPULATOR|인접 심볼 하나를 다음 턴 같은 위치에 고정
와일드 심볼|🃏|MANIPULATOR|빙고에서 현재 훈련 열의 속성을 대신함. 생산 속성은 지능
방향 지시|➤|TOOL|무작위 인접 심볼 하나의 생산 ×3
집중 훈련|🎯|MANIPULATOR|같은 열의 기본 심볼 하나를 해당 열 속성으로 임시 변환
에어 샤커|💻|UMA|기본 생산 합계가 가장 낮은 다른 열의 심볼 생산 +1
미호노 부르봉|🤖|UMA|직전 턴과 같은 위치면 같은 열의 다른 심볼 생산 ×2
아그네스 타키온|🧪|UMA|인접 기본 심볼 하나를 같은 속성 고급으로 영구 변환
마치카네 후쿠키타루|🔮|UMA|7회 등장마다 무작위 희귀 심볼 생성
골드 쉽|🚀|UMA,MANIPULATOR|무작위 열을 재추첨하거나 생산 ×2 (각 50%)
다이와 스칼렛|🎀|UMA|기본 생산량이 인접 심볼보다 모두 높으면 자신의 생산 ×3
심볼리 루돌프|👑|UMA|인접 서로 다른 속성마다 모든 스탯 +2
하야카와 타즈나|🍃|FRIEND|인접 부정 효과 무효화, 인접 특기 일치 생산 +2`];
const DB=raw.flatMap((block,a)=>block.split('\n').map((line,k)=>{let [name,icon,tags,desc,g]=line.split('|');return {id:PRE[a]+String(k+1).padStart(2,'0'),a,k:k+1,name,icon,tags:tags.split(','),desc,r:k<7?0:k<14?1:k<18?2:3,generated:g==='G'};}));
// New cross-attribute destruction components. IDs are stable; rarity explicitly set.
DB.push(
 {id:'SPD21',a:0,k:21,name:'기록 측정기',icon:'⏲',tags:['TOOL','BREAKABLE'],desc:'파괴 시 스피드 +8',r:0,generated:false},
 {id:'STA21',a:1,k:21,name:'보급 카트',icon:'📦',tags:['PRODUCER','DESTROY_SYNERGY'],desc:'2회 등장마다 샌드백·철구·훈련 더미 중 하나 생성',r:1,generated:false},
 {id:'POW21',a:2,k:21,name:'훈련 더미',icon:'🎯',tags:['FACILITY','BREAKABLE'],desc:'파괴 시 파워 +10 및 고철 하나 생성',r:0,generated:false},
 {id:'GUT21',a:3,k:21,name:'응원단',icon:'📣',tags:['DESTROY_SYNERGY','SCALING'],desc:'인접 파괴 대상이 파괴될 때마다 영구 +1 (턴당 최대 2)',r:1,generated:false},
 {id:'WIS21',a:4,k:21,name:'재활용 연구소',icon:'♻',tags:['DESTROY_SYNERGY','PRODUCER'],desc:'인접 파괴가 2회 누적될 때마다 훈련 더미 하나 생성',r:1,generated:false}
);
// v0.15: adversity is a separate status lifecycle, never BREAKABLE.
DB.push(
 {id:'SPD22',a:0,k:22,name:'무리한 질주',icon:'💨',tags:['TOOL','STRESS_SOURCE'],desc:'자신의 생산 ×2. 2회 등장마다 편두통 생성',r:1,generated:false},
 {id:'STA22',a:1,k:22,name:'휴식',icon:'🛏',tags:['RECOVERY'],desc:'보드 전체에서 가장 오래 노출된 성숙 부정적 심볼 하나 회복',r:0,generated:false},
 {id:'POW22',a:2,k:22,name:'고강도 웨이트',icon:'🏋',tags:['TOOL','STRESS_SOURCE'],desc:'자신의 생산 ×3. 2회 등장마다 훈련 실패 생성',r:1,generated:false},
 {id:'GUT22',a:3,k:22,name:'회복의 증표',icon:'💖',tags:['RECOVERED'],desc:'자신의 생산 +5. 보드 전체 역경 공급 심볼 생산 ×2 (증표 중첩 없음). 2회 등장 후 소멸',r:1,generated:true},
 {id:'GUT23',a:3,k:23,name:'나리타 타이신',icon:'🐾',tags:['UMA','ADVERSITY','SCALING','STRESS_SOURCE'],desc:'보드 전체 활성 부정적 상태 2개 이상이면 영구 +1 및 생산 ×2.5. 3회 등장마다 밤샘 습관 생성',r:2,generated:false},
 {id:'WIS22',a:4,k:22,name:'밤샘 습관',icon:'🌃',tags:['NEGATIVE'],desc:'같은 열의 다른 심볼 생산 ×0.4, 다른 열 ×0.75. 성숙 후 회복 가능',r:0,generated:true},
 {id:'WIS23',a:4,k:23,name:'회복 일지',icon:'📔',tags:['TOOL','ADVERSITY','SCALING'],desc:'회복 노출 2회분 누적마다 영구 +1 (턴당 최대 +3)',r:1,generated:false}
);
// v0.20 food economy
DB.push(...[
 ['POW23',2,'쌀','🍚','FOOD,INGREDIENT','섭취 시 파워 +3',0],
 ['GUT24',3,'감자','🥔','FOOD,INGREDIENT','섭취 시 근성 +3',0],
 ['STA23',1,'크림 스튜','🍲','FOOD,MEAL','섭취 시 스태미나 +8, 근성 +6',1],
 ['WIS24',4,'트레센 특선 정식','🍽️','FOOD,PREMIUM','섭취 시 모든 스탯 +5, 소비자 영구 +1',2,true],
 ['STA24',1,'논','🌾','PLANT,PRODUCER,FOOD_SOURCE','3회 등장마다 쌀 2개 생성',0],
 ['STA25',1,'목장','🐄','FACILITY,PRODUCER,FOOD_SOURCE','2회 등장마다 우유 생성',1],
 ['SPD23',0,'식재료 배달원','🚚','PRODUCER,FOOD_SOURCE','3회 등장마다 덱에서 가장 적은 식재료 생성',1],
 ['SPD24',0,'주스 제조기','🥤','TOOL,CHEF','인접 당근 하나 가공. 2회 누적마다 당근 주스 생성',0],
 ['STA26',1,'메지로 맥퀸 (디저트)','🍰','UMA,CONSUMER,SCALING','인접 요리 하나 섭취. 영양 8 누적마다 스태미나 +35, 영구 +1',2],
 ['WIS25',4,'영양사','📋','TOOL,FOOD_SUPPORT','인접 음식 섭취 시 영양가만큼 지능 획득',1],
 ['GUT25',3,'급식 당번','🍴','TOOL,FOOD_SUPPORT','인접 음식 하나당 자신의 생산 +1',0],
 ['POW24',2,'뷔페','🍽️','FACILITY,FOOD_SUPPORT','인접 음식의 스탯 섭취 보상 ×2 (중첩 없음)',3]
].map(([id,a,name,icon,tags,desc,r,generated=false])=>({id,a,k:Number(id.slice(3)),name,icon,tags:tags.split(','),desc,r,generated})));
DB.push(...[
 ['SPD25','페이스메이커','🏁','TOOL','인접 스피드 하나당 자신의 생산 +1, 인접 스피드 생산 +1',0],
 ['SPD26','다이타쿠 헬리오스','☀','UMA','인접 스피드 4개 이상이면 자신과 인접 스피드 생산 ×1.5 (헬리오스 배율 중첩 없음)',1],
 ['SPD27','비코 페가수스','⚡','UMA','인접 스피드 하나당 자신의 생산 +3. 스피드 빙고 완성 시 인접 스피드 +4',2],
 ['SPD28','킹 헤일로','👑','UMA','획득한 강화 대상 스킬의 레벨 합계당 자신의 생산 +3',2],
 ['SPD29','그란 알레그리아','🌟','UMA','스피드 관련 빙고 종류당 자신의 생산 +5. 자신이 포함된 빙고 경험치 ×2 (중첩 없음)',3]
].map(([id,name,icon,tag,desc,r])=>({id,a:0,k:Number(id.slice(3)),name,icon,tags:[tag],desc,r,generated:false})));
DB.push(...[
 ['WIS26','분석 컴퓨터','🖥️','TOOL,RESEARCH','이번 턴 연구 포인트당 자신의 생산 +2',0],
 ['WIS27','연구 노트','📓','TOOL,RESEARCH','누적 연구 포인트 10당 자신의 생산 +1',1],
 ['WIS28','연구 책임자','🔬','UMA,RESEARCH','이번 턴 연구 성공 시 인접 연구 심볼 ×1.75 및 하나 추가 생산',2],
 ['WIS29','종합 연구실','🧬','FACILITY,RESEARCH','연구 레벨당 자신의 생산 +10, 인접 연구 심볼 하나당 자신의 생산 ×1.8',3]
].map(([id,name,icon,tags,desc,r])=>({id,a:4,k:Number(id.slice(3)),name,icon,tags:tags.split(','),desc,r,generated:false})));
const D=Object.fromEntries(DB.map(x=>[x.id,x]));D.POW16.r=1; // early accessible destroyer
// Stronger equipment keeps destruction decks productive before a destroyer is drafted.
D.STA10.baseProduction=6;
for(const id of ['POW02','POW04','POW21','POW16'])D[id].baseProduction=2;
for(const [id,desc,extra] of [
 ['GUT02','인접 심볼 기본 생산 -1 및 생산 ×0.5. 부정적 상태 노출을 누적',[]],
 ['GUT03','인접 모든 심볼 영구 성장 차단 및 생산 ×0.5. 회복 후 성장 차단 해제',[]],
 ['GUT04','같은 열의 다른 심볼 생산 ×0.2, 다른 열 ×0.65. 활성 노출 2회 후 자연 소멸 (회복 보상 없음)',[]],
 ['GUT06','보드 전체 활성 상태의 노출 1회당 자신의 생산 +3 (최대 +24). 회복 노출 3회분 누적마다 영구 +1 (턴당 최대 +2)',['ADVERSITY']],
 ['GUT08','자신의 생산 ×2.5. 2회 등장마다 피로 생성',['STRESS_SOURCE']],
 ['GUT10','인접 성숙 훈련 실패 하나 회복, 성공 시 영구 +1',['RECOVERY']],
 ['GUT11','보드 전체 부정적 심볼 회복 시 노출 1회당 근성 +5',['ADVERSITY']],
 ['GUT14','3회 등장마다 인접 성숙 부정적 심볼 하나를 피로로 완화 (누적 노출 유지)',['ADVERSITY']],
 ['GUT17','보드에 부정적 상태 2개 이상이고 노출 3회 이상인 상태가 있으면 하나 회복, 영구 +3',['RECOVERY','ADVERSITY']],
 ['STA05','인접 성숙 부정적 심볼 하나 회복 후 자신 소멸',['RECOVERY']],
 ['STA15','보드 전체 성숙 상태 하나 및 인접 성숙 상태 하나 회복, 회복 하나당 영구 +1',['RECOVERY']],
 ['WIS07','보드 전체에서 가장 오래 노출된 성숙 부정적 심볼 하나 회복',['RECOVERY']]
]){D[id].desc=desc;D[id].tags.push(...extra);}

const INGREDIENTS=['SPD02','STA02','POW23','GUT24'], MEALS=['SPD09','POW06','POW10','STA23'], PREMIUM=['POW18','WIS24'];
for(const [ids,tag,n] of [[INGREDIENTS,'INGREDIENT',1],[MEALS,'MEAL',3],[PREMIUM,'PREMIUM',7]])for(const id of ids){if(!D[id].tags.includes(tag))D[id].tags.push(tag);D[id].nutrition=n;}
for(const [id,desc,r,tags] of [
 ['STA02','섭취 시 스태미나 +3',0,[]],['SPD09','섭취 시 스피드 +10',1,[]],['POW06','섭취 시 파워 +10',1,[]],['POW18','섭취 시 모든 스탯 +8',2,[]],
 ['STA03','성장 3회 달성 시 당근 2개로 변환',0,['FOOD_SOURCE']],
 ['STA08','성장 카운트 2회마다 당근 또는 감자 생성',1,['FOOD_SOURCE']],
 ['STA11','3회 등장마다 무작위 식재료 2개 생성',1,['FOOD_SOURCE']],
 ['STA19','인접 식재료 하나 복제 (완성 요리 제외)',1,['FOOD_SOURCE']],
 ['POW09','인접 식재료 2개로 일반 요리 제작, 모든 스탯 +4. 지정 레시피 우선',1,['CHEF']],
 ['POW13','인접 일반 요리 2개로 고급 요리 제작 (모든 스탯 +8, 파워 +8). 조리 실패 시 인접 음식 최대 2개 섭취. 누적 3개마다 모든 1차 생산 심볼 기본 생산 영구 +3',2,['CHEF','FARM_SUPPORT']],
 ['SPD15','인접 음식 최대 3개 섭취. 영양 1마다 영구 +1. 한 턴 음식 3개 이상 섭취 시 추가 영구 +1',2,[]],
 ['POW17','인접 최고 영양 음식 하나 섭취. 식재료 ×2, 일반 요리 ×4, 고급 요리 ×6',2,[]],
 ['GUT18','인접 음식 하나 섭취. 처음 먹는 종류면 영구 +4, 재섭취 영양 5 누적마다 영구 +1. 매 식사 모든 스탯 +영양가의 3배',2,['SCALING']]
]){D[id].desc=desc;D[id].r=r;D[id].tags.push(...tags);}
D.SPD02.desc='섭취 시 스피드 +3';D.POW10.desc='섭취 시 모든 스탯 +3';
// Retired symbols retain stable IDs in D for legacy saves, but are never newly drafted/generated.
const RETIRED=['SPD04','SPD05','STA06','WIS06','WIS11'];
for(const id of RETIRED){D[id].retired=true;DB.splice(DB.findIndex(d=>d.id===id),1);}
const PRIMARY_FOOD=['STA03','STA08','STA11','STA24','STA25','SPD23'];
for(const id of PRIMARY_FOOD)D[id].tags.push('PRIMARY_FOOD');
const farmBonusOf=s=>Number.isSafeInteger(s.farmBonus)&&s.farmBonus>=0?s.farmBonus:0;
const farmCreditOf=s=>Number.isSafeInteger(s.farmCredit)&&s.farmCredit>=0&&s.farmCredit<3?s.farmCredit:0;
const nutritionOf=(s,id)=>(D[id].nutrition||0)+(D[id].tags.includes('MEAL')&&R(s,'recipebook')?1:0)+(D[id].tags.includes('PREMIUM')&&R(s,'masterchef')?2:0);
const hasFood=s=>s.deck.some(x=>has(x,'CONSUMER')||has(x,'FOOD_SOURCE')||has(x,'CHEF'));
const SPEED_IDS=['SPD01','SPD03','SPD06','SPD07','SPD08','SPD10','SPD11','SPD12','SPD13','SPD16','SPD17','SPD18','SPD19','SPD20','SPD25','SPD26','SPD27','SPD28','SPD29'];
for(const id of SPEED_IDS)D[id].tags.push('SPEED_TEAM');
for(const [id,desc] of [
 ['SPD03','인접 기본 스피드 생산 +2'],['SPD06','인접 스피드 하나 추가 생산'],['SPD07','인접 스피드 하나당 자신의 생산 +2'],
 ['SPD08','인접 스피드 생산 +2'],['SPD10','같은 행 다른 스피드 생산 +2'],['SPD11','인접 스피드 3개 이상이면 자신의 생산 ×2.5'],
 ['SPD12','인접 스피드가 없으면 생산 ×4, 4개 이상이면 ×3'],['SPD13','인접 스피드 최대 2개 추가 생산'],
 ['SPD16','스피드 관련 빙고 포함 또는 인접 시 생산 ×4 및 해당 빙고 경험치 +1 (턴·스킬당 최대 +1)'],
 ['SPD17','같은 행 다른 스피드 생산 ×2. 해당 행 스피드 빙고 시 ×3'],
 ['SPD18','인접 식물 변환마다 영구 +2. 인접 스피드 빙고 칸마다 자신의 생산 +3'],
 ['SPD19','인접 스피드 생산 ×2, 기본 스피드 ×3. 자신이 스피드 빙고에 포함되면 인접 스피드 +3'],
 ['SPD20','인접 스피드 최대 3개 추가 생산. 자신이 스피드 빙고에 포함되면 최대 5개']
])D[id].desc=desc;
const SPEED_SKILLS=['spd','row','basic','uma','square','cross','corner','two','three'];
const EVOL_NAMES={spd:'질풍의 지배자',row:'섬광의 직선',basic:'훈련의 극의',uma:'최고의 팀워크',square:'완벽한 스타트',cross:'혼신의 질주',corner:'코너의 지배자',two:'상승기류',three:'폭발적인 기세'};
const SKILL_XP=[0,3,8,16,28];
const skillXP=(s,id)=>Math.max(0,Math.min(28,Number.isSafeInteger(s.skillXP?.[id])?s.skillXP[id]:0));
const skillLevel=(s,id)=>!H(s,id)?0:!SPEED_SKILLS.includes(id)?1:SKILL_XP.filter(x=>skillXP(s,id)>=x).length;
const skillName=(s,id)=>skillLevel(s,id)===5?EVOL_NAMES[id]:SK.find(x=>x[0]===id)?.[1]||id;
const hasSpeed=s=>s.deck.filter(x=>has(x,'SPEED_TEAM')).length>=5;
// Synergy Overdrive: multiply successful local engines, not unconditional global score.
for(const [id,desc] of [
 ['POW15','인접 파괴 대상 최대 2개 파괴, 각각 기본 생산량 영구 흡수 및 이번 생산 ×2'],
 ['POW16','인접 파괴 대상 하나 파괴. 성공 시 자신과 인접 파괴자 생산 ×2'],
 ['POW19','인접 파괴 대상 최대 3개 파괴, 각각 영구 +2, 생산 ×1.5 및 추가 생산 1회'],
 ['POW12','인접 파괴 대상 파괴마다 파워 +5 및 인접 파괴자 생산 ×1.5'],
 ['GUT20','인접 파괴마다 근성 +5. 보드 전체 파괴 하나당 자신 생산 ×1.75'],
 ['GUT21','인접 파괴마다 영구 +1 (턴 최대 +2). 인접 파괴자 생산 ×2'],
 ['WIS21','인접 파괴 2회 누적마다 훈련 더미 생성. 인접 파괴 대상 ×2, 인접 파괴 발생 시 인접 파괴자 ×2'],
 ['STA21','2회 등장마다 재료 하나 및 인접 파괴자당 재료 하나 추가 생성'],
 ['POW08','인접 고철 하나 소비 후 철구 생성. 성공 시 인접 파괴자 생산 ×3'],
 ['GUT08','자신 생산 ×2.5, 인접 회복 심볼당 ×1.5. 2회마다 피로 생성'],
 ['SPD22','자신 생산 ×2. 편두통 회복 하나당 추가 생산 1회. 2회마다 편두통 생성'],
 ['POW22','자신 생산 ×3. 훈련 실패 회복 하나당 추가 ×2. 2회마다 훈련 실패 생성'],
 ['GUT06','활성 노출당 생산 +4 (최대 +24), 회복 노출 3 누적마다 영구 +1 (턴 최대 +2). 회복 하나당 생산 ×2'],
 ['GUT11','회복 노출당 근성 +6. 회복 성공 턴 모든 역경 공급 생산 ×2'],
 ['STA15','보드 전체 성숙 상태 하나 및 인접 상태 하나 회복, 각각 영구 +1. 회복 성공 시 인접 우마무스메 ×2'],
 ['GUT17','부정 상태 2개 이상이면 노출 3 이상 상태 하나 회복, 영구 +3. 성공 시 자신 ×4, 인접 역경 계열 ×2'],
 ['GUT23','활성 부정 상태 2개 이상이면 영구 +1 및 ×2.5, 4개 이상이면 대신 ×4. 3회마다 밤샘 습관 생성'],
 ['WIS23','회복 노출 2 누적마다 영구 +1 (턴 최대 +3). 회복 성공 턴 생산 ×2. 2개 이상 회복 시 인접 역경 계열 ×2'],
 ['GUT22','자신 생산 +5. 증표 하나당 모든 역경 공급 생산 ×2 (곱연산 중첩). 2회 등장 후 소멸'],
 ['SPD15','인접 음식 최대 3개 섭취. 영양 1당 영구 +1, 3개 이상 섭취 추가 영구 +1. 음식 하나당 이번 생산 ×2.5'],
 ['GUT18','음식 하나 섭취. 새로운 종류 영구 +4, 재섭취 영양 5당 영구 +1, 모든 스탯 +영양×3. 식사 성공 시 이번 턴 전체 섭취 음식 종류당 자신과 인접 소비자 ×1.75'],
 ['POW13','인접 일반 요리 2개로 고급 요리 제작 (모든 스탯 +8, 파워 +8), 성공 시 모든 1차 생산 ×3. 실패 시 인접 음식 최대 2개 섭취, 섭취 성공 시 모든 1차 생산 ×2, 누적 3개마다 농장 영구 +3'],
 ['POW17','인접 최고 영양 음식 하나 섭취. 식재료 ×2, 일반 요리 ×4, 고급 요리 ×8'],
 ['STA26','인접 요리 섭취. 영양 8마다 스태미나 +40 및 영구 +1. 충전 성공 시 자신과 인접 1차 생산·소비자 ×4'],
 ['WIS25','인접 음식 섭취 영양가만큼 지능 획득. 인접 소비자 ×2, 고급 요리 섭취자는 대신 ×3'],
 ['GUT25','인접 음식 하나당 자신의 생산 +3, 인접 소비자 ×2'],
 ['POW24','인접 음식 자체 스탯 섭취 보상 ×2 (보상 중첩 없음). 인접 소비자 생산 ×3 (생산 배율 중첩)'],
 ['POW09','인접 식재료 2개로 일반 요리 제작, 모든 스탯 +5 및 인접 1차 생산·소비자 ×3. 지정 레시피 우선'],
 ['STA19','인접 식재료 하나 복제 (완성 요리 제외). 복제 성공 시 인접 1차 생산 ×3'],
 ['SPD14','인접 식물 성장 카운트 +1 및 생산 ×2']
])D[id].desc=desc;
for(const id of PRIMARY_FOOD)D[id].desc+=' · 이번 턴 음식 섭취 발생 시 인접 1차 생산 ×1.5 (곱연산 중첩)';
// Intelligence research is an independent permanent resource, not a blanket Wisdom-attribute buff.
const RESEARCH_IDS=['WIS02','WIS03','WIS05','WIS08','WIS09','WIS10','WIS12','WIS13','WIS14','WIS15','WIS16','WIS17','WIS18','WIS19','WIS20','WIS26','WIS27','WIS28','WIS29'];
const RESEARCH_ACTIONS=['WIS08','WIS09','WIS12','WIS13','WIS15','WIS17'];
for(const id of RESEARCH_IDS)if(!D[id].tags.includes('RESEARCH'))D[id].tags.push('RESEARCH');
for(const id of RESEARCH_ACTIONS)D[id].tags.push('RESEARCH_ACTION');
D.WIS08.r=0;D.WIS12.r=0;
for(const [id,desc] of [
 ['WIS02','인접 기본 지능 및 연구 심볼 생산 +2'],
 ['WIS03','인접 심볼 하나를 다음 턴 특기 가중치 ×3. 초기 추첨에서 실제 특기 일치(고정 제외) 시 연구 +1'],
 ['WIS05','인접 서로 다른 속성마다 자신의 생산 +2. 연구 Lv.1 이상이면 인접 특기 일치 심볼 ×1.5'],
 ['WIS08','인접 불일치 심볼 최대 2개를 특기 열로 이동. 성공마다 연구 +3'],
 ['WIS09','인접 특기 일치 심볼 하나를 다음 턴 고정. 새 고정 성공 시 연구 +1 및 대상 ×2'],
 ['WIS10','빙고에서 현재 열 속성 대체 (생산은 지능). 실제 빙고 종류 하나당 자신의 생산 ×1.5 (복합 제외)'],
 ['WIS12','같은 열의 불일치 기본 심볼 하나를 해당 열 속성으로 임시 변환, 연구 +2'],
 ['WIS13','인접 불일치 비기본 심볼 하나를 특기 열로 이동, 연구 +3 및 자신의 생산 ×2. 연구 Lv. 상승 턴 +5'],
 ['WIS14','직전 턴과 같은 위치면 같은 열의 다른 심볼 및 인접 특기 일치 심볼 ×2 (동일 대상 중복 없음)'],
 ['WIS15','인접 기본 하나를 같은 원래 속성 고급 심볼로 영구 변환, 연구 +5 및 자신의 영구 +2. 이번 턴 연구 포인트 3당 자신의 생산 ×1.5'],
 ['WIS16','연구 레벨에 따라 7~3회 등장마다 희귀 심볼 생성. 생성 시 자신과 인접 연구 ×3'],
 ['WIS17','다른 열마다 3개 후보를 검토해 특기 일치 증가가 가장 큰 배치 선택. 실제 개선 시 연구 +2, 증가 칸당 자신의 생산 ×2'],
 ['WIS18','기본 생산이 모든 인접 심볼보다 높으면 자신의 생산 ×3. 연구 Lv.1 이상에서 인접 특기 일치 칸당 자신의 생산 +2'],
 ['WIS19','인접 속성 종류당 모든 스탯 +2 및 자신의 생산 ×2. 5속성 인접 시 자신과 인접 연구 ×3'],
 ['WIS20','인접 부정 효과 무효화, 인접 특기 일치 생산 +2. 연구 Lv.1 이상이면 해당 대상 ×2.5']
])D[id].desc=desc;
const researchOf=s=>Number.isSafeInteger(s.research)&&s.research>=0?s.research:0;
const researchLevel=s=>[10,30,60,100,200].filter(n=>researchOf(s)>=n).length+Math.max(0,Math.floor((researchOf(s)-200)/100));
const researchMultiplier=s=>[1,1.5,2,3,4,6][Math.min(5,researchLevel(s))]+Math.max(0,researchLevel(s)-5);
const hasResearch=s=>s.deck.some(x=>has(x,'RESEARCH_ACTION'))||s.deck.filter(x=>has(x,'RESEARCH')).length>=2;
const BASIC=PRE.map(p=>p+'01');
const SK=[['spd','스피드 스타','스피드 특기 빙고','스피드 특기 배율 +0.5'],['sta','원호의 마에스트로','스태미나 특기 빙고','성장 카운트형 첫 등장 +1'],['pow','강인한 다리','파워 특기 빙고','파괴 보상 파워 +2'],['gut','불굴의 마음','근성 특기 빙고','부정 심볼마다 근성 +1'],['wis','냉정','지능 특기 빙고','특기 가중치 +20%'],['row','한 줄기 질풍','가로 스피드 5개','재완성 시 스피드 +10'],['basic','기초 훈련의 달인','한 줄 동일 기본 심볼','기본 심볼 생산 +1'],['food','먹보','가로 음식 5개','소비 시 음식 속성 +2'],['uma','우정의 힘','가로 우마무스메 5개','우마무스메 인접 동료당 생산 +1'],['rain','호선의 프로페서','가로 5속성','특기 일치 생산 +1'],['square','터다지기','동일 속성 2×2','해당 칸 생산 +1'],['cross','전신전령','동일 속성 십자가','중심 추가 생산'],['corner','코너 달인○','네 모서리 동일 속성','모서리 생산 ×1.5'],['two','꼬리 올리기','한 턴 빙고 2종','재완성 빙고당 보너스'],['three','꼬리 솟구치기','한 턴 빙고 3종','꼬리 올리기 보상 ×2'],['all','궁극의 훈련','20칸 모두 각자의 특기 열 일치 (스피드/스태미나/파워/근성/지능 각 4칸)','특기 배율 +0.5']];
const REL=[['book','트레이닝 교본','기본 심볼 특기 가중치 +1'],['cook','휴대용 조리 기구','조리실·아케보노가 남는 재료 하나를 보관해 다음 턴 조리 가능'],['lunch','도시락통','음식 자체 보상 ×2'],['repair','튼튼한 훈련 기구','시설 파괴 시 25% 확률로 복구'],['craft','장인의 도구','시설 파괴 보상 ×2'],['luck','행운의 부적','희귀·초희귀 등장 확률 상승'],['press','기자의 수첩','심볼 선택지 +1'],['camera','카메라','3턴마다 무작위 심볼 고정'],['shoe','황금 편자','특기 빙고 재완성 해당 스탯 +5'],['remove','수완가의 증표','레이스 종료 시 제거권 +1'],['med','의료 키트','턴 첫 성숙 부정적 심볼 회복 시 근성 +5'],['flag','응원단의 깃발','우마무스메 인접 범위 직선 2칸 추가'],['diary','육성 일지','성장 변환 필요 횟수 -1'],['goddess','세 여신상','5속성 등장 시 전체 생산 ×1.25'],['rainbow','무지개 결정','이후 레이스 보상 심볼 선택에 초희귀 보장'],['rival','라이벌의 편지','서로 다른 우마무스메 인접 시 자신의 생산 ×1.5'],['spa','온천 이용권','레이스 종료 시 부정적 심볼 전부 제거 (회복 보상 없음)'],['perfect','완벽주의 트레이너','특기 일치 배율 +1, 불일치 생산 ×0.5'],
 ['hammer','파쇄 망치','파괴자별 최대 파괴 대상 +1'],
 ['magnet','고철 수거 자석','매 턴 첫 파괴 시 고철 하나 생성'],
 ['supply','훈련 보급 상자','3턴마다 샌드백·철구·훈련 더미 중 하나 생성'],
 ['gloves','강철 장갑','파괴에 성공한 파괴자에게 대상 하나당 영구 +1'],
 ['scrapbook','파괴 기록표','파괴된 심볼의 기본 속성 스탯 +5'],
 ['crusher','압축 파쇄기','한 턴 2개 이상 파괴한 파괴자의 생산 ×2'],
 ['recycle','자동 재활용 장치','정비 도구가 고철을 소비하면 철구 2개 생성'],
 ['reinforce','강화 설계도','모든 파괴 대상의 일반 생산량 +2'],
 ['seedbox','성장 촉진제','식물 등장 시 성장 카운트 추가 +1'],
 ['canteen','특별 식권','매 턴 첫 음식 소비 시 모든 스탯 +2'],
 ['team','팀 유니폼','인접 우마무스메가 2명 이상인 우마무스메 생산 +2'],
 ['permit','시설 이용 허가증','특기 일치 시설 생산 ×2'],
 ['mirror','반복 훈련 교본','매 턴 처음 추가 생산하는 생존 심볼의 추가 발동 +1'],
 ['steady','유연한 훈련표','특기 불일치 심볼 생산 +1'],
 ['balance','균형 육성 노트','매 턴 누적 스탯이 가장 낮은 속성 +5'],
 ['study','성장 기록 수첩','매 턴 첫 영구 성장 효과 +1'],
 ['bingostar','빙고 스탬프','매 턴 일반 빙고 종류당 모든 스탯 +1 (복합 2종·3종 제외)'],
 ['starter','새로운 출발','각 레이스 구간 최초 2턴 전체 일반 생산 ×1.5'],
 ['stressplan','특훈 일정표','4턴마다 피로 생성'],
 ['recoverylog','회복 매뉴얼','회복 시 모든 스탯 보상 ×2'],
 ['restticket','예약 진료권','회복 가능 최소 노출 2회 → 1회'],
 ['rebound','재기의 부적','매 턴 첫 회복 시 모든 스탯 +3'],
 ['nightlamp','야간 조명','밤샘 습관 완화: 같은 열 ×0.8, 다른 열 ×0.95'],
 ['resolve','역경의 훈장','보드에 활성 상태 2개 이상이면 역경 계열 생산 ×1.5'],
 ['rehab','재활 프로그램','매 턴 첫 회복을 성공시킨 치료 심볼 영구 +1'],
 ['aftercare','회복 도시락','회복의 증표 지속 등장 횟수 2 → 3'],
 ['recipebook','요리책','일반 요리 영양가 +1'],
 ['bigplate','대형 식판','오구리 최대 섭취량 +1'],
 ['fridge','냉장고','보드 음식 5개 이상이면 음식 자체 생산 ×2'],
 ['fooddelivery','정기 식재료 배송','4턴마다 무작위 식재료 2개 생성'],
 ['masterchef','특급 조리사','고급 요리 영양가 +2'],
 ['basket','수확 바구니','식물의 식재료 생산 시 25% 확률로 같은 식재료 추가 생성'],
 ['dietplan','영양 관리표','서로 다른 음식 3종 이상 등장 시 모든 스탯 +3'],
 ['goldspoon','황금 숟가락','매 턴 첫 요리 섭취 소비자 영구 +1'],
 ['unlimitedmeal','무제한 식권','음식 자체 스탯 보상 50% 증가 (소수점 버림)'],
 ['dininghall','트레센 대식당','조리실·아케보노의 가공 범위에 직선 2칸 추가'],
 ['bluehoof','푸른 편자','기본 스피드 생산 +2'],['jointplan','합동 훈련표','인접 스피드 3개 이상인 스피드 생산 +2'],
 ['sprinttrack','단거리 트랙','가로 스피드 빙고 완성 시 스피드 +15 (턴당 1회)'],
 ['skillbook','스킬 교본','스피드 빙고 스킬 재완성 경험치 +1'],
 ['focuspass','집중 훈련권','매 턴 최초 스피드 추가 생산 대상 추가 발동 +1'],
 ['bingomap','빙고 지도','이번 턴 재완성한 강화 대상 중 가장 낮은 레벨 스킬 하나 경험치 +1'],
 ['goldblock','황금 스타팅 블록','스피드 특기 빙고 완성 시 해당 스피드 칸 생산 ×1.5'],
 ['legendcup','전설의 트로피','진화 스킬 하나당 모든 스피드 생산 +2'],
 ['researchgrant','연구 지원금','매 턴 최초 실제 연구 성공 시 연구 +2'],
 ['researchnetwork','연구 네트워크','연구 Lv.1 이상이면 연구 심볼의 인접 연구 심볼 하나당 자신의 생산 ×1.4'],
 ['trainingdata','훈련 데이터베이스','이번 턴 실제 연구 성공 시 특기 일치 연구 심볼 생산 ×2'],
 ['researchaward','학술상','연구 레벨 상승 턴 연구 심볼 생산 ×3']];
const RESEARCH_RELICS=['researchgrant','researchnetwork','trainingdata','researchaward'];
const SPEED_RELICS=['bluehoof','jointplan','sprinttrack','skillbook','focuspass','bingomap','goldblock','legendcup'];
const FOOD_RELICS=['recipebook','bigplate','fridge','fooddelivery','masterchef','basket','dietplan','goldspoon','unlimitedmeal','dininghall'];

const NEG_RELICS=['stressplan','recoverylog','restticket','rebound','nightlamp','resolve','rehab','aftercare','med','spa'];
const NEW_NEG_RELICS=NEG_RELICS.slice(0,8);
const hasAdversity=s=>s.deck.some(x=>has(x,'STRESS_SOURCE')||has(x,'NEGATIVE'))||s.deck.filter(x=>has(x,'ADVERSITY')).length>=2;
// A shared recovery resource links the two phases without another adjacency roll.
const momentumOf=s=>Math.min(8,Math.max(0,s.momentum||0));
const stressOf=x=>Math.min(4,Math.max(0,x.stress||0));
const recoveryThreshold=s=>R(s,'restticket')?1:2;
const BREAK_RELICS=['hammer','magnet','supply','gloves','scrapbook','crusher','recycle','reinforce','repair','craft'];
// v0.13: longer fixed campaign and a deterministic endless challenge curve.
const RACES=[
 ['메이크 데뷔',6,19,[.2,.2,.2,.2,.2]],
 ['호프풀 S',12,55,[.28,.22,.22,.14,.14]],
 ['사츠키상',18,105,[.3,.23,.22,.12,.13]],
 ['일본 더비',24,185,[.28,.29,.20,.12,.11]],
 ['킷카상',30,290,[.2,.39,.18,.13,.10]],
 ['텐노상(봄)',36,460,[.19,.41,.18,.13,.09]],
 ['재팬 컵',42,720,[.28,.29,.20,.12,.11]],
 ['아리마 기념',48,1200,[.26,.29,.20,.14,.11]],
 ['URA 예선',54,1700,[.34,.12,.27,.13,.14]],
 ['URA 준결승',60,2400,[.28,.28,.20,.12,.12]],
 ['URA 결승',66,3400,[.24,.24,.22,.15,.15]],
 ['URA 파이널스',72,4800,[.24,.24,.22,.15,.15]]];
const CAMPAIGN_TURNS=RACES.at(-1)[1], CAMPAIGN_STAGES=RACES.length;
const ENDLESS_COURSES=[['스프린트 챌린지',[.40,.05,.30,.15,.10]],['마일 챌린지',[.35,.10,.30,.10,.15]],['중거리 챌린지',[.30,.25,.20,.12,.13]],['장거리 챌린지',[.20,.40,.18,.12,.10]],['그랜드 챌린지',[.24,.24,.22,.15,.15]]];
// The original curve remains the floor before URA and for legacy runs without a result.
function uraClearScore(state){
 const result=state?.raceHistory?.find(r=>r?.stage===CAMPAIGN_STAGES && r.pass)
  ?? (state?.phase==='won' || state?.raceResult?.stage===CAMPAIGN_STAGES && state.raceResult.pass ? state.raceResult : null);
 return Number.isFinite(result?.score) && result.score>0 ? result.score : 0;
}
function raceAt(index,state){if(index<CAMPAIGN_STAGES)return RACES[index];let n=index-CAMPAIGN_STAGES+1,target=RACES.at(-1)[2];for(let k=1;k<=n;k++){target=Math.ceil(target*Math.min(1.48,1.34+.02*Math.floor((k-1)/5))/10)*10;}
 const ura=uraClearScore(state);
 if(ura)target=Math.max(target,Math.round(ura*0.5*1.2**n));
 let [name,weights]=ENDLESS_COURSES[(n-1)%ENDLESS_COURSES.length];return [`무한 ${n} · ${name}`,CAMPAIGN_TURNS+n*6,target,weights];}
function currentRace(s){let r=raceAt(s.phase==='won'?CAMPAIGN_STAGES-1:s.race,s);return ['won','lost'].includes(s.phase)&&Number.isFinite(s.raceResult?.target)?[r[0],r[1],s.raceResult.target,r[3]]:r;}
function rewardStage(s){let unowned=REL.filter(r=>!R(s,r[0])).map(r=>r[0]), eligible=hasAdversity(s)?unowned:unowned.filter(id=>!NEW_NEG_RELICS.includes(id));eligible=hasFood(s)?eligible:eligible.filter(id=>!FOOD_RELICS.includes(id));eligible=hasSpeed(s)?eligible:eligible.filter(id=>!SPEED_RELICS.includes(id));eligible=hasResearch(s)?eligible:eligible.filter(id=>!RESEARCH_RELICS.includes(id));let pool=shuffle(s,eligible.length?eligible:unowned);s.relChoices=pool.slice(0,3);if(s.deck.some(x=>has(x,'DESTROYER'))&&!s.relChoices.some(id=>BREAK_RELICS.includes(id))){let preferred=pool.find(id=>BREAK_RELICS.includes(id));if(preferred)s.relChoices[s.relChoices.length-1]=preferred;}if(hasAdversity(s)&&!s.relChoices.some(id=>NEG_RELICS.includes(id))){let preferred=pool.find(id=>NEG_RELICS.includes(id));if(preferred){let i=s.relChoices.findIndex(id=>!BREAK_RELICS.includes(id));if(i<0&&s.relChoices.length>1)i=0;if(i>=0)s.relChoices[i]=preferred;}}if(hasFood(s)&&!s.relChoices.some(id=>FOOD_RELICS.includes(id))){let preferred=pool.find(id=>FOOD_RELICS.includes(id)),i=s.relChoices.findIndex(id=>!BREAK_RELICS.includes(id)&&!NEG_RELICS.includes(id));if(preferred&&i>=0)s.relChoices[i]=preferred;}if(hasSpeed(s)&&!s.relChoices.some(id=>SPEED_RELICS.includes(id))){let p=pool.find(id=>SPEED_RELICS.includes(id)),i=s.relChoices.findIndex(id=>!BREAK_RELICS.includes(id)&&!NEG_RELICS.includes(id)&&!FOOD_RELICS.includes(id));if(p&&i>=0)s.relChoices[i]=p;}if(hasResearch(s)&&!s.relChoices.some(id=>RESEARCH_RELICS.includes(id))){let p=pool.find(id=>RESEARCH_RELICS.includes(id)),i=s.relChoices.findIndex(id=>![...BREAK_RELICS,...NEG_RELICS,...FOOD_RELICS,...SPEED_RELICS].includes(id));if(p&&i>=0)s.relChoices[i]=p;}if(s.relChoices.length)s.phase='relic';else{s.remove++;s.reroll++;s.phase='ready';record(s,'모든 유물 수집 완료 · 추가 제거권 및 재선택권 +1');}}
function continueEndless(s){if(s.phase!=='won'||s.race!==CAMPAIGN_STAGES)return false;if(!s.raceHistory.some(r=>r?.stage===CAMPAIGN_STAGES)&&uraClearScore(s)){
 s.raceHistory.push({...s.raceResult,stage:CAMPAIGN_STAGES,pass:true});
}
s.endless=true;s.campaignCleared=true;record(s,'무한 모드 시작 · 기존 덱, 스탯, 스킬, 유물 유지');rewardStage(s);return true;}

function newGame(seed=Date.now()>>>0){let s={version:3,research:0,researchGain:0,skillXP:{},momentum:0,farmBonus:0,farmCredit:0,endless:false,campaignCleared:false,raceHistory:[],seed:seed>>>0,turn:0,deck:[],next:1,stats:[0,0,0,0,0],gain:[0,0,0,0,0],skills:[],relics:[],board:[],phase:'ready',choices:[],relChoices:[],log:[],remove:2,reroll:1,race:0,raceResult:null,lastFail:0,locks:{},boost:{},bingo:[],history:[]};for(let id of BASIC)for(let j=0;j<2;j++)add(s,id);return s;}
function add(s,id){if(!D[id])throw Error(id);let x={id,uid:s.next++,bonus:0,count:0,charge:0,last:0,pos:-1,match:0,stress:0};s.deck.push(x);return x;}
function rand(s){s.seed=(Math.imul(1664525,s.seed)+1013904223)>>>0;return s.seed/4294967296;}function pick(s,a){return a.length?a[Math.floor(rand(s)*a.length)]:undefined;}function shuffle(s,a){a=[...a];for(let i=a.length-1;i>0;i--){let j=Math.floor(rand(s)*(i+1));[a[i],a[j]]=[a[j],a[i]];}return a;}function has(x,t){return D[x.id].tags.includes(t)}function H(s,id){return s.skills.includes(id)}function R(s,id){return s.relics.includes(id)}function base(x){return (D[x.id].baseProduction||1)+x.bonus}function edge(i){return i<5||i>=15||i%5===0||i%5===4}const corners=[0,4,15,19];function row(i){return Math.floor(i/5)}function near(i,j,far=false){let x=Math.abs(i%5-j%5),y=Math.abs(row(i)-row(j));return i!==j&&((x<=1&&y<=1)||(far&&((x===2&&y===0)||(x===0&&y===2))))}
function record(s,t){s.log.unshift(t);s.log=s.log.slice(0,100)}
function offer(s,guarantee=false){let out=[];for(let i=0;i<3+Number(R(s,'press'));i++){let v=rand(s),r=guarantee&&i===0?3:v<(R(s,'luck')?.48:.60)?0:v<(R(s,'luck')?.80:.88)?1:v<(R(s,'luck')?.95:.98)?2:3;let pool=DB.filter(x=>!x.generated&&x.r===r&&!out.includes(x.id));out.push(pick(s,pool).id);}
 // A committed adversity deck gets a compatible choice, not a guaranteed rare card.
 if(hasAdversity(s)){
  let sources=s.deck.filter(x=>has(x,'STRESS_SOURCE')).length, heals=s.deck.filter(x=>has(x,'RECOVERY')).length,
      payoffs=s.deck.filter(x=>has(x,'ADVERSITY')).length, negatives=s.deck.filter(x=>has(x,'NEGATIVE')).length;
  let role=heals===0||negatives>heals*3?'RECOVERY':sources===0?'STRESS_SOURCE':payoffs===0?'ADVERSITY':null;
  if(role&&!out.some(id=>D[id].tags.includes(role))){
    let eligible=DB.filter(d=>!d.generated&&d.r<=1&&d.tags.includes(role)&&!out.includes(d.id));
    if(eligible.length)out[out.length-1]=pick(s,eligible).id;
  }
 }
 // Preserve the adversity support slot and guaranteed SR; assist a committed food engine at most once per draft.
 if(hasFood(s)){
  const count=tag=>s.deck.filter(x=>has(x,tag)).length;
  let role=!count('FOOD_SOURCE')?'FOOD_SOURCE':!count('CONSUMER')&&s.turn>=4?'CONSUMER':null;
  if(role&&!out.some(id=>D[id].tags.includes(role))){
   let p=DB.filter(d=>!d.generated&&d.tags.includes(role)&&!out.includes(d.id));
   let i=out.findIndex((id,j)=>!(guarantee&&j===0)&&!['RECOVERY','ADVERSITY','STRESS_SOURCE'].some(tag=>D[id].tags.includes(tag)));
   if(p.length&&i>=0)out[i]=pick(s,p).id;
  }
 }
 if(hasSpeed(s)&&s.turn%2===0&&!out.some(id=>D[id].tags.includes('SPEED_TEAM'))){
  let p=DB.filter(d=>d.r<=1&&!d.generated&&d.tags.includes('SPEED_TEAM')&&!out.includes(d.id));
  let i=out.findIndex((id,j)=>!(guarantee&&j===0)&&!['FOOD_SOURCE','CONSUMER','RECOVERY','ADVERSITY','STRESS_SOURCE'].some(tag=>D[id].tags.includes(tag)));
  if(p.length&&i>=0)out[i]=pick(s,p).id;
 }
 if(hasResearch(s)){
  let role=s.deck.some(x=>has(x,'RESEARCH_ACTION'))?'RESEARCH':'RESEARCH_ACTION';
  if(!out.some(id=>D[id].tags.includes(role))){let p=DB.filter(d=>d.r<=1&&!d.generated&&d.tags.includes(role)&&!out.includes(d.id)),i=out.findIndex((id,j)=>!(guarantee&&j===0)&&!['FOOD_SOURCE','CONSUMER','RECOVERY','ADVERSITY','STRESS_SOURCE','SPEED_TEAM'].some(tag=>D[id].tags.includes(tag)));if(p.length&&i>=0)out[i]=pick(s,p).id;}
 }return out;}
function raceScore(s){let race=currentRace(s);return Math.round(s.stats.reduce((v,x,i)=>v+x*race[3][i],0));}
function spin(s,trace=null){if(s.phase!=='ready')return;let source=null;const emit=(type,data={})=>{if(trace)trace.push({type,...data})};const loc=q=>q?b.indexOf(q):-1;let t=++s.turn;let notes=[],gain=[0,0,0,0,0],removed=new Map(),spawns=[],changes=[],b=Array(20).fill(null),pool=shuffle(s,s.deck);let oldLocks=s.locks,oldBoost=s.boost;s.locks={};s.boost={};let addGain=(a,v,production=false)=>{gain[a]+=v;if(v||production)emit(production?'production':'gain',{cell:loc(source),a,value:v,name:source?D[source.x.id].name:null,extra:production?source.extra:0})},allGain=v=>{gain=gain.map(x=>x+v);if(v)emit('allGain',{cell:loc(source),value:v,name:source?D[source.x.id].name:null})},say=x=>notes.push(x),spawn=id=>{if(D[id].tags.includes('NEGATIVE')&&s.deck.filter(x=>has(x,'NEGATIVE')&&!removed.has(x.uid)).length+spawns.filter(id=>D[id].tags.includes('NEGATIVE')).length>=6)return;if(D[id].tags.includes('INGREDIENT')&&s.deck.filter(x=>has(x,'FOOD')&&!removed.has(x.uid)).length+spawns.filter(id=>D[id].tags.includes('FOOD')).length>=8)return;if(spawns.length<40){spawns.push(id);say('생성: '+D[id].name);emit('spawn',{cell:loc(source),id});return true;}return false;};
for(let [uid,pos] of Object.entries(oldLocks)){let x=pool.find(q=>q.uid===+uid);if(x&&!b[pos]){b[pos]={x};pool=pool.filter(q=>q!==x)}}
for(let x of pool.slice(0,20-b.filter(Boolean).length)){let free=b.map((v,i)=>v?null:i).filter(v=>v!==null),w=free.map(i=>i%5===D[x.id].a?(has(x,'BASIC')?2:1.5)*(oldBoost[x.uid]||1)*(H(s,'wis')?1.2:1)+(has(x,'BASIC')&&R(s,'book')?1:0):1);let n=rand(s)*w.reduce((a,v)=>a+v,0),j=0;while(j<w.length-1&&(n-=w[j])>=0)j++;b[free[j]]={x};}
function get(i){return b[i]}function entries(){return b.filter(Boolean)}function ix(q){return b.indexOf(q)}function attr(q){return q.a??D[q.x.id].a}function adj(q,fn=()=>true){let i=ix(q);return b.filter((v,j)=>v&&near(i,j,R(s,'flag')&&has(q.x,'UMA'))&&fn(v))}function line(q,fn=()=>true){return b.filter((v,j)=>v&&v!==q&&row(j)===row(ix(q))&&fn(v))}function col(q,fn=()=>true){return b.filter((v,j)=>v&&v!==q&&j%5===ix(q)%5&&fn(v))}function match(q){return attr(q)===ix(q)%5}function basic(q,a){return has(q.x,'BASIC')&&(a===undefined||attr(q)===a)}function same(q,a){return attr(q)===a}function tag(q,t){return has(q.x,t)}function swap(i,j){[b[i],b[j]]=[b[j],b[i]]}function choose(arr,n=1){return shuffle(s,arr).slice(0,n)}
// Each placement actor acts once. Rewards require strictly better specialty alignment.
const plannedMatches=entries().filter(q=>oldBoost[q.x.uid]>1&&oldLocks[q.x.uid]===undefined&&match(q));
let researchStart=researchOf(s),researchStartLevel=researchLevel(s),rp=0; s.research=researchStart;
function earnResearch(n,q,reason){if(n<=0)return;let v=n+(!rp&&R(s,'researchgrant')?2:0);rp+=v;s.research+=v;say('연구 +'+v+' · '+reason);emit('research',{cell:loc(q),value:v,reason});}
function align(q,nonbasic=false,max=1){let hits=0;for(let k=0;k<max;k++){let options=[];for(let v of adj(q,v=>!match(v)&&(!nonbasic||!basic(v))&&!tag(v,'NEGATIVE'))){for(let j=attr(v);j<20;j+=5){let w=b[j];if(!w||!match(w))options.push([v,j,Number(!!w&&attr(w)===ix(v)%5)]);}}if(!options.length)break;let best=Math.max(...options.map(v=>v[2])),[v,j]=pick(s,options.filter(v=>v[2]===best));swap(ix(v),j);hits++;earnResearch(3,q,'특기 배치 개선');}return hits;}
for(let q of entries()){if(ix(q)<0)continue;switch(q.x.id){
 case 'WIS08':q.aligned=align(q,false,2);break;
 case 'WIS13':q.aligned=align(q,true,1);break;
 case 'WIS12':{let c=pick(s,col(q,v=>basic(v)&&!match(v)));if(c){c.a=ix(q)%5;earnResearch(2,q,'집중 훈련');}break;}
 case 'WIS17':{let cols=[0,1,2,3,4].filter(c=>c!==ix(q)%5),best=null;
  for(let c of cols){let positions=[c,c+5,c+10,c+15],current=positions.map(p=>b[p]),existing=new Set(b.filter((v,j)=>v&&!positions.includes(j)).map(v=>v.x.uid)),free=s.deck.filter(x=>!existing.has(x.uid)),old=current.filter(v=>v&&attr(v)===c).length,n=current.filter(Boolean).length;if(!n)continue;
   for(let k=0;k<3;k++){let candidate=shuffle(s,free).slice(0,n),gain=candidate.filter(x=>D[x.id].a===c).length-old;if(gain>0&&(!best||gain>best.gain))best={positions,candidate,gain};}}
  if(best){best.positions.forEach((p,j)=>b[p]=best.candidate[j]?{x:best.candidate[j]}:null);q.rerollGain=best.gain;earnResearch(2,q,'열 재추첨 '+best.gain+'칸 개선');say('골드 쉽: 특기 일치 '+best.gain+'칸 증가');}break;}
}}
// Planning only rewards a previously boosted symbol that actually lands in its specialty.
for(let q of plannedMatches)earnResearch(1,q,'훈련 계획 성공');
for(let q of entries()){q.prev=q.x.last;q.prevPos=q.x.pos;q.x.count++;q.x.charge++;if(R(s,'seedbox')&&has(q.x,'PLANT'))q.x.charge++;if(q.x.count===1&&H(s,'sta')&&['STA03','STA08','STA09'].includes(q.x.id))q.x.charge++;q.x.last=t;q.x.pos=ix(q);if(match(q))q.x.match++;q.plus=0;q.mul=1;q.extra=0;}
// Wilds choose the local column attribute; use a single consistent substitute.
let ba=q=>q? (q.x.id==='WIS10'?ix(q)%5:attr(q)):-1;let patterns={};function pat(id,inds){(patterns[id]??=[]).push(inds)}function equal(inds){return inds.every(i=>b[i])&&inds.every(i=>ba(b[i])===ba(b[inds[0]]));}for(let c=0;c<5;c++){let a=[c,c+5,c+10,c+15];if(a.every(i=>ba(b[i])===c))pat(SK[c][0],a);if(equal(a)&&a.every(i=>basic(b[i])))pat('basic',a)}for(let r=0;r<4;r++){let a=Array.from({length:5},(_,j)=>r*5+j);if(a.every(i=>ba(b[i])===0))pat('row',a);if(equal(a)&&a.every(i=>basic(b[i])))pat('basic',a);if(a.every(i=>b[i]&&tag(b[i],'FOOD')))pat('food',a);if(a.every(i=>b[i]&&tag(b[i],'UMA')))pat('uma',a);if(a.every(i=>b[i])&&new Set(a.map(i=>ba(b[i]))).size===5)pat('rain',a)}for(let i=0;i<20;i++){if(i%5<4&&row(i)<3){let a=[i,i+1,i+5,i+6];if(equal(a))pat('square',a)}if(i%5>0&&i%5<4&&row(i)>0&&row(i)<3){let a=[i,i-1,i+1,i-5,i+5];if(equal(a))pat('cross',a)}}if(equal(corners))pat('corner',corners);if(b.every((q,i)=>ba(q)===i%5))pat('all',Array.from({length:20},(_,i)=>i));let count=Object.keys(patterns).length;if(count>=2)pat('two',[]);if(count>=3)pat('three',[]);s.bingo=Object.keys(patterns);let newSkills=s.bingo.filter(id=>!H(s,id));for(let id of newSkills)say('스킬 획득: '+SK.find(k=>k[0]===id)[1]);
// Only real speed symbols qualify for upgraded common effects; wild substitutes still retain ordinary bingo.
const realSpeed=q=>q&&D[q.x.id].a===0&&attr(q)===0;
const speedPatterns=Object.fromEntries(SPEED_SKILLS.filter(id=>!['two','three'].includes(id)).map(id=>[id,(patterns[id]||[]).filter(p=>p.length&&p.every(i=>realSpeed(b[i])))]).filter(([id,p])=>p.length));
const speedTypes=Object.keys(speedPatterns).length;
if(speedTypes>=2)speedPatterns.two=[[]];if(speedTypes>=3)speedPatterns.three=[[]];
const speedCells=new Set(Object.values(speedPatterns).flat(2));
const lv=Object.fromEntries(SPEED_SKILLS.map(id=>[id,skillLevel(s,id)]));
const tier=id=>Math.max(0,(lv[id]||1)-1);
const speedHit=(q,id)=>!!speedPatterns[id]?.some(p=>p.includes(ix(q)));
const eligibleXP=Object.keys(speedPatterns).filter(id=>H(s,id)&&lv[id]<5);
const mapPick=eligibleXP.slice().sort((a,b)=>lv[a]-lv[b]||skillXP(s,a)-skillXP(s,b)||SPEED_SKILLS.indexOf(a)-SPEED_SKILLS.indexOf(b))[0];
const upgrades=[],xpUpdates=[];
for(const id of eligibleXP){
 let cells=['two','three'].includes(id)?[...speedCells]:speedPatterns[id].flat();
 let nearbyTaiki=entries().some(q=>q.x.id==='SPD16'&&cells.some(i=>i===ix(q)||near(ix(q),i)));
 let gran=entries().some(q=>q.x.id==='SPD29'&&cells.includes(ix(q)));
 let xp=skillXP(s,id),gainXP=(1+Number(nearbyTaiki)+Number(R(s,'skillbook'))+Number(R(s,'bingomap')&&mapPick===id))*(gran?2:1);
 if(!s.skillXP||typeof s.skillXP!=='object'||Array.isArray(s.skillXP))s.skillXP={};
 s.skillXP[id]=Math.min(28,xp+gainXP);let next=skillLevel(s,id);
 xpUpdates.push({id,xp:s.skillXP[id],gained:s.skillXP[id]-xp,level:next});
 if(next>lv[id]){upgrades.push({id,from:lv[id],level:next,name:skillName(s,id)});say('스킬 강화: '+skillName(s,id)+' Lv.'+next);}
}
const bingoCells=new Set(Object.values(patterns).flat(2));if(s.bingo.length)emit('bingo',{cells:[...bingoCells],patterns:[...s.bingo],groups:patterns,skills:newSkills,upgrades,xpUpdates});
let actors=entries();let suppressed=new Set();for(let q of actors.filter(q=>q.x.id==='WIS20'))for(let v of adj(q,v=>tag(v,'NEGATIVE')))suppressed.add(v.x.uid);
// Exposures advance only when an unsuppressed status has a relevant target.
for(let q of actors.filter(q=>tag(q,'NEGATIVE')&&!suppressed.has(q.x.uid))){
 let id=q.x.id, targets=id==='GUT03'||id==='GUT02'?adj(q):actors.filter(v=>v!==q);
 if(targets.length)q.x.stress=Math.min(4,stressOf(q.x)+1);
}
let studyUsed=false;let grow=(q,n)=>{if(adj(q,v=>v.x.id==='GUT03'&&!suppressed.has(v.x.uid)&&!removed.has(v.x.uid)).length)return;if(R(s,'study')&&!studyUsed&&n>0){n++;studyUsed=true;}q.x.bonus+=n;say(D[q.x.id].name+' 영구 +'+n);emit('growth',{cell:loc(q),value:n})};
let active=q=>!removed.has(q.x.uid), available=(q,fn)=>adj(q,v=>active(v)&&fn(v));let medUsed=false,foodUsed=false,destroyUsed=false,recoveryUsed=false,spoonUsed=false;const destroyedBy=new Map(),recovered=new Map(),eaten=new Map(),healedBy=new Map(),mealsBy=new Map(),eatenKinds=new Set(),healedKinds=new Map(),cookedOrdinary=new Set(),copiedFood=new Set(),recycled=new Set(),charged=new Set();
const mature=q=>tag(q,'NEGATIVE')&&stressOf(q.x)>=recoveryThreshold(s);
const activeStatus=q=>tag(q,'NEGATIVE')&&!suppressed.has(q.x.uid);
const recoverable=q=>available(q,mature);
const globalMature=()=>actors.filter(v=>active(v)&&mature(v)).sort((a,b)=>stressOf(b.x)-stressOf(a.x)||a.x.uid-b.x.uid);
const activeStatuses=actors.filter(activeStatus), exposureTotal=activeStatuses.reduce((n,v)=>n+stressOf(v.x),0);
const sources=actors.filter(v=>tag(v,'STRESS_SOURCE'));
let momentumSpent=sources.length?Math.min(4,momentumOf(s)):0;
s.momentum=momentumOf(s)-momentumSpent;
let recoveredExposure=0;
const tokenCount=actors.filter(v=>v.x.id==='GUT22').length;
function rem(q,why,consumer){if(!q||!active(q)||(why==='destroy'&&!tag(q,'BREAKABLE'))||(why==='cleanse'&&!mature(q)))return false;removed.set(q.x.uid,why);emit('remove',{cell:loc(q),source:loc(source),why,stress:why==='cleanse'?stressOf(q.x):0});say(D[q.x.id].name+' '+({consume:'소비',cook:'조리',destroy:'파괴',cleanse:'제거',expire:'소멸'}[why]||why));let id=q.x.id;if(why==='consume'&&tag(q,'FOOD')&&consumer){
 eaten.set(q.x.uid,nutritionOf(s,id));let meals=mealsBy.get(consumer.x.uid)||[];meals.push(id);mealsBy.set(consumer.x.uid,meals);eatenKinds.add(id);
 if(R(s,'canteen')&&!foodUsed){allGain(2);foodUsed=true;}
 let m=(R(s,'lunch')?2:1)*(R(s,'unlimitedmeal')?1.5:1)*(adj(q,v=>v.x.id==='POW24').length?2:1);
 const stat=(a,n)=>addGain(a,Math.floor(n*m)),all=n=>allGain(Math.floor(n*m));
 if(id==='SPD02')stat(0,3);if(id==='STA02')stat(1,3);if(id==='POW23')stat(2,3);if(id==='GUT24')stat(3,3);
 if(id==='SPD09')stat(0,10);if(id==='POW06')stat(2,10);if(id==='POW10')all(3);if(id==='STA23'){stat(1,8);stat(3,6);}
 if(id==='POW18')all(8);if(id==='WIS24'){all(5);grow(consumer,1);}
 if(H(s,'food'))addGain(attr(q),2);
 if(R(s,'goldspoon')&&!spoonUsed&&!tag(q,'INGREDIENT')){grow(consumer,1);spoonUsed=true;}
}if(why==='destroy'){if(source){destroyedBy.set(source.x.uid,(destroyedBy.get(source.x.uid)||0)+1);if(R(s,'gloves')&&tag(source,'DESTROYER'))grow(source,1);}if(R(s,'scrapbook'))addGain(attr(q),5);if(R(s,'magnet')&&!destroyUsed)spawn('POW05');destroyUsed=true;let m=R(s,'craft')&&tag(q,'FACILITY')?2:1;if(id==='SPD21')addGain(0,8);if(id==='POW21'){addGain(2,10*m);spawn('POW05')}if(id==='POW03'){addGain(2,6*m);spawn('POW05')}if(id==='POW02')addGain(2,12*m);if(id==='POW04'){addGain(2,8*m);spawn('POW05')}if(id==='POW05')addGain(2,3);if(id==='POW07'){spawn(pick(s,BASIC));spawn(pick(s,BASIC))}if(id==='POW11')addGain(2,15*m);if(H(s,'pow'))addGain(2,2);if(R(s,'repair')&&tag(q,'FACILITY')&&rand(s)<.25)spawn(id);}if(why==='cleanse'&&tag(q,'NEGATIVE')){
 let age=stressOf(q.x);recovered.set(q.x.uid,age);if(source)healedBy.set(source.x.uid,(healedBy.get(source.x.uid)||0)+1);healedKinds.set(id,(healedKinds.get(id)||0)+1);
 // Each recovery pays all five stats and charges the next training wave.
 allGain(3*age*(R(s,'recoverylog')?2:1));
 s.momentum=Math.min(8,s.momentum+age);recoveredExposure+=age;
 say('극복: 재기 +'+age);
 if(!recoveryUsed){spawn('GUT22');if(R(s,'rebound'))allGain(3);if(R(s,'rehab')&&source&&source!==q)grow(source,1);recoveryUsed=true;}
 if(R(s,'med')&&!medUsed){addGain(3,5);medUsed=true}
}return true;}
function transform(q,id){if(!active(q)||changes.some(c=>c.q===q))return false;changes.push({q,id});emit('transform',{cell:loc(q),id,source:loc(source)});say(D[q.x.id].name+' → '+D[id].name);return true;}
function buff(arr,v){arr.forEach(q=>q.plus+=v);if(arr.length)emit('buff',{cell:loc(source),targets:arr.map(loc),label:(v>=0?'+':'')+v})}function mult(arr,v){arr.forEach(q=>q.mul*=v);if(arr.length)emit('buff',{cell:loc(source),targets:arr.map(loc),label:'×'+v})}function repeat(arr){arr.forEach(q=>q.extra++);if(arr.length)emit('buff',{cell:loc(source),targets:arr.map(loc),label:'재발동'})}let a=0;
// Snapshot buffs, growth and generation. Consumption resolves in separate phase.
for(let q of actors){source=q;let before=[q.plus,q.mul,q.extra];let id=q.x.id,a=attr(q),n=adj(q),m=match(q),k=q.x.count,st=q.x.charge;let others=n.filter(v=>same(v,a));switch(id){
case 'SPD03':buff(n.filter(v=>basic(v,0)),2);break;case 'SPD04':q.plus+=col(q,v=>same(v,0)).length;break;case 'SPD05':if(row(ix(q))===0)q.mul*=3;break;case 'SPD06':repeat(choose(n.filter(v=>same(v,0))));break;case 'SPD07':q.plus+=2*others.length;break;case 'SPD08':buff(others,2);break;case 'SPD10':buff(line(q,v=>same(v,0)),2);break;case 'SPD11':if(others.length>=3)q.mul*=2.5;break;case 'SPD12':if(!others.length)q.mul*=4;else if(others.length>=4)q.mul*=3;break;case 'SPD13':repeat(choose(others,2));break;case 'SPD14':n.filter(v=>tag(v,'PLANT')).forEach(v=>v.x.charge++);mult(n.filter(v=>tag(v,'PLANT')),2);break;case 'SPD16':if([...speedCells].some(j=>near(ix(q),j)||j===ix(q)))q.mul*=4;break;case 'SPD17':mult(line(q,v=>same(v,0)),speedHit(q,'row')?3:2);break;case 'SPD18':q.plus+=3*n.filter(v=>speedCells.has(ix(v))).length;break;case 'SPD19':mult(others.filter(v=>basic(v)),3);mult(others.filter(v=>!basic(v)),2);if(speedCells.has(ix(q)))buff(others,3);break;case 'SPD20':repeat(choose(others,speedCells.has(ix(q))?5:3));break;case 'SPD22':q.mul*=2;if(k%2===0)spawn('GUT03');break;case 'SPD25':q.plus+=others.length;buff(others,1);break;case 'SPD26':if(others.length>=4)for(let v of [q,...others])if(!v.helio){v.helio=true;mult([v],1.5);}break;case 'SPD27':q.plus+=3*others.length;if(speedTypes)buff(others,4);break;case 'SPD28':q.plus+=3*Object.values(lv).reduce((a,b)=>a+b,0);break;case 'SPD29':q.plus+=5*speedTypes;break;
case 'STA04':buff(n.filter(v=>basic(v,1)),1);break;case 'STA06':if(k%3===0)addGain(1,6);break;case 'STA07':if(m&&q.x.match%2===0)grow(q,1);break;case 'STA11':break;case 'STA13':if(m)grow(q,1);break;case 'STA14':if(k>1&&q.prev<t-1)q.mul*=4;break;case 'STA16':q.plus+=3*n.filter(v=>base(v.x)<=1).length;break;case 'STA18':mult(actors.filter(v=>v!==q&&same(v,1)&&edge(ix(v))),2);break;case 'STA19':break;case 'STA21':if(k%2===0)for(let j=0;j<1+n.filter(v=>tag(v,'DESTROYER')).length;j++)spawn(pick(s,['POW02','POW04','POW21']));break;
case 'POW03':buff(n.filter(v=>basic(v,2)),2);break;case 'POW11':buff(others,2);break;case 'POW14':q.plus+=2*new Set(n.filter(v=>tag(v,'FACILITY')).map(v=>v.x.id)).size;break;case 'POW22':q.mul*=3;if(k%2===0)spawn('GUT04');break;
case 'GUT02':if(!suppressed.has(q.x.uid)){buff(n,-1);mult(n,.5);}break;case 'GUT03':if(!suppressed.has(q.x.uid))mult(n,.5);break;case 'GUT04':if(!suppressed.has(q.x.uid)){mult(col(q),.2);mult(actors.filter(v=>ix(v)%5!==ix(q)%5),.65);s.lastFail=t;}break;case 'GUT05':buff(n.filter(v=>basic(v,3)),1);break;case 'GUT06':q.plus+=Math.min(24,4*exposureTotal);break;case 'GUT08':q.mul*=2.5;if(k%2===0)spawn('GUT02');break;case 'GUT09':mult(others,2);break;case 'GUT12':if(col(q,v=>same(v,3)).length===2)q.mul*=3;break;case 'GUT13':if(s.lastFail>q.prev&&s.lastFail<t)q.mul*=5;break;case 'GUT15':q.mul*=corners.includes(ix(q))?3:edge(ix(q))?2:1;break;case 'GUT16':q.plus+=3*n.filter(v=>base(v.x)>base(q.x)).length;break;case 'GUT18':break;case 'GUT25':q.plus+=3*n.filter(v=>tag(v,'FOOD')).length;break;case 'GUT19':if(others.length>=3)repeat(choose(others,3));break;case 'GUT22':q.plus+=5;break;case 'GUT23':if(activeStatuses.length>=2){grow(q,1);q.mul*=activeStatuses.length>=4?4:2.5;}if(k%3===0)spawn('WIS22');break;
case 'WIS02':buff(n.filter(v=>basic(v,4)||tag(v,'RESEARCH')),2);break;case 'WIS03':{let v=pick(s,n.filter(v=>!tag(v,'NEGATIVE')&&!s.boost[v.x.uid]));if(v)s.boost[v.x.uid]=3;break}case 'WIS05':q.plus+=2*new Set(n.map(attr)).size;break;case 'WIS06':if(n.filter(v=>basic(v)).length>=3)addGain(4,4);break;case 'WIS09':{let v=pick(s,n.filter(v=>match(v)&&!tag(v,'NEGATIVE')&&s.locks[v.x.uid]===undefined));if(v){s.locks[v.x.uid]=ix(v);earnResearch(1,q,'특기 위치 고정');mult([v],2);}break}case 'WIS10':q.mul*=Math.pow(1.5,Object.keys(patterns).filter(id=>!['two','three'].includes(id)).length);break;case 'WIS11':mult(choose(n),3);break;case 'WIS13':if(q.aligned)q.mul*=2;break;case 'WIS14':if(q.prev===t-1&&q.prevPos===ix(q))mult([...new Set([...col(q),...n.filter(match)])],2);break;case 'WIS16':break;case 'WIS17':if(q.rerollGain)q.mul*=Math.pow(2,q.rerollGain);break;case 'WIS18':if(n.length&&n.every(v=>base(q.x)>base(v.x)))q.mul*=3;break;case 'WIS19':{let kinds=new Set(n.map(attr)).size;allGain(2*kinds);q.mul*=Math.pow(2,kinds);if(kinds===5)mult([q,...n.filter(v=>tag(v,'RESEARCH'))],3);break}case 'WIS20':buff(n.filter(match),2);break;case 'WIS22':if(!suppressed.has(q.x.uid)){mult(col(q),R(s,'nightlamp')?.8:.4);mult(actors.filter(v=>ix(v)%5!==ix(q)%5),R(s,'nightlamp')?.95:.75);}break;}if(q.plus!==before[0]||q.mul!==before[1]||q.extra!==before[2]){let label=[q.plus!==before[0]?(q.plus-before[0]>=0?'+':'')+(q.plus-before[0]):'',q.mul!==before[1]?'×'+(q.mul/before[1]):'',q.extra!==before[2]?'재발동':''].filter(Boolean).join(' ');emit('buff',{cell:loc(q),targets:[loc(q)],label})}}
// Food phase: copy existing ingredients, then cook, then eat. New food is never available in the current spin.
const foodSnapshot=actors.filter(v=>tag(v,'FOOD')), foodKinds=new Set(foodSnapshot.map(v=>v.x.id)), cookedPremium=new Set();
for(let q of actors.filter(v=>v.x.id==='STA19')){source=q;let v=pick(s,available(q,v=>tag(v,'INGREDIENT')));if(v){let before=spawns.length;spawn(v.x.id);if(spawns.length>before)copiedFood.add(q.x.uid);}}
const recipes=(a,b,premium)=>{let ids=[a,b].sort().join('|');
 if(premium)return ids===['SPD09','STA23'].sort().join('|')?'WIS24':'POW18';
 if(a==='SPD02'&&b==='SPD02')return 'SPD09';if(a==='POW23'&&b==='POW23')return 'POW06';
 if(ids===['SPD02','GUT24'].sort().join('|'))return 'POW10';if(ids===['STA02','GUT24'].sort().join('|'))return 'STA23';
 return [a,b].includes('STA02')?'STA23':[a,b].includes('POW23')?'POW06':[a,b].includes('GUT24')?'POW10':'SPD09';
};
const exactRecipe=(a,b,premium)=>premium?([a,b].includes('SPD09')&&[a,b].includes('STA23')||[a,b].includes('POW06')&&[a,b].includes('POW10')):(a===b&&['SPD02','POW23'].includes(a)||[a,b].includes('GUT24')&&([a,b].includes('SPD02')||[a,b].includes('STA02')));
const cookTargets=(q,tier)=>actors.filter(v=>v!==q&&active(v)&&tag(v,tier)&&(adj(q).includes(v)||R(s,'dininghall')&&near(ix(q),ix(v),true)));
for(let q of actors.filter(v=>['POW13','POW09','SPD24'].includes(v.x.id)).sort((a,b)=>['POW13','POW09','SPD24'].indexOf(a.x.id)-['POW13','POW09','SPD24'].indexOf(b.x.id))){
 source=q;let id=q.x.id;if(id==='SPD24'){let v=available(q,v=>v.x.id==='SPD02')[0];if(rem(v,'cook')){q.x.cookCharge=(q.x.cookCharge||0)+1;if(q.x.cookCharge>=2){q.x.cookCharge-=2;spawn('SPD09');}}continue;}
 let premium=id==='POW13',f=cookTargets(q,premium?'MEAL':'INGREDIENT'),stored=q.x.storedFood;
 let pair=null,output=null;
 if(stored&&f.length){let v=f.find(v=>exactRecipe(stored,v.x.id,premium))||f[0];pair=[v];output=recipes(stored,v.x.id,premium);delete q.x.storedFood;}
 else if(f.length>=2){for(let i=0;i<f.length&&!pair;i++)for(let j=i+1;j<f.length;j++)if(exactRecipe(f[i].x.id,f[j].x.id,premium)){pair=[f[i],f[j]];break;}pair??=f.slice(0,2);output=recipes(pair[0].x.id,pair[1].x.id,premium);}
 else if(R(s,'cook')&&!stored&&f.length===1){if(rem(f[0],'cook')){q.x.storedFood=f[0].x.id;say(D[id].name+' 재료 보관: '+D[f[0].x.id].name);}}
 if(pair&&pair.every(v=>rem(v,'cook'))){spawn(output);if(premium){cookedPremium.add(q.x.uid);allGain(8);addGain(2,8);}else{cookedOrdinary.add(q.x.uid);allGain(5);}}
}
// Treatment happens after exposure and penalties; no retroactive cancellation.
for(let q of actors.filter(q=>q.x.id==='GUT10'))for(let v of choose(recoverable(q).filter(v=>v.x.id==='GUT04'),1)){source=q;if(rem(v,'cleanse'))grow(q,1)}
// Recyclers claim adjacent scrap before destroyers; no competing double consumption.
for(let q of actors.filter(q=>q.x.id==='POW08'&&active(q))){source=q;if(rem(pick(s,available(q,v=>v.x.id==='POW05')),'consume',q)){recycled.add(q.x.uid);spawn('POW04');if(R(s,'recycle'))spawn('POW04');}}
for(let q of actors){source=q;if(!active(q))continue;let id=q.x.id;let foods=()=>available(q,v=>tag(v,'FOOD'));let consume=(v)=>rem(v,'consume',q);let credit=(n,threshold,reward)=>{let total=(q.x.nutritionCredit||0)+n;let levels=Math.floor(total/threshold);q.x.nutritionCredit=total%threshold;if(levels)reward(levels);};switch(id){case 'SPD15':{let n=0,hits=0;choose(foods(),3+Number(R(s,'bigplate'))).forEach(v=>{if(consume(v)){n+=nutritionOf(s,v.x.id);hits++;}});if(n)credit(n,1,k=>grow(q,k+Number(hits>=3)));break;}case 'STA05':{let v=pick(s,recoverable(q));if(rem(v,'cleanse'))rem(q,'expire');break}case 'STA15':{let v=globalMature()[0];if(rem(v,'cleanse'))grow(q,1);v=recoverable(q).sort((a,b)=>stressOf(b.x)-stressOf(a.x))[0];if(rem(v,'cleanse'))grow(q,1);break}case 'STA22':rem(globalMature()[0],'cleanse');break;case 'POW08':break;case 'POW09':case 'SPD24':break;case 'POW13':{if(cookedPremium.has(q.x.uid))break;let hits=0;choose(foods(),2).forEach(v=>{if(consume(v))hits++;});if(hits){let total=farmCreditOf(s)+hits,levels=Math.floor(total/3);s.farmCredit=total%3;if(levels){s.farmBonus=farmBonusOf(s)+3*levels;say('농장 육성: 1차 생산 영구 +'+(3*levels));emit('buff',{cell:loc(q),targets:actors.filter(v=>active(v)&&tag(v,'PRIMARY_FOOD')).map(loc),label:'농장 영구 +'+(3*levels)});}}break;}case 'POW15':choose(available(q,v=>tag(v,'BREAKABLE')),2+Number(R(s,'hammer'))).forEach(v=>{if(rem(v,'destroy'))grow(q,base(v.x))});break;case 'POW16':{let hits=0;choose(available(q,v=>tag(v,'BREAKABLE')),1+Number(R(s,'hammer'))).forEach(v=>{if(rem(v,'destroy'))hits++});break}case 'POW17':{let v=foods().sort((a,b)=>nutritionOf(s,b.x.id)-nutritionOf(s,a.x.id))[0];if(consume(v))mult([q],tag(v,'PREMIUM')?8:tag(v,'MEAL')?4:2);break}case 'STA26':{let v=pick(s,foods().filter(v=>!tag(v,'INGREDIENT')));if(consume(v))credit(nutritionOf(s,v.x.id),8,k=>{addGain(1,40*k);grow(q,k);charged.add(q.x.uid)});break}case 'POW19':choose(available(q,v=>tag(v,'BREAKABLE')),3+Number(R(s,'hammer'))).forEach(v=>{if(rem(v,'destroy'))grow(q,2)});break;case 'POW20':case 'WIS15':{if(id==='POW20'&&!match(q))break;let v=pick(s,available(q,v=>basic(v)&&(id==='POW20'||!changes.some(c=>c.q===v))));if(v){let p=DB.filter(d=>d.a===D[v.x.id].a&&!d.generated&&(id==='POW20'?d.r>=2:d.r===1));if(transform(v,pick(s,p).id)&&id==='WIS15'){earnResearch(5,q,'영구 심볼 개량');grow(q,2);}}break}case 'GUT14':if(q.x.count%3===0){let v=pick(s,recoverable(q).filter(v=>v.x.id!=='GUT02'));if(v)transform(v,'GUT02')}break;case 'GUT17':{let f=actors.filter(v=>active(v)&&tag(v,'NEGATIVE'));if(f.length>=2&&rem(globalMature().find(v=>stressOf(v.x)>=3),'cleanse'))grow(q,3);break}case 'GUT18':{let f=foods(),known=q.x.mealHistory||[];let v=pick(s,f.filter(v=>!known.includes(v.x.id)))||pick(s,f);if(consume(v)){if(!known.includes(v.x.id)){known.push(v.x.id);q.x.mealHistory=known;grow(q,4);}else credit(nutritionOf(s,v.x.id),5,k=>grow(q,k));allGain(nutritionOf(s,v.x.id)*3);}break}case 'WIS07':rem(globalMature()[0],'cleanse');break;case 'WIS04':s.reroll++;rem(q,'expire');break;}}
// Food production is deliberately after all eat/cook claims.
const harvest=(q,id)=>{spawn(id);if(tag(q,'PLANT')&&R(s,'basket')&&rand(s)<.25)spawn(id);};
for(let q of actors){if(!active(q))continue;source=q;let k=q.x.count;switch(q.x.id){
 case 'STA11':if(k%3===0){spawn(pick(s,INGREDIENTS));spawn(pick(s,INGREDIENTS));}break;
 case 'STA24':if(k%3===0){harvest(q,'POW23');harvest(q,'POW23');}break;
 case 'STA25':if(k%2===0)spawn('STA02');break;
 case 'SPD23':if(k%3===0){const count=id=>s.deck.filter(x=>x.id===id&&!removed.has(x.uid)).length+spawns.filter(x=>x===id).length;spawn(INGREDIENTS.slice().sort((a,b)=>count(a)-count(b))[0]);}break;
}}
 // Growth plants transform after acceleration; generated symbols enter next turn.
for(let q of actors){source=q;if(!active(q))continue;let id=q.x.id,discount=R(s,'diary')?1:0;if(id==='STA03'&&q.x.charge>=3-discount){transform(q,'SPD02');harvest(q,'SPD02')}if(id==='STA09'&&q.x.charge>=10-discount)transform(q,'STA10');if(id==='STA08'&&q.x.charge>=2-discount){q.x.charge-=2-discount;harvest(q,pick(s,['SPD02','GUT24']))}}for(let {q} of changes)if(tag(q,'PLANT'))adj(q,v=>v.x.id==='SPD18'&&active(v)).forEach(v=>grow(v,2));
// Recovery growth uses per-instance exposure credits; retain fractional progress across turns.
const recoveryGrowth=(q,key,threshold,cap)=>{if(!recoveredExposure)return;if(adj(q,v=>v.x.id==='GUT03'&&!suppressed.has(v.x.uid)&&!removed.has(v.x.uid)).length)return;const total=(q.x[key]||0)+recoveredExposure;const n=Math.min(cap,Math.floor(total/threshold));q.x[key]=total%threshold;if(n)grow(q,n);};
// Resolve every successful claim before applying multipliers, so board order cannot change synergy eligibility.
const alive=v=>active(v), primary=v=>alive(v)&&tag(v,'PRIMARY_FOOD'), eater=v=>alive(v)&&(tag(v,'CONSUMER')||v.x.id==='POW13'), destroyer=v=>alive(v)&&tag(v,'DESTROYER'), stressSource=v=>alive(v)&&tag(v,'STRESS_SOURCE');
const totalBreaks=[...destroyedBy.values()].reduce((a,b)=>a+b,0), totalHeals=recovered.size;
for(const q of actors.filter(alive)){
 source=q;const id=q.x.id,hits=destroyedBy.get(q.x.uid)||0,heals=healedBy.get(q.x.uid)||0,meals=mealsBy.get(q.x.uid)||[];
 const localBreaks=adj(q,v=>removed.get(v.x.uid)==='destroy').length;
 if(primary(q)&&eatenKinds.size){mult(adj(q,primary),1.5);}
 if(id==='POW15'&&hits)mult([q],Math.pow(2,hits));
 if(id==='POW16'&&hits)mult([q,...adj(q,destroyer)],2);
 if(id==='POW19'&&hits){mult([q],Math.pow(1.5,hits));q.extra+=hits;emit('buff',{cell:loc(q),targets:[loc(q)],label:'재발동 +'+hits});}
 if(id==='POW12'&&localBreaks)mult(adj(q,destroyer),Math.pow(1.5,localBreaks));
 if(id==='GUT20'&&totalBreaks)mult([q],Math.pow(1.75,totalBreaks));
 if(id==='GUT21')mult(adj(q,destroyer),2);
 if(id==='WIS21'){mult(adj(q,v=>alive(v)&&tag(v,'BREAKABLE')),2);if(localBreaks)mult(adj(q,destroyer),2);}
 if(id==='POW08'&&recycled.has(q.x.uid))mult(adj(q,destroyer),3);
 if(id==='GUT08'){let n=adj(q,v=>alive(v)&&tag(v,'RECOVERY')).length;if(n)mult([q],Math.pow(1.5,n));}
 if(id==='SPD22'&&healedKinds.get('GUT03')){let n=healedKinds.get('GUT03');q.extra+=n;emit('buff',{cell:loc(q),targets:[loc(q)],label:'편두통 극복 재발동 +'+n});}
 if(id==='POW22'&&healedKinds.get('GUT04'))mult([q],Math.pow(2,healedKinds.get('GUT04')));
 if(id==='GUT06'&&totalHeals)mult([q],Math.pow(2,totalHeals));
 if(id==='GUT11'&&totalHeals)mult(actors.filter(stressSource),2);
 if(id==='STA15'&&heals)mult(adj(q,v=>alive(v)&&tag(v,'UMA')),2);
 if(id==='GUT17'&&heals){mult([q],4);mult(adj(q,v=>alive(v)&&(tag(v,'STRESS_SOURCE')||tag(v,'ADVERSITY'))),2);}
 if(id==='WIS23'&&totalHeals){mult([q],2);if(totalHeals>=2)mult(adj(q,v=>alive(v)&&(tag(v,'STRESS_SOURCE')||tag(v,'ADVERSITY'))),2);}
 if(id==='SPD15'&&meals.length)mult([q],Math.pow(2.5,meals.length));
 if(id==='GUT18'&&meals.length)mult([q,...adj(q,eater)],Math.pow(1.75,eatenKinds.size));
 if(id==='POW13'&&(cookedPremium.has(q.x.uid)||meals.length))mult(actors.filter(primary),cookedPremium.has(q.x.uid)?3:2);
 if(id==='STA26'&&charged.has(q.x.uid))mult([q,...adj(q,v=>primary(v)||eater(v))],4);
 if(id==='WIS25'){let targets=adj(q,eater);mult(targets.filter(v=>!(mealsBy.get(v.x.uid)||[]).some(id=>D[id].tags.includes('PREMIUM'))),2);mult(targets.filter(v=>(mealsBy.get(v.x.uid)||[]).some(id=>D[id].tags.includes('PREMIUM'))),3);}
 if(id==='GUT25')mult(adj(q,eater),2);
 if(id==='POW24')mult(adj(q,eater),3);
 if(id==='POW09'&&cookedOrdinary.has(q.x.uid))mult(adj(q,v=>primary(v)||eater(v)),3);
 if(id==='STA19'&&copiedFood.has(q.x.uid))mult(adj(q,primary),3);
}
// Research uses the final RP total, once after successful operations; repeats never repeat actions.
const rl=researchLevel(s),rm=researchMultiplier(s),researchLeveled=rl>researchStartLevel;
s.researchGain=rp;
for(let q of actors){if(!active(q)||!tag(q,'RESEARCH'))continue;source=q;let id=q.x.id,n=adj(q,active),r=n.filter(v=>tag(v,'RESEARCH')),matched=n.filter(match);
 if(id==='WIS05'&&rl)mult(matched,1.5);
 if(id==='WIS13'&&researchLeveled)buff([q],5);
 if(id==='WIS15'&&rp)mult([q],Math.pow(1.5,Math.floor(rp/3)));
 if(id==='WIS16'&&q.x.count%Math.max(3,7-rl)===0){if(spawn(pick(s,DB.filter(d=>d.r===2&&!d.generated)).id))mult([q,...r],3);}
 if(id==='WIS18'&&rl)buff([q],2*matched.length);
 if(id==='WIS20'&&rl)mult(matched,2.5);
 if(id==='WIS26'&&rp)buff([q],2*rp);
 if(id==='WIS27')buff([q],Math.floor(researchOf(s)/10));
 if(id==='WIS28'&&rp){mult(r,1.75);repeat(choose(r));}
 if(id==='WIS29'){buff([q],10*rl);mult([q],Math.pow(1.8,r.length));}
 if(rm>1)mult([q],rm);
 if(rl&&R(s,'researchnetwork'))mult([q],Math.pow(1.4,r.length));
 if(rp&&match(q)&&R(s,'trainingdata'))mult([q],2);
 if(researchLeveled&&R(s,'researchaward'))mult([q],3);
}
if(researchLeveled)say('연구 Lv.'+researchStartLevel+' → '+rl+' · 연구 생산 ×'+rm);
let mirrorUsed=false,focusUsed=false;for(let q of actors){source=q;if(!active(q))continue;let id=q.x.id;let localBreaks=adj(q,v=>removed.get(v.x.uid)==='destroy').length;if(id==='GUT21'&&localBreaks)grow(q,Math.min(2,localBreaks));if(id==='WIS21'&&localBreaks){q.x.breakCharge=(q.x.breakCharge||0)+localBreaks;while(q.x.breakCharge>=2){q.x.breakCharge-=2;spawn('POW21')}}if(R(s,'crusher')&&(destroyedBy.get(q.x.uid)||0)>=2)q.mul*=2;if(R(s,'reinforce')&&tag(q,'BREAKABLE'))q.plus+=2;if(R(s,'team')&&tag(q,'UMA')&&adj(q,v=>tag(v,'UMA')&&active(v)).length>=2)q.plus+=2;if(R(s,'permit')&&tag(q,'FACILITY')&&match(q))q.mul*=2;if(R(s,'steady')&&!match(q))q.plus++;if(id==='STA17'&&q.plus===0&&q.mul===1&&q.extra===0)grow(q,1);if(id==='POW12')addGain(2,5*adj(q,v=>removed.get(v.x.uid)==='destroy').length);if(id==='GUT11')addGain(3,6*[...recovered.values()].reduce((z,v)=>z+v,0));if(id==='WIS23')recoveryGrowth(q,'logRecoveryCredit',2,3);if(id==='GUT06')recoveryGrowth(q,'resolveRecoveryCredit',3,2);if(tag(q,'STRESS_SOURCE')){recoveryGrowth(q,'sourceRecoveryCredit',4,1);if(momentumSpent)mult([q],1+.25*momentumSpent);if(tokenCount)mult([q],Math.pow(2,tokenCount));}if(R(s,'resolve')&&tag(q,'ADVERSITY')&&activeStatuses.length>=2)q.mul*=1.5;if(id==='GUT20')addGain(3,5*localBreaks);if(tag(q,'PRIMARY_FOOD'))q.plus+=farmBonusOf(s);if(id==='WIS25')addGain(4,adj(q,v=>eaten.has(v.x.uid)).reduce((sum,v)=>sum+eaten.get(v.x.uid),0));if(R(s,'fridge')&&foodSnapshot.length>=5&&tag(q,'FOOD'))q.mul*=2;if(H(s,'gut')&&tag(q,'NEGATIVE'))addGain(3,1);if(H(s,'basic')&&basic(q))q.plus++;if(H(s,'uma')&&tag(q,'UMA'))q.plus+=adj(q,v=>tag(v,'UMA')).length;if(H(s,'rain')&&match(q))q.plus++;if(H(s,'square')&&(patterns.square||[]).some(p=>p.includes(ix(q))))q.plus++;if(H(s,'cross')&&(patterns.cross||[]).some(p=>p[0]===ix(q)))q.extra++;if(H(s,'corner')&&corners.includes(ix(q)))q.mul*=1.5;if(R(s,'rival')&&tag(q,'UMA')&&adj(q,v=>tag(v,'UMA')&&v.x.id!==id).length)q.mul*=1.5;
if(realSpeed(q)){
 if(H(s,'basic')&&basic(q))q.plus+=Math.floor(tier('basic')/2);
 if(H(s,'uma')&&tag(q,'UMA'))q.plus+=Math.floor(tier('uma')/2)*adj(q,realSpeed).filter(v=>tag(v,'UMA')).length;
 if(H(s,'square')&&speedHit(q,'square'))q.plus+=tier('square');
 if(H(s,'cross')&&speedPatterns.cross?.some(p=>p[0]===ix(q)))q.extra+=Math.floor(tier('cross')/2);
 if(H(s,'corner')&&corners.includes(ix(q)))q.mul*= (1.5+.25*tier('corner'))/1.5;
 if(lv.spd===5&&speedHit(q,'spd'))q.plus+=3;
 if(R(s,'bluehoof')&&basic(q,0))q.plus+=2;
 if(R(s,'jointplan')&&adj(q,realSpeed).length>=3)q.plus+=2;
 if(R(s,'goldblock')&&speedHit(q,'spd'))q.mul*=1.5;
 if(R(s,'legendcup'))q.plus+=2*Object.values(lv).filter(x=>x===5).length;
 if(R(s,'focuspass')&&!focusUsed&&q.extra>0){q.extra++;focusUsed=true;emit('buff',{cell:loc(q),targets:[loc(q)],label:'집중 재발동 +1'});}
}
if(R(s,'mirror')&&!mirrorUsed&&q.extra>0){q.extra++;mirrorUsed=true;emit('buff',{cell:loc(q),targets:[loc(q)],label:'재발동 +1'})}let m=match(q)?2+(attr(q)===0&&H(s,'spd')?.5+(realSpeed(q)?.25*tier('spd'):0):0)+(H(s,'all')?.5:0)+(R(s,'perfect')?1:0):R(s,'perfect')?.5:1;let global=R(s,'goddess')&&new Set(actors.map(attr)).size===5?1.25:1;if(R(s,'starter')&&(t%6===1||t%6===2))global*=1.5;q.value=Math.floor(Math.max(0,base(q.x)+q.plus)*m*q.mul*(1+q.extra)*global);addGain(attr(q),q.value,true);}
for(let q of actors)if((q.x.id==='GUT04'&&stressOf(q.x)>=2||q.x.id==='GUT09'&&q.x.count>=3||q.x.id==='GUT22'&&q.x.count>=2+Number(R(s,'aftercare')))&&active(q)){source=q;rem(q,'expire');}
source=null;if(R(s,'fooddelivery')&&t%4===0){spawn(pick(s,INGREDIENTS));spawn(pick(s,INGREDIENTS));}if(R(s,'dietplan')&&foodKinds.size>=3)allGain(3);if(R(s,'stressplan')&&t%4===0)spawn('GUT02');if(R(s,'supply')&&t%3===0)spawn(pick(s,['POW02','POW04','POW21']));if(R(s,'balance'))addGain(s.stats.indexOf(Math.min(...s.stats)),5);if(R(s,'bingostar'))allGain(Object.keys(patterns).filter(k=>!['two','three'].includes(k)).length);if(H(s,'row')&&patterns.row)addGain(0,speedPatterns.row?[10,20,30,45,60][tier('row')]:10);if(R(s,'sprinttrack')&&speedPatterns.row)addGain(0,15);for(let i=0;i<5;i++)if(patterns[SK[i][0]]&&H(s,SK[i][0])&&R(s,'shoe'))addGain(i,5);if(H(s,'two'))for(let k of Object.keys(patterns).filter(k=>H(s,k)&&!['two','three'].includes(k))){let i=SK.slice(0,5).findIndex(v=>v[0]===k),m=H(s,'three')?2:1;if(i>=0)addGain(i,5*m);else allGain(m);if(speedPatterns[k]){let upgraded=(1+.5*tier('two'))*(H(s,'three')?2+.25*tier('three'):1);let extra=Math.floor((i>=0?5:1)*(upgraded-m));if(extra>0)addGain(0,extra);}}
if(R(s,'camera')&&t%3===0){let v=pick(s,actors.filter(active));if(v)s.locks[v.x.uid]=ix(v)}
s.board=b.map((q,i)=>q?{id:q.x.id,uid:q.x.uid,a:attr(q),value:q.value||0,bonus:q.x.bonus,removed:removed.get(q.x.uid)||'',bingo:bingoCells.has(i),match:match(q),extra:q.extra,stress:stressOf(q.x)}:null);
for(let {q,id} of changes)if(active(q)){if(!D[id].tags.includes('NEGATIVE'))q.x.stress=0;q.x.id=id;q.x.count=0;q.x.charge=0;q.x.match=0;delete q.x.nutritionCredit;delete q.x.mealHistory;delete q.x.cookCharge;delete q.x.storedFood;}s.deck=s.deck.filter(x=>!removed.has(x.uid));for(let id of spawns)add(s,id);s.stats=s.stats.map((v,i)=>v+gain[i]);s.gain=gain;s.skills.push(...newSkills);s.history.push({turn:t,gain:[...gain],stats:[...s.stats]});record(s,`T${t} · ${gain.map((v,i)=>ATTR[i]+' +'+v).join(' / ')}`);for(let n of notes.reverse())record(s,n);s.choices=offer(s,R(s,'rainbow')&&t%6===1&&t>1);s.phase='draft';}
function chooseSymbol(s,id){if(s.phase!=='draft')return;if(id&&s.choices.includes(id)){add(s,id);record(s,'영입: '+D[id].name)}s.choices=[];if(s.turn>=raceAt(s.race,s)[1]){s.phase='race';}else s.phase='ready';}
function runRace(s){if(s.phase!=='race')return;let r=raceAt(s.race,s),score=raceScore(s),ratio=score/r[2],rank=ratio>=1.22?1:ratio>=1.08?2:ratio>=1?3:ratio>=.85?4:6;let pass=ratio>=1;s.raceResult={name:r[0],score,target:r[2],rank,pass,stage:s.race+1,turn:s.turn};s.raceHistory.push({...s.raceResult});record(s,`${r[0]} ${rank}착 · ${score}/${r[2]} ${pass?'통과':'실패'}`);if(!pass){s.phase='lost';return;}for(let x of s.deck){if(x.id==='STA12')x.bonus+=2;if(x.id==='STA20'&&rank===1&&s.race>0)x.bonus+=5;if(x.id==='GUT07'&&rank!==1)x.bonus+=3;}s.remove+=1+Number(R(s,'remove'));s.reroll++;if(R(s,'spa'))s.deck=s.deck.filter(x=>!has(x,'NEGATIVE'));s.race++;if(s.race===CAMPAIGN_STAGES&&!s.endless){s.campaignCleared=true;s.phase='won';return;}rewardStage(s);}
function chooseRelic(s,id){if(s.phase!=='relic'||!s.relChoices.includes(id))return;s.relics.push(id);s.relChoices=[];s.phase='ready';record(s,'유물 획득: '+REL.find(r=>r[0]===id)[1]);}
if(typeof module!=='undefined')module.exports={DB,D,SK,REL,researchOf,researchLevel,researchMultiplier,hasResearch,RESEARCH_RELICS,SPEED_SKILLS,skillLevel,skillXP,skillName,RACES,CAMPAIGN_TURNS,CAMPAIGN_STAGES,raceAt,currentRace,continueEndless,newGame,spin,chooseSymbol,runRace,chooseRelic,offer,add,raceScore};

