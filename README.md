# 한끼양 · 키워서 보내는 마음 한 끼

이전 이름은 도심당이에요. 주소(citydang.github.io)는 그대로 써요.

링크만 누르면 들어오는 3D 온라인 공간이에요. 양이 되어 텃밭을 가꾸고, 수확한 작물로 아이들에게 마음을 보내요. 도심 한가운데 만남의 광장을 중심으로 북쪽 예배당, 서쪽 카페, 동쪽 학교·문화센터가 있어요. 어린 양이 되어 만남의 광장에서 인사하고, 예배당에 들어가 기도할 수 있어요.

- `index.html` — 페이지 전체 (3D 화면, 광장·예배당, 기도·말씀·노트)
- `config.js` — Supabase 연결 설정 (Project URL, Publishable key)

성경 구절: 성경전서 개역한글판(1961, 저작재산권 보호기간 소멸)

## 사이트 켜기 (GitHub Pages)
Settings → Pages → Branch: `main` / `(root)` → Save

## 식당·공부방 사진과 후원 안내 바꾸는 법
1. `photos` 폴더에 사진을 올려요 (Add file → Upload files)
2. `content.js`를 열어 사진 파일 이름과 설명, 식단표, 후원 안내를 적어요
3. 아이들 사진은 보호자 동의를 받은 것만 올리고, 이름·학교 같은 개인정보는 적지 않아요

## 보안 규칙(CSP)
- 각 HTML 위쪽의 Content-Security-Policy가 허용한 곳의 코드만 실행돼요. HTML 안에 `<script>코드</script>`나 onclick="" 을 직접 쓰면 막혀요. 코드는 별도 .js 파일에 넣어 주세요.
- 외부 주소(음원·API·결제)를 새로 쓰려면 index.html의 CSP에 그 주소를 추가해야 해요.
