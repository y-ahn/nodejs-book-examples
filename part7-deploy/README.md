# PART 7. 배포하기

## Railway 배포 순서

1. [railway.app](https://railway.app) 에서 GitHub 계정으로 가입
2. **New Project → Deploy from GitHub repo** 선택
3. `part6-blog-api` 폴더(또는 저장소)를 선택
4. **Variables** 탭에서 환경변수 설정:
   ```
   PORT=3002
   JWT_SECRET=강력한_비밀키
   NODE_ENV=production
   ```
5. 자동 배포 완료 후 제공된 URL로 접속 확인

---

## Render 배포 순서

1. [render.com](https://render.com) 에서 GitHub 계정으로 가입
2. **New → Web Service** 선택
3. 저장소 연결 후 설정:
   - **Build Command:** `npm install`
   - **Start Command:** `node app.js`
4. Environment Variables 설정 후 배포

---

## PM2 사용법

서버에서 Node.js 프로세스를 안정적으로 운영할 때 사용합니다.

```bash
# 전역 설치
npm install -g pm2

# 서버 시작
pm2 start app.js --name blog-api

# 상태 확인
pm2 status

# 로그 확인
pm2 logs blog-api

# 재시작
pm2 restart blog-api

# 서버 재부팅 시 자동 시작 설정
pm2 startup
pm2 save
```

---

## ecosystem.config.js (PM2 설정 파일)

```bash
pm2 start ecosystem.config.js
```
