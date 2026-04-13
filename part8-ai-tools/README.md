# PART 8. AI 도구로 개발 생산성 높이기

## Claude Code 설치 (윈도우 기준)

```powershell
# PowerShell에서 실행
npm install -g @anthropic-ai/claude-code

# 인증 (브라우저가 열림)
claude
```

> ⚠️ 실행 정책 오류 시: `Set-ExecutionPolicy -ExecutionPolicy RemoteSigned -Scope CurrentUser`

---

## 이 폴더의 파일 설명

| 파일 | 설명 |
|------|------|
| `prompts.md` | Claude Code / ChatGPT 에 사용할 검증된 프롬프트 모음 |
| `ai-refactor-before.js` | AI 리팩토링 전 예제 코드 |
| `ai-refactor-after.js` | AI 리팩토링 후 예제 코드 |
| `ai-test-example.js` | AI가 생성한 Jest 테스트 예시 |

---

## GitHub Copilot 단축키 (VS Code)

| 단축키 | 동작 |
|--------|------|
| `Tab` | 제안 수락 |
| `Esc` | 제안 거절 |
| `Alt + ]` | 다음 제안 보기 |
| `Alt + [` | 이전 제안 보기 |
| `Ctrl + Enter` | 전체 제안 목록 보기 |
