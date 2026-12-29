# 암장

클라이밍장 정보를 찾아보고, 방문한 날 푼 문제를 기록하는 모바일 웹입니다.

- `api/`: NestJS, TypeORM, MySQL
- `web/`: React, Vite, MUI, React Query. 관리자 화면도 여기에 있습니다.

2025년의 옛 코드는 `archive/2025-main` 태그에 있습니다.

## 처음 실행하기

Node 22.13 이상과 Docker가 필요합니다.

```sh
npm install
cp api/.env.example api/.env
cp web/.env.example web/.env
npm run db:up
```

`.env` 두 파일에 다음을 채웁니다.

- `GOOGLE_CLIENT_ID`와 `VITE_GOOGLE_CLIENT_ID`: [Google Cloud Console](https://console.cloud.google.com/apis/credentials)에서 만든 웹용 OAuth 클라이언트 ID. 둘은 같은 값입니다. 승인된 JavaScript 원본에 `http://localhost`와 `http://localhost:5173`을 넣습니다.
- `JWT_SECRET`: `openssl rand -hex 32`로 만든 값
- `ADMIN_EMAILS`: 관리자로 쓸 Google 계정 이메일

그다음 표를 만들고, 터미널 두 개에서 서버와 웹을 켭니다. 주소는 http://localhost:5173 입니다.

```sh
npm run db:migrate
npm run db:seed
npm run dev:api
npm run dev:web
```

`db:seed`는 `api/seed/seoul-gyms.json`의 서울 암장 9곳을 넣습니다. 이름이 같은 암장이 이미 있으면 건너뜁니다. 공식 자료로 확인하지 못한 항목은 `needsCheck`에 적혀 있고 화면에 "확인 필요"로 나옵니다. 난이도 색상표는 모두 임시입니다. 관리자로 로그인해 암장 관리에서 값을 넣고 "확인 필요"를 끄세요.

## 데이터베이스

로컬 MySQL은 3307 포트에서 따로 실행되며 예전 DB와 관련이 없습니다. 예전 DB의 접속 정보는 `.env`에 넣지 마세요.

표는 마이그레이션으로만 바꿉니다. `synchronize`는 켜지 않습니다.

1. 엔티티를 고치고 `api/src/database/database-options.ts`의 `entities`에 넣습니다.
2. `npm run migration:generate -w api -- src/database/migrations/이름`을 실행합니다.
3. 만들어진 파일을 확인하고 같은 파일의 `migrations`에 넣습니다.
4. `npm run db:migrate`로 적용합니다.

## 로그인과 권한

API는 기본적으로 로그인이 필요합니다. 누구나 볼 API에는 `@Public()`을, 관리자 API에는 컨트롤러 클래스에 `@Roles('admin')`을 붙입니다. 관리자는 `ADMIN_EMAILS`로 정하며, 바꾼 값은 서버를 다시 켜고 해당 사용자가 다시 로그인할 때 반영됩니다.

## 확인하기

```sh
npm run lint
npm run typecheck
npm test
npm run build
```

API 테스트는 `npm run db:up`으로 켠 MySQL을 씁니다. `climbing_test` DB를 매번 지우고 다시 만들며, 이름이 `_test`로 끝나지 않는 DB에서는 실행을 거부합니다.
