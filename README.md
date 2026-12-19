# Snow Pang: Last Tower

## 로컬 실행

Node.js 22 이상에서 다음 명령을 실행하고 http://localhost:3000 을 엽니다.

```sh
npm ci
npm run dev
```

## 배포

```sh
npm ci
npm run build
npm start
```

Node.js 서비스 하나로 배포합니다. 기본 포트는 3000이며 플랫폼에서 지정한 `PORT`를 지원합니다. WebSocket을 전달하는 인스턴스 하나를 사용하세요. 상태 확인 경로는 `/healthz`입니다. 배포 URL을 공유하면 같은 게임방에 접속합니다.
