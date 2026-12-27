# 굿데이택시 화면

승객과 기사가 쓰는 웹앱이다. React와 TypeScript로 만들고 Vite로 빌드한다.

## 실행

Node.js 24.15 이상이 필요하다. 로그인하려면 게이트웨이와 서버들이 켜져 있어야 한다.

```
npm ci
npm run dev
```

`http://localhost:5173`에서 열린다. `/api` 요청은 `http://localhost:8080`의 게이트웨이로 넘어간다. 주소를 바꾸려면 `.env.example`을 `.env`로 복사해 `API_PROXY_TARGET`을 고친다.

## 명령

| 명령 | 하는 일 |
|---|---|
| `npm run check` | 타입, 규칙, 테스트, 빌드, 빌드 결과를 차례로 검사한다 |
| `npm run build` | `dist`에 빌드한다 |
| `npm run build:web` | 웹 서버용으로 빌드하고 결과를 검사한다 |
| `npm run deploy:gateway` | 게이트웨이용으로 빌드해 `static/app`에 복사한다. 게이트웨이를 빌드하기 전에 실행한다 |

게이트웨이에 복사한 화면은 `/app/index.html`에서 열린다.

## 웹 서버로 배포

`deploy`에 nginx 설정과 이미지가 있다. 화면을 제공하고 `/api`만 게이트웨이로 넘긴다. 관리자 화면과 내부 주소는 밖에서 열리지 않는다.

```
docker build -f deploy/Dockerfile --build-arg VITE_TOSS_CLIENT_KEY=클라이언트키 -t gooddaytaxi-web .
docker run -p 80:8080 -e GATEWAY_URL=http://게이트웨이주소:8080 -e TRUSTED_PROXY=로드밸런서주소범위 gooddaytaxi-web
```

- 게이트웨이는 환경 변수 `AUTH_RATE_LIMIT_TRUSTED_PROXIES=1`로 켠다. 그래야 로그인 횟수를 웹 서버가 아니라 사용자의 IP마다 센다.
- 게이트웨이와 서비스 포트는 밖에 열지 않는다.
- HTTPS는 앞에 있는 로드 밸런서가 맡는다.
- 화면을 되돌리려면 이전 이미지를 다시 실행한다.

## 레포를 나눌 때

이 폴더는 바깥 파일을 쓰지 않는다. 폴더만 떼어 내도 검사와 빌드가 된다. 기존 레포의 최상위 폴더에서 실행한다.

```
git subtree split --prefix=frontend -b frontend-only
git push 새레포주소 frontend-only:main
```

나눈 뒤에는 이 폴더의 `.github/workflows/ci.yml`이 검사를 맡는다. `scripts/copy-to-gateway.mjs`, `.env.gateway`, `deploy:gateway` 명령은 지운다. 기존 레포에서는 `frontend`와 `.github/workflows/frontend-ci.yml`을 지운다.

## 구조

부르는 방향은 `app`, `pages`, `flows`, `features`, `shared` 순으로 한쪽뿐이다. 어기면 `npm run lint`가 실패한다.

| 바꾸려는 것 | 파일 |
|---|---|
| 토큰 보관과 삭제 | `src/features/auth/session.ts` |
| 모든 API 요청과 오류 처리 | `src/shared/api/client.ts` |
| 화면별 접근 역할 | `src/app/routes.tsx` |
| 불러올 수 있는 외부 주소 (CSP) | `csp.ts` |
| 색과 글자 크기 | `src/shared/theme/tokens.css` |

## 라이브러리 추가

`.npmrc`가 나온 지 7일이 안 된 버전과 설치 스크립트를 막는다. 급한 보안 수정이 아니면 이 설정을 바꾸지 않는다.
