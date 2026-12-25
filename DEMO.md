# Haevichi 개인 리디자인 웹 시연

원본 팀 프로젝트는 TEAM_SOURCE.md 참조. 기존 팀 홈페이지와 정보 페이지 기반을 유지하고, Figma의 추가 화면과 예약 흐름을 구현했습니다.

- 예약 검색: 숙소, 체크인/체크아웃, 객실 및 인원, 프로모션 코드
- 객실 목록 및 상세, 최대 3개 선택 및 비교, 상품별 요금 선택
- 예약 고객 정보, 이용조건, 예약 확정·완료·조회·취소
- 회원/회원권/비회원 로그인 시연 및 마이페이지
- 컨시어지 층별 안내, Happy Service, Bike Rental Service, Luggage Storage
- 데스크탑·태블릿·모바일 반응형, 키보드 조작 및 기본 시맨틱 태그

HTML, CSS, JS와 이미지·폰트는 별도 파일입니다. Figma 화면 전체 캡처 이미지를 사용하지 않았습니다. 추가 이미지 중 WebP는 원본 RGBA 픽셀 비교로 무손실 변환을 확인했습니다.

실제 호텔 예약, 인증, SNS 연동, 결제, 이메일 또는 문의 발송은 발생하지 않습니다. 표시된 객실/요금은 포트폴리오 시연용이며 일부 옵션은 흐름을 보여주는 예시입니다. 브라우저 세션에만 시연 상태를 저장합니다.

## 실행

정적 파일 서버에서 index.html 열기. GitHub Pages에서는 https://bds040305-star.github.io/Haevichi/ 사용.

## 시험

Python Playwright와 Chromium 설치 후:
`CHROMIUM_PATH=/path/to/chromium python3 -m unittest discover -s tests -v`
