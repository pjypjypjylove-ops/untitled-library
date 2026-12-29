// 임시 프롤로그: 본편 집필 시 자유롭게 교체할 수 있습니다.
window.LIBRARY_INTRO = {
 paragraphs: [
  "눈을 뜨자 낯선 도서관이었다.",
  "아무리 생각해도 자신의 이름과 이곳에 온 이유가 떠오르지 않았다.",
  "책상 위에는 제목이 없는 책과 깃펜, 작은 쪽지가 놓여 있었다. 쪽지에는 단 한 줄이 적혀 있었다."
 ],
 last: "나는 깃펜을 들어 올렸다."
};
// 스토리 데이터: 이 파일만 수정해 도서, 단서, 명부, 결말을 추가할 수 있습니다.
// 정답이 포함된 파일은 공개 저장소에 올리면 누구나 볼 수 있습니다.
window.STORIES = {
 main: {
  title:"무제", version:1, ready:false,
  start:"guide", visitors:Array.from({length:16},(_,i)=>({id:String(i+1).padStart(3,"0"),answer:null,bookIds:[]})),
  protagonist:null,
  books:[{
    id:"guide", title:"도서관 이용 안내", pages:[
      [{text:"도서관에 오신 것을 환영합니다. "},{text:"이곳에 보관된 기록을 읽어 방문자 명부를 완성하십시오."}],
      [{text:"깃펜으로 정확한 도서 제목을 적으면 도서가 펼쳐집니다. 발견한 단서는 책갈피에 남습니다. "},{text:"현재 본편의 기록은 집필 중입니다. 일부 기능은 시험 기록에서 확인할 수 있습니다."}]
    ],requires:[], people:[]
  }]
 },
 demo: {
  title:"무제",version:1,ready:true,start:"guide",protagonist:"001",
  visitors:[
   {id:"001",answer:{name:"서리",job:"서점 직원",status:"생존",cause:""},bookIds:["guide","letter","locked"],ending:"낯익은 책 냄새가 난다. 이제 자신의 이름으로 다음 페이지를 열 수 있다."},
   {id:"002",answer:{name:"이든",job:"화가",status:"생존",cause:""},bookIds:["letter","locked"],ending:"낯선 그림들이 친숙하게 느껴진다. 그 이름으로 새로운 이야기가 시작된다."}
  ],
  books:[
   {id:"guide",title:"도서관 이용 안내",requires:[],people:["001"],pages:[
    [{text:"이 기록은 기능 확인용으로 만들어진 가상의 짧은 이야기입니다. 본편의 인물과 사건을 포함하지 않습니다."}],
    [{text:"책상 위에는 ",},{text:"푸른 편지",clue:"d1",highlight:true},{text:"라는 제목이 적힌 종이가 놓여 있다. 이 제목을 그대로 검색해 보십시오."}]
   ]},
   {id:"letter",title:"푸른 편지",requires:[],people:["001","002"],pages:[
    [{text:"방문 번호 001. ",},{text:"서리",clue:"d2",highlight:true},{text:"는 서점 직원이다. 오늘도 무사히 돌아왔다. ",clue:"d3",highlight:true}],
    [{text:"방문 번호 002는 화가 이든이었다. 두 사람은 모두 무사하다. ",clue:"d4",highlight:false},{text:"기록의 마지막에는 ",},{text:"마지막 봉인",clue:"d5",highlight:true},{text:"이라고 쓰여 있다. "},{text:"이든이 남긴 암호는 봄이다.",clue:"d6",highlight:false}],
    [{text:"이 편지는 시험용 도서입니다. 앞의 기록을 통해 방문자 명부를 확인할 수 있습니다."}],
    [{text:"마지막 봉인에는 이 편지를 모두 읽은 뒤 접근할 수 있습니다."}]
   ]},
   {id:"locked",title:"마지막 봉인",requires:["letter"],password:"봄",people:["001","002"],pages:[
    [{text:"두 방문자의 기록이 모두 남아 있다. 001 서리, 서점 직원. 002 이든, 화가. 모두 생존.",clue:"d7",highlight:true}],
    [{text:"당신에게 익숙한 것은 붓이 아닌 책의 향기였다. ",clue:"d8",highlight:false},{text:"명부를 완성한 뒤 자신의 이름을 적어 퇴관하십시오."}]
   ]}
  ]
 }
};
