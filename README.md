# 초보 개발자를 위한 Node.js 한 권으로 끝내기

> 저자: 안영준 | 디지털 콘텐츠 기획자 · IT 스페셜리스트  
> 출판사: published by rentify

이 저장소는 책의 모든 실습 예제와 미니 프로젝트 소스코드를 담고 있습니다.

---

## 📁 폴더 구조

```
nodejs-book-examples/
├── part1-setup/          # PART 1. 개발 환경 구축
├── part2-javascript/     # PART 2. JavaScript & Node.js 핵심 문법
├── part3-express/        # PART 3. 웹 서버 만들기 — Express.js
├── part4-database/       # PART 4. 데이터베이스 연동
├── part5-auth/           # PART 5. 인증과 보안
├── part6-blog-api/       # PART 6. 실전 프로젝트 — 미니 블로그 API
├── part7-deploy/         # PART 7. 배포하기
└── part8-ai-tools/       # PART 8. AI 도구 활용 (보너스)
```

---

## 🚀 빠른 시작

### 사전 준비
- Node.js 20 LTS 이상 설치 ([nodejs.org](https://nodejs.org))
- Git 설치 ([git-scm.com](https://git-scm.com))

### 클론 및 실행

```bash
git clone https://github.com/[저자명]/nodejs-book-examples.git
cd nodejs-book-examples

# 원하는 파트 폴더로 이동
cd part3-express
npm install
npm run dev
```

---

## 📚 파트별 안내

| 파트 | 주제 | 핵심 기술 |
|------|------|-----------|
| PART 1 | 개발 환경 구축 | Node.js, VS Code, Git |
| PART 2 | JS & Node.js 문법 | async/await, 모듈 시스템 |
| PART 3 | Express 웹 서버 | Express.js, REST API |
| PART 4 | 데이터베이스 | SQLite, MongoDB, Mongoose |
| PART 5 | 인증과 보안 | JWT, bcrypt, helmet |
| PART 6 | 실전 프로젝트 | 미니 블로그 API (완성본) |
| PART 7 | 배포 | Railway, PM2 |
| PART 8 | AI 도구 | Claude Code, GitHub Copilot |

---

## ⚙️ 공통 환경변수

각 파트 폴더에 `.env.example` 파일이 있습니다.  
`.env.example`을 복사해 `.env`로 이름을 바꾼 뒤 값을 채워주세요.

```bash
cp .env.example .env
```

---

## 🪟 윈도우 사용자 주의사항

PowerShell 실행 정책 오류가 발생하면:

```powershell
Set-ExecutionPolicy -ExecutionPolicy RemoteSigned -Scope CurrentUser
```

---

## 📄 라이선스

MIT License — 자유롭게 학습 및 활용 가능합니다.
