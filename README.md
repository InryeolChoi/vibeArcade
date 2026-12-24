# Snow Pang: Last Tower

**스노우팡: 마지막 첨탑**은 최대 6명이 설원 한가운데 있는 얼음 첨탑을 지키는 실시간 협동 디펜스 게임입니다. 눈덩이는 설치한 자리에서 1.5초 뒤에 터집니다. 눈사람들이 모일 길목을 미리 노려 한 번에 여러 마리를 처치하세요.

**[게임 바로 시작하기](https://vibearcade-production.up.railway.app/)** · [플레이 영상 전체 보기](Idea/SnowPangPlay.mp4?raw=true) · [Keynote 발표 자료 다운로드](Idea/Intro%20-%20SnowPang.key?raw=true)

## 4인 플레이 영상

[![네 명의 수비대가 지진과 눈보라를 피해 눈덩이로 첨탑을 지키는 장면](Idea/gameplay.gif)](Idea/SnowPangPlay.mp4?raw=true)

위 장면을 클릭하면 22초 분량의 전체 영상(MP4)을 열 수 있습니다.

## 플레이 방법

닉네임을 입력하면 공용 게임방에 참여합니다. 혼자 시작하거나 초대 링크를 공유하고 팀 채팅으로 방어할 방향을 정하세요.

| 조작 | PC | 모바일 |
| --- | --- | --- |
| 이동 | WASD 또는 방향키 | 왼쪽 방향 패드 |
| 눈덩이 설치 | 스페이스바 | 오른쪽 눈꽃 버튼 |

첫 참가자가 팀장을 맡아 난이도를 상·중·하 중에서 고릅니다. 대기실에서 눈보라와 지진도 각각 켤 수 있습니다. 눈보라 속에서는 이동 속도가 절반으로 줄고, 지진으로 생긴 균열 위에서는 잠시 눈덩이를 설치할 수 없습니다.

첨탑 체력이 0이 되면 생존 시간과 처치 순위, MVP를 확인할 수 있습니다. 한 판을 마칠 때마다 각자 폭발 반경, 설치 대기 시간, 이동 속도 중 하나를 강화해 다음 판에 도전하세요.

## Keynote 발표 자료

[![스노우팡 마지막 첨탑 발표 자료 표지](Idea/keynote-cover.jpg)](Idea/Intro%20-%20SnowPang.key?raw=true)

[Keynote 원본 다운로드](Idea/Intro%20-%20SnowPang.key?raw=true) · 총 7장으로, 3번째 슬라이드에 플레이 영상이 들어 있습니다.

## 기술 구성

브라우저는 TypeScript와 HTML Canvas로 설원과 캐릭터를 그립니다. Node.js 서버가 몬스터 이동, 눈덩이 폭발, 첨탑 피해와 점수를 판정하고 Socket.IO의 WebSocket 연결로 참가자에게 같은 경기 상태를 전송합니다.

## 로컬 실행

Node.js 22 이상에서 다음 명령을 실행하고 http://localhost:3000 을 엽니다.

```sh
npm ci
npm run dev
```

## Mac 와이파이 시연

`npm run build` 후 `npm run wifi`를 실행합니다. Mac에서 http://localhost:3000 을 열고 대기실에서 초대 링크를 복사하세요. en0의 IPv4 서브넷과 로컬 연결만 허용합니다. 와이파이를 바꾸면 서버를 다시 실행하세요.

## 배포

```sh
npm ci
npm run build
npm start
```

Node.js 서비스 하나로 배포합니다. 기본 포트는 3000이며 플랫폼에서 지정한 `PORT`를 지원합니다. WebSocket을 전달하는 인스턴스 하나를 사용하세요. 상태 확인 경로는 `/healthz`입니다. 배포 URL을 공유하면 같은 게임방에 접속합니다.
