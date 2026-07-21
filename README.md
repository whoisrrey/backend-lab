# backend-lab

NestJS를 중심으로 백엔드의 기본기부터 데이터베이스, 인증, 캐시, 메시지 큐와 운영까지 단계적으로 실습하는 저장소입니다.

## 📌 목차

1. NestJS와 TypeScript 기본기
2. PostgreSQL과 ORM
3. 인증과 인가
4. 테스트 전략
5. Redis와 동시성
6. MongoDB와 데이터 모델링
7. 메시지 큐와 비동기 처리
8. Docker, CI/CD, 관측성과 배포

## Step 1: NestJS 기본기

현재 단계에서는 데이터베이스 대신 메모리에 게시글을 저장합니다. 먼저 NestJS의 요청 흐름과 각 계층의 책임에 집중합니다.

### 학습 목표

- Module, Controller, Provider(Service)의 역할 이해
- 의존성 주입을 이용한 객체 간 결합
- DTO와 `class-validator`를 이용한 입력 검증
- REST API의 상태 코드와 예외 처리
- Service 단위 테스트
- Query DTO를 이용한 검색과 정렬
- 실제 HTTP 요청을 이용한 E2E 테스트
- ConfigModule을 이용한 환경별 설정 관리
- Middleware를 이용한 HTTP 요청 로깅
- Guard를 이용한 API 접근 제어
- Interceptor와 Exception Filter를 이용한 응답 형식 통일

### 실행 방법

```bash
pnpm install
cp .env.example .env
pnpm start:dev
```

서버는 기본적으로 `http://localhost:3000/api`에서 실행됩니다.

### 환경변수

| Variable   | Value                                 | Default       | Description |
| ---------- | ------------------------------------- | ------------- | ----------- |
| `NODE_ENV` | `development`, `test`, `production`  | `development` | 실행 환경   |
| `PORT`     | `1`부터 `65535` 사이의 정수           | `3000`        | 서버 포트   |
| `ADMIN_API_KEY` | 16자 이상의 문자열              | `local-admin-key-1234` | 삭제 API 관리 키 |

애플리케이션 시작 시 환경변수를 검증합니다. 지원하지 않는 실행 환경이나 잘못된 포트를 설정하면 서버가 실행되지 않습니다.

### 요청 로그

모든 HTTP 응답이 완료되면 메서드, 경로, 상태 코드와 처리 시간을 기록합니다.

```text
GET /api/posts 200 2.4ms
POST /api/posts 201 1.1ms
```

쿼리 문자열과 요청 본문은 토큰이나 개인정보가 포함될 수 있어 기록하지 않습니다.

### 접근 제어

게시글 삭제 API는 `x-admin-key` 헤더가 필요합니다.

```bash
curl -X DELETE http://localhost:3000/api/posts/POST_ID \
  -H 'x-admin-key: local-admin-key-1234'
```

헤더가 없거나 설정된 `ADMIN_API_KEY`와 일치하지 않으면 `403 Forbidden`을 반환합니다. 운영 환경에서는 반드시 예측하기 어려운 값으로 변경해야 합니다.

### 응답 형식

성공 응답은 Interceptor를 통해 다음 구조로 반환합니다.

```json
{
  "data": {
    "id": "post-id",
    "title": "NestJS 시작"
  },
  "timestamp": "2026-07-21T12:00:00.000Z"
}
```

오류 응답은 Exception Filter를 통해 다음 구조로 반환합니다.

```json
{
  "statusCode": 404,
  "error": "Not Found",
  "message": "Post with id post-id was not found",
  "path": "/api/posts/post-id",
  "timestamp": "2026-07-21T12:00:00.000Z"
}
```

예상하지 못한 서버 오류는 내부 구현이나 민감한 오류 메시지를 외부에 노출하지 않습니다.

### API

| Method   | Endpoint         | Description      |
| -------- | ---------------- | ---------------- |
| `POST`   | `/api/posts`     | 게시글 생성      |
| `GET`    | `/api/posts`     | 게시글 목록 조회 |
| `GET`    | `/api/posts/:id` | 게시글 단건 조회 |
| `PATCH`  | `/api/posts/:id` | 게시글 수정      |
| `DELETE` | `/api/posts/:id` | 게시글 삭제      |

목록 API는 다음 쿼리를 지원합니다.

| Query     | Value               | Default  | Description               |
| --------- | ------------------- | -------- | ------------------------- |
| `keyword` | 문자열              | 없음     | 제목과 본문을 검색        |
| `sort`    | `latest`, `oldest`  | `latest` | 생성일을 기준으로 정렬    |

게시글 생성 예시:

```bash
curl -X POST http://localhost:3000/api/posts \
  -H 'Content-Type: application/json' \
  -d '{"title":"NestJS 시작","content":"첫 게시글입니다."}'
```

검색 및 정렬 예시:

```bash
curl 'http://localhost:3000/api/posts?keyword=nestjs&sort=latest'
```

### 실행 명령어

```bash
pnpm build
pnpm test
pnpm test:e2e
```
