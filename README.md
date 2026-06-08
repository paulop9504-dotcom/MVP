# MVP

**Rimvio와 완전히 별개**인 초소형 앱입니다.

## 포함 기능 (이 두 가지만)

1. **카톡 스타일 프로필 친구추가** — ID·전화·이메일로 찾기 → 프로필 카드 → 1탭 추가
2. **한 화면 @ 호출어 사이클** — 입력 → 인라인 응답 → 다음 @까지 끊김 없이 같은 화면

## 제외 (의도적으로 없음)

- Feed, Globe, 오케스트레이터, 링크 수집, 경험 검색
- Rimvio 코드·패키지·import

## 실행

```bash
cd mvp
npm install
cp .env.example .env.local
# GITHUB_CLIENT_ID, GITHUB_CLIENT_SECRET, GITHUB_DEFAULT_REPO 채우기
npm run dev -- -p 3001
```

http://localhost:3001

### GitHub OAuth 설정

1. [GitHub Developer Settings](https://github.com/settings/developers) → **OAuth App** 생성
2. **Authorization callback URL**: `http://localhost:3001/api/auth/github/callback`
3. `.env.local`에 Client ID / Secret / 기본 레포(`owner/repo`) 입력
4. 앱에서 **GitHub 연결** → 이슈 카드 **GitHub 이슈 생성** → 실제 레포에 Issue 생성

## 데모 연락처

| 입력 | 이름 |
|------|------|
| `sypark` | 박서연 |
| `minsu` | 김민수 |
| `jiyeon` | 이지연 |
| `010-2222-3333` | 김민수 |
| `friend@gmail.com` | 이지연 |

## 호출어

| 호출어 | 동작 |
|--------|------|
| `@설명서` | 호출어 목록 (탭하면 입력창에 채움) |
| `@친추 {연락처}` | 프로필 미리보기 + 친구 추가 |
