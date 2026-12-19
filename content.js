/* 식당·공부방 전시 내용
   - 사진은 photos 폴더에 올리고, 아래 목록에 파일 이름(src)과 설명(cap)을 적어 주세요.
   - 아이들 사진은 보호자 동의를 받은 것만 올려 주세요. 이름·학교 등 개인정보는 적지 마세요.
   - 비워 두면 '사진이 들어갈 자리', '준비 중이에요'로 보여요. */
window.CENTER_CONTENT = {
  center: '',                       // 센터 이름 (예: '○○지역아동센터')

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
    { src: 'photos/ad-01.jpg', cap: '꿈터 희망버스 모금 (12/18 ~ 1/22)', link: 'https://together.kakao.com/fundraisings/142630/story' },
    // link를 넣으면 광고판을 눌렀을 때 그 페이지가 열려요
  ],

  donate: {
    restaurant: '',                 // 식당 후원 안내 문구
    study: '',                      // 공부방 후원 안내 문구
    how: '',                        // 후원 방법 (예: 정기 후원 / 일시 후원)
    account: '',                    // 후원 계좌 (은행·계좌번호·예금주)
    contact: ''                     // 문의 (전화·이메일)
  }
};
