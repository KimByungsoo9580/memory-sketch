// 패턴, 칸 종류, 질문, 견본 그림
const KINDS={
 start:['출발',['떠날 때 기분이 어땠나요?','누가 제일 늦게 준비했나요?']],
 pack:['짐 싸기',['제일 먼저 챙긴 것은 무엇인가요?','결국 안 쓴 물건은 무엇인가요?']],
 ready:['준비',['무엇을 몰래 준비했나요?','준비하면서 어떤 마음이었나요?']],
 meet:['만남',['처음 마주쳤을 때 뭐라고 했나요?','그날 상대는 어떤 모습이었나요?']],
 gather:['모두 모이기',['누가 가장 먼저 와 있었나요?','오랜만에 만난 얼굴이 있었나요?']],
 move:['이동수단',['가는 길에 무슨 이야기를 나눴나요?','창밖에 무엇이 보였나요?']],
 airport:['공항',['공항에서 가장 설렜던 때는 언제인가요?']],
 flight:['비행',['하늘에서 무엇을 했나요?']],
 arrive:['도착한 첫 순간',['문이 열리고 처음 느낀 냄새나 공기는 어땠나요?']],
 view:['첫 풍경',['도착해서 가장 먼저 눈에 들어온 것은 무엇인가요?']],
 road:['걷는 길',['걸으며 어떤 소리가 들렸나요?','발밑은 어떤 느낌이었나요?']],
 spot:['눈에 띈 것',['왜 여기서 걸음을 멈췄나요?']],
 rest:['쉬어 가기',['앉아서 무슨 이야기를 했나요?']],
 morning:['아침',['아침에 눈뜨자마자 무엇이 보였나요?','아침은 무엇을 먹었나요?']],
 place:['목적지',['왜 이곳에 갔나요?','이 사진을 찍기 바로 전에 무슨 일이 있었나요?','여기서 나던 냄새나 소리를 기억하나요?']],
 tea:['차 한잔',['무엇을 마셨나요?','마시면서 어떤 이야기를 했나요?']],
 meal:['식사',['무엇을 먹었나요? 맛은 어땠나요?','누가 가장 맛있게 먹었나요?']],
 play:['함께한 놀이',['누가 이겼나요?','가장 크게 웃은 때는 언제인가요?']],
 group:['단체 사진',['이 사진을 찍을 때 누가 뭐라고 했나요?']],
 gift:['축하와 선물',['선물을 받고 처음 한 말은 무엇인가요?']],
 best:['가장 즐거웠던 순간',['누가, 무엇 때문에 웃었나요?','이 순간을 한 문장으로 말하면?']],
 night:['하루 끝',['오늘을 한 줄로 말하면?','잠들기 전에 무엇이 떠올랐나요?']],
 back:['돌아오는 길',['돌아오면서 어떤 이야기를 했나요?']],
 home:['집에 도착',['집에 와서 제일 먼저 무엇을 했나요?']],
 end:['마무리',['오늘을 한 줄로 말하면?','다음에는 어디로 갈까요?']],
 free:['새 칸',['이때 무슨 일이 있었나요?','이 순간의 날씨, 소리, 냄새는 어땠나요?']],
 day:['하루',[]]
};
const MOVES=['걷기','자전거','자동차','버스','기차','배','비행기'];
// 순서 안의 '종류:이름'은 기본 이름을 바꿔 쓴 칸, DAYS는 하루 묶음이 들어갈 자리
const BUNDLE=['morning','place:1차 목적지','meal','place:2차 목적지','night'];
const PATTERNS=[
 {id:'walk',n:'가벼운 산책',d:'집 앞 공원부터 동네 한 바퀴까지',s:['start','road','spot','rest','best','end'],x:['tea','free:오늘의 하늘']},
 {id:'date',n:'하루 데이트',d:'둘이서 보낸 하루',s:['start','move','place:1차 목적지','tea','meal','place:2차 목적지','best','end'],x:['free:영화·전시','gift:선물','free:야경']},
 {id:'anniv',n:'기념일',d:'생일, 결혼기념일, 축하하는 날',s:['ready','meet','meal','gift','place:둘만의 장소','best','end'],x:['free:편지 읽기','free:예전 사진']},
 {id:'family',n:'가족 나들이',d:'아이, 부모님과 함께',s:['gather','move','place:목적지','play','meal','group','best','end'],x:['free:아이의 한마디','free:부모님의 한마디']},
 {id:'trip1',n:'당일 여행',d:'아침에 떠나 저녁에 돌아온 여행',s:['start','move','view','place:1차 목적지','meal','place:2차 목적지','best','back','end'],x:['rest:휴게소','free:시장','free:노을']},
 {id:'korea',n:'국내여행',d:'1박 2일 이상',days:2,s:['pack','move','DAYS','best','back','end'],x:['free:숙소','road:밤 산책','free:비 오는 날']},
 {id:'world',n:'해외여행',d:'공항에서 집에 돌아올 때까지',days:4,s:['pack','airport','flight','arrive','DAYS','best','back','home','end'],x:['meal:처음 먹어 본 음식','free:배운 말','free:길을 잃은 일']}
];
const uid=()=>Math.random().toString(36).slice(2,7).padEnd(5,'0')+Date.now().toString(36).padStart(9,'0');
const born=id=>parseInt(id.slice(5,14),36);
function slot(spec){const[k,n]=spec.split(':');return{id:uid(),k,n:n||KINDS[k][0],place:'',time:'',move:'',text:'',voice:null,media:[]}}
const daySlot=i=>slot('day:'+i+'일째');
function build(list,days){const o=[];for(const s of list){if(s==='DAYS')for(let i=1;i<=days;i++)o.push(daySlot(i),...BUNDLE.map(slot));else o.push(slot(s))}return o}
const filled=s=>s.k!=='day'&&!!(s.media.length||s.text.trim()||s.voice);

// 견본: 지어낸 가을 공원 데이트. 그림은 모두 이 앱을 위해 그린 것
const person=(x,y,c,h,s=1)=>`<g transform="translate(${x} ${y}) scale(${s})"><path d="M-34 250V130h26v120zM8 250V130h26v120z" fill="#33405e"/><path d="M-48 150C-52 40-40 0 0 0s52 40 48 150z" fill="${c}"/><path d="M-48 150C-52 60-44 14-20 4-30 50-26 110-20 150z" fill="#0002"/><circle cy="-42" r="42" fill="#f3c9a5"/><path d="M-46-34C-54-104 54-104 46-34 30-66-20-70-46-34z" fill="${h}"/></g>`;
const trees=(c1,c2)=>[90,290,900,1110].map((x,i)=>`<path d="M${x-14} 640l8-330h16l8 330z" fill="#6b4a34"/><circle cx="${x}" cy="${230+i%2*50}" r="${130-i%2*20}" fill="${i%2?c1:c2}"/><circle cx="${x+44}" cy="${200+i%2*50}" r="70" fill="#fff3"/>`).join('');
const leaves=Array.from({length:46},(_,i)=>`<ellipse cx="${(i*197)%1200}" cy="${640+(i*83)%250}" rx="15" ry="7" transform="rotate(${i*47} ${(i*197)%1200} ${640+(i*83)%250})" fill="${['#e2572b','#f2a02c','#c93f2a','#f6c945'][i%4]}"/>`).join('');
const park=`<path fill="#bfe3f2" d="M0 0h1200v900H0z"/><path fill="#a8c98a" d="M0 470q300-90 620-30t580-40v500H0z"/><path fill="#e9d3a8" d="M470 470h120l330 430H230z"/>${trees('#e9862e','#d9502b')}${leaves}`;
const table=`<path fill="#f6e7d2" d="M0 0h1200v430H0z"/><path fill="#b9d8c6" d="M120 60h420v300H120z"/><path fill="#e9862e" d="M120 250q110-90 210 0t210-30v140H120z"/><path fill="#a9683f" d="M0 430h1200v470H0z"/><path fill="#0001" d="M0 430h1200v30H0z"/>`;
const cup=(x,c)=>`<ellipse cx="${x}" cy="742" rx="170" ry="38" fill="#0003"/><ellipse cx="${x}" cy="726" rx="160" ry="36" fill="#fff"/><path d="M${x-105} 560h210q0 150-70 160h-70q-70-10-70-160z" fill="#fff"/><path d="M${x+100} 590q70-10 60 45t-85 45" fill="none" stroke="#fff" stroke-width="20"/><ellipse cx="${x}" cy="560" rx="105" ry="28" fill="${c}"/><path d="M${x-30} 500q-24-40 0-80t0-80M${x+30} 500q-24-40 0-80t0-80" fill="none" stroke="#fff9" stroke-width="9" stroke-linecap="round"/>`;
const ART={
 shoes:`<path fill="#d8c3a5" d="M0 0h1200v900H0z"/><path fill="#8e5b3e" d="M0 0h1200v330H0z"/><path fill="#754730" d="M260 0h14v330h-14zM900 0h14v330h-14z"/><path fill="#5f8a7a" d="M140 440h920v380H140z"/><path fill="#fff3" d="M170 470h860v14H170zM170 776h860v14H170z"/>`+[[300,'#e2483b'],[660,'#2f62c9']].map(([x,c])=>[0,130].map(d=>`<g transform="translate(${x+d} 500)"><path d="M0 230Q-14 60 30 20 60-6 92 22q42 40 26 208-58 34-118 0z" fill="${c}"/><path d="M24 90q34-46 70 0v-40q-34-40-70 0z" fill="#fff"/><path d="M28 120h62M26 146h66M24 172h70" stroke="#fff" stroke-width="9"/></g>`).join('')).join(''),
 bus:`<path fill="#3c4a63" d="M0 0h1200v900H0z"/><path fill="#bfe3f2" d="M90 90h1020v520H90z"/><path fill="#f6c945" d="M90 430q180-120 360-20t320-30 340 10v220H90z"/><path fill="#d9502b" d="M90 510q240-90 500-10t520-20v130H90z"/><circle cx="930" cy="200" r="60" fill="#fff"/><path fill="#3c4a63" d="M590 90h24v520h-24z"/><path fill="#e2483b" d="M150 660h380q50 0 50 60v180H100V720q0-60 50-60zM690 660h380q50 0 50 60v180H640V720q0-60 50-60z"/><path fill="#fff2" d="M150 660h380v40H150zM690 660h380v40H690z"/>`,
 path:park+person(520,480,'#e2483b','#33251f')+person(650,470,'#2f62c9','#1d1a1a',1.06),
 leaf:park+`<g transform="translate(600 470) rotate(12)"><path d="M0 330V60" stroke="#8d3a1e" stroke-width="18"/><path d="M0-250 60-120l110-40-40 110 130 20-110 80 50 90-130-20L0 200l-70-80-130 20 50-90-110-80 130-20-40-110 110 40z" fill="#e2572b"/><path d="M0-220V180M0 60l130-90M0 60l-130-90" stroke="#b43c1d" stroke-width="8" fill="none"/></g>`,
 tea:table+cup(390,'#e8a92c')+cup(790,'#8c3b24'),
 lunch:`<path fill="#8fb56e" d="M0 0h1200v900H0z"/><path fill="#e2483b" d="M60 110h1080v720H60z"/>${[0,1,2,3,4].map(i=>`<path fill="#fff5" d="M${110+i*216} 110h70v720h-70zM60 ${150+i*140}h1080v46H60z"/>`).join('')}<path fill="#0002" d="M250 240h740v480H250z"/><path fill="#c98d55" d="M230 210h740v480H230z"/><path fill="#f3dcb4" d="M260 240h680v420H260z"/>${Array.from({length:12},(_,i)=>{const x=340+i%4*172,y=315+Math.floor(i/4)*134;return`<circle cx="${x}" cy="${y}" r="62" fill="#1f2b25"/><circle cx="${x}" cy="${y}" r="50" fill="#fff"/><circle cx="${x-14}" cy="${y-8}" r="17" fill="#f29a2e"/><circle cx="${x+16}" cy="${y-12}" r="14" fill="#f6d545"/><circle cx="${x+4}" cy="${y+17}" r="16" fill="#4f8d45"/>`}).join('')}`,
 laugh:`<path fill="#ffd9a0" d="M0 0h1200v900H0z"/><circle cx="950" cy="180" r="110" fill="#fff6"/>${trees('#f2a02c','#e2572b')}`+[[430,'#e2483b','#33251f'],[790,'#2f62c9','#1d1a1a']].map(([x,c,h])=>`<g transform="translate(${x} 470)"><path d="M-230 460Q-220 190 0 180t230 280z" fill="${c}"/><path d="M-60 120h120v110q-60 50-120 0z" fill="#e5b48e"/><circle r="170" fill="#f3c9a5"/><path d="M-178 10C-210-250 210-250 178 10 130-110-60-130-178 10z" fill="${h}"/><path d="M-96-6q28-34 56 0M40-6q28-34 56 0" stroke="#33251f" stroke-width="12" fill="none" stroke-linecap="round"/><path d="M-70 50h140q-10 84-70 84T-70 50z" fill="#8d2a24"/><path d="M-62 50H62v20H-62z" fill="#fff"/><circle cx="-112" cy="46" r="26" fill="#e2483b44"/><circle cx="112" cy="46" r="26" fill="#e2483b44"/></g>`).join(''),
 back:`<path fill="#f7a65a" d="M0 0h1200v900H0z"/><path fill="#fbd08a" d="M0 260h1200v260H0z"/><circle cx="600" cy="430" r="120" fill="#fff2c9"/><path fill="#5b4a68" d="M0 500q300-70 600-10t600-20v430H0z"/><path fill="#8a6f80" d="M540 490h120l260 410H280z"/>`+person(540,540,'#a8332b','#241a18')+person(660,530,'#23407f','#171414',1.06)
};
const SAMPLE=[
 ['start',null,'집 앞','10:40','늦잠 자서 한 시간 늦게 출발','shoes'],
 ['move',null,'','11:00','','bus','버스'],
 ['place','1차 목적지','공원 낙엽 길','11:30','낙엽 밟는 소리가 좋아서 천천히 걸었다','path','','leaf'],
 ['tea',null,'공원 앞 찻집','12:30','유자차와 대추차','tea'],
 ['meal',null,'잔디밭','13:10','새벽에 싼 김밥','lunch'],
 ['place','2차 목적지','','','',null],
 ['best',null,'잔디밭','13:20','김밥이 터졌는데 그게 제일 맛있었어','laugh'],
 ['end',null,'돌아오는 길','16:00','다음엔 첫눈 올 때','back']
];
