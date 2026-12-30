# 발송비서

손글씨 메모, 택배 송장, 주소록 사진을 AI 로 읽어 택배 접수용 엑셀로 정리하는 웹앱입니다.

https://balsongbiseo.web.app

![주소 확인 화면: 사진에서 잘라 낸 손글씨와 읽어 낸 이름, 전화번호, 주소를 나란히 놓고 고치는 모습](screenshots/address-check.png)

화면의 이름, 전화번호, 주소와 인식 결과는 모두 지어낸 예시입니다.

## 동작 방식

- 서버 없이 브라우저에서 동작합니다.
- 이용자가 앱에서 자신의 Gemini API 키를 입력합니다. 키는 그 브라우저에만 저장됩니다.
- 올린 사진은 문자 인식을 위해 이용자의 키로 Google Gemini API 에 전송됩니다.
- 방문 통계에 Google 애널리틱스를 씁니다.

## 실행

[Bun](https://bun.sh) 이 필요합니다. 설정할 환경변수는 없습니다.

```sh
bun install
bun run dev
bun run test
```

## 빌드와 배포

```sh
bun run build
firebase deploy --only hosting
```

## 저작권

Copyright (c) 2026 nicement. 모든 권리 보유, 사용 허락 없음.
