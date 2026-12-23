/* 식당·공부방 전시 내용
   - 사진은 photos 폴더에 올리고, 아래 목록에 파일 이름(src)과 설명(cap)을 적어 주세요.
   - 아이들 사진은 보호자 동의를 받은 것만 올려 주세요. 이름·학교 등 개인정보는 적지 마세요.
   - 비워 두면 '사진이 들어갈 자리', '준비 중이에요'로 보여요. */
window.CENTER_CONTENT = {
  center: '',                     // 센터 이름 (넣으면 후원 안내 창 위에 '센터 이름 식당/공부방'으로 보여요)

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
    study: [],                      // 공부방 사진은 걸지 않아요
    trip: [                         // 체험 활동
      // { src: 'photos/trip-01.jpg', cap: '과학관 견학' },
    ]
  },

  ad: [                             // 예배당 문 왼쪽 정사각형(1:1) 광고판 — 여러 장이면 8초마다 바뀌어요
    { src: 'https://t1.kakaocdn.net/together_image/user-upload/fundraising/20261211/wq4ywdw3bkmj_102f43fbf0484c628836c45ba99de68f', fallback: 'photos/ad-01.jpg', cap: '꿈터 희망버스 모금 (12/18 ~ 1/22)',
      gate: '꿈터 희망버스', gateSub: '아이들의 안전한 통학차량을 마련해요', starts: '2026-12-18', ends: '2027-01-22',   // 첫 화면 모금 소개 (기간이 지나면 저절로 사라져요)
      top: ['꿈터 희망버스 모금 · 12/18 ~ 1/22', '아이들의 안전한 내일을 함께 달려 주세요'],
      desc: '무안 꿈이있는 지역아동센터 아이들이 더 안전하게 오갈 수 있도록 어린이 통학보호차량(스타리아)을 마련하려고 해요.\n새 차를 타고 국립광주과학관 체험활동도 떠날 예정이에요.',
      bottom: ['댓글 · 응원 · 공유만 해도 카카오가 대신 기부해요', '눌러서 함께하기 ›'],
      link: 'https://together.kakao.com/fundraisings/142630/story' },
    // link를 넣으면 광고판을 눌렀을 때 그 페이지가 열려요
  ],

  cafeBoard: {                      // 식당 지붕 전광판 — 사진만 보여요. 누르면 안내 창 → '○○ 이동하기'
    src: 'photos/board-01.jpg',
    title: '개과천선스토어',
    link: 'https://naver.me/GhwG4vjo'
  },
  schoolBoard: {                    // 공부방 지붕 전광판 — 식당과 같은 방식
    src: ['photos/board-02.jpg', 'photos/board-03.jpg', 'photos/board-04.jpg'],   // 여러 장이면 옆으로 이어 붙여요
    title: '다벤크&보뭉',
    link: 'https://www.lotteon.com/p/display/seller/sellerShop/LO10171167'
  },
  /* 1~6호실 부스 — 호실마다 후원 모집을 하나씩 넣어요. title이 비어 있으면 '후원 공고 모집 중'으로 보여요
     쓸 수 있는 칸: title 후원 프로젝트명 · org 상호명(간판에 (상호명)으로 보여요) · desc 설명(줄바꿈은 \n) · period 기간 · img 안내판 사진(photos/… 또는 https) ·
                    link 참여 페이지 · btn 버튼 글자 · account 기관 후원 계좌 · contact 문의 · photos: [{src, cap}] · color '#rrggbb'
     예) 2: { title: '겨울 이불 나눔', desc: '…', period: '1/1 ~ 1/31', img: 'photos/room-02.jpg', link: 'https://…', btn: '함께하기' } */
  rooms: {
    1: { name: '식당', sub: '아이들의 따뜻한 한 끼' },
    2: {},
    3: {},
    4: { name: '공부방', sub: '아이들의 배움과 체험' },
    5: {},
    6: {}
  },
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

  payments: {
    manager: 'ready',               // 텃밭매니저 판매: 'ready' 관리자에게만 보임 / 'on' 모두에게 판매
    mode: 'test',                   // 'ready' 준비 중 / 'test' 토스 테스트 결제 / 'live' 실제 결제
    tossClientKey: 'test_ck_c19Gq4Nb1WUa7AZ6fwtn5lWiAGtI0ivsBY'  // 클라이언트 키만 (시크릿 키는 절대 넣지 말 것)
  },

  business: {                       // 사이트 하단 사업자 정보 (나중에 입력)
    name: '다벤크',                 // 상호
    ceo: '김준섭',                  // 대표자
    bizNo: '832-07-02423',          // 사업자등록번호
    salesNo: '제2026-다산-0241호',   // 통신판매업 신고번호
    address: '경기도 남양주시 다산지금로146번길 8-63 1층', // 주소
    phone: '010-3766-4425'          // 연락처
  },

  donate: {
    restaurant: '',                 // 식당 후원 안내 문구 (비어 있으면 '후원 정보를 준비하고 있어요')
    study: '',                      // 공부방 후원 안내 문구
    how: '',
    account: '',                    // 센터의 '도심당 전용' 후원 계좌 하나만 (여기 한 곳만 바꾸면 돼요)
    contact: '',                    // 문의
    link: ''
  }
};
