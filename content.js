/* 식당·공부방 전시 내용
   - 사진은 photos 폴더에 올리고, 아래 목록에 파일 이름(src)과 설명(cap)을 적어 주세요.
   - 아이들 사진은 보호자 동의를 받은 것만 올려 주세요. 이름·학교 등 개인정보는 적지 마세요.
   - 비워 두면 '사진이 들어갈 자리', '준비 중이에요'로 보여요. */
window.CENTER_CONTENT = {
  center: '무안 꿈이있는 지역아동센터',  // 센터 이름

  restaurant: {
    month: '',                      // 예: '2027년 1월'
    meals: [
      // { d: '1월 2일(월)', m: '잡곡밥, 미역국, 불고기, 배추김치' },
    ],
    photos: [
      // { src: 'photos/meal-01.jpg', cap: '함께 먹는 점심' },
    ]
  },

  study: {
    study: [                        // 공부하는 모습
      { src: 'photos/study-01.jpg', cap: '다 함께 활동지 풀기' },
      { src: 'photos/study-02.jpg', cap: '집중해서 문제 푸는 시간' },
      { src: 'photos/study-03.jpg', cap: '겨울철 안전 교육 — 빙판길이 위험한 이유' },
      { src: 'photos/study-04.jpg', cap: '하얀 겨울에도 안전하게! 빙판길·통학차량 안전수칙' },
      { src: 'photos/study-05.jpg', cap: '안전 교육, 귀 기울여 듣기' },
      { src: 'photos/study-06.jpg', cap: '함께하는 생일 축하' },
      { src: 'photos/study-07.jpg', cap: '선생님, 생일 축하드려요!' },
    ],
    trip: [                         // 체험 활동
      // { src: 'photos/trip-01.jpg', cap: '과학관 견학' },
    ]
  },

  ad: [                             // 예배당 문 왼쪽 정사각형(1:1) 광고판 — 여러 장이면 8초마다 바뀌어요
    { src: 'https://t1.kakaocdn.net/together_image/user-upload/fundraising/20261211/wq4ywdw3bkmj_102f43fbf0484c628836c45ba99de68f', fallback: 'photos/ad-01.jpg', cap: '꿈터 희망버스 모금 (12/18 ~ 1/22)',
      top: ['꿈터 희망버스 모금 · 12/18 ~ 1/22', '아이들의 안전한 내일을 함께 달려 주세요'],
      desc: '무안 꿈이있는 지역아동센터 아이들이 더 안전하게 오갈 수 있도록 어린이 통학보호차량(스타리아)을 마련하려고 해요.\n새 차를 타고 국립광주과학관 체험활동도 떠날 예정이에요.',
      bottom: ['댓글 · 응원 · 공유만 해도 카카오가 대신 기부해요', '눌러서 함께하기 ›'],
      link: 'https://together.kakao.com/fundraisings/142630/story' },
    // link를 넣으면 광고판을 눌렀을 때 그 페이지가 열려요
  ],

  apply: {                          // 광장 '후원 공고 신청' 팻말 → 사업계획서 메일 접수
    form: 'https://forms.gle/HRndDBhu32gHAdV98',  // 구글폼 주소 (넣으면 게시판을 눌렀을 때 구글폼이 열려요)
    email: 'kimjunseob4425@naver.com'  // 신청서를 받을 메일 주소
  },

  mural: {                          // 광장 벽화 (Supabase 연결이 안 될 때 쓰는 기본값 · 실제 값은 관리자 페이지의 시즌)
    grid: 30,                       // 한 줄 칸 수 (30 → 30x30 = 900칸)
    image: 'mural/season-1.png',    // 벽화 그림 파일 (명화 사진은 쓰지 않기)
    price: 1000,                    // 칸당 가격(원)
    title: '성탄 벽화',
    starts: '2026-12-01',
    ends: '2026-12-31'
  },

  payments: {                       // 결제 (토스페이먼츠)
    mode: 'ready',                  // 'ready' = 결제 준비 중 / 'live' = 실제 결제
    tossClientKey: ''               // 토스페이먼츠 '클라이언트 키'만 (시크릿 키는 절대 넣지 말 것)
  },

  business: {                       // 사이트 하단 사업자 정보 (나중에 입력)
    name: '',                       // 상호
    ceo: '',                        // 대표자
    bizNo: '',                      // 사업자등록번호
    salesNo: '',                    // 통신판매업 신고번호
    address: '',                    // 주소
    phone: ''                       // 연락처
  },

  donate: {
    restaurant: '아이들이 매일 따뜻하고 맛있는 밥을 먹을 수 있도록 한 끼의 사랑을 나눠 주세요. 보내 주신 마음은 아이들의 든든한 식탁이 됩니다.',  // 식당 후원 안내 문구
    study: '아이들이 다양한 교육과 체험으로 더 넓은 세상을 만날 수 있도록 함께해 주세요. 보내 주신 마음은 배움의 시간과 새로운 경험이 됩니다.',  // 공부방 후원 안내 문구
    how: '아래 계좌로 후원해 주세요',  // 후원 방법
    account: '농협 301-6510-3199-21 (예금주: 꿈터사회적협동조합)',  // 센터의 '도심당 전용' 후원 계좌 하나만 (여기 한 곳만 바꾸면 돼요)
    contact: '061-453-6801',        // 문의
    link: ''                        // 후원 창에 버튼으로 보여 줄 링크 (꿈터 희망버스는 광장 광고판에서만)
  }
};
