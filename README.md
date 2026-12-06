# DLPR-Fundamental.github.io (Frontend)

**DLPR-Fundamental**의 공식 Wiki(`/wiki/`) 및 Engineering Blog(`/blog/`)를 렌더링하고 GitHub Pages(`https://dlpr-fundamental.github.io/`)에 배포하는 **Docusaurus v3 Frontend 저장소**입니다.

> **중요: 이 저장소에는 마크다운 콘텐츠를 직접 커밋하지 않습니다.**  
> 모든 Wiki 문서와 블로그 포스트 원본은 Backend 저장소인 **[DLPR-Wiki](https://github.com/DLPR-Fundamental/DLPR-Wiki)**에서 관리하며, 이 저장소는 빌드 시점에 `DLPR-Wiki`의 `wiki/`·`blog/`만 가져와 정적 사이트로 렌더링합니다.

---

## 로컬 개발 & 통합 프리뷰

`DLPR-Wiki` 저장소를 이 저장소와 같은 상위 폴더(`../DLPR-Wiki`)에 둔 상태에서 실행합니다.

```bash
# 1. 의존성 설치
npm install

# 2. DLPR-Wiki 동기화 + 로컬 개발 서버 실행 (http://localhost:3000/)
npm run dev

# 3. 전체 검증 (동기화 + TypeScript 타입체크 + 프로덕션 빌드 & 링크 검사)
npm run check
```

다른 경로의 `DLPR-Wiki`를 참조하려면 `WIKI_PATH` 환경 변수를 지정하세요:

```bash
WIKI_PATH=/path/to/DLPR-Wiki npm run check
```

---

## `scripts/sync-content.mjs`가 하는 일

1. `DLPR-Wiki/wiki/` → `./docs/`, `DLPR-Wiki/blog/` → `./blog/`로 복사 (`raw/`, `templates/` 제외, `.gitignore`로 커밋 차단)
2. `blog/` 내부의 `../wiki/...md` 상대 링크를 Docusaurus 라우트(`/wiki/...`)로 자동 변환
3. AI 에이전트 소비용 `static/llms.txt` 및 `static/llms-full.txt` 생성

---

## GitHub 최초 1회 설정 가이드

1. GitHub `DLPR-Fundamental` 조직에 **Public** 저장소 `DLPR-Fundamental.github.io` 생성 후 코드 푸시 (`DLPR-Wiki`가 먼저 푸시되어 있어야 함).
2. 저장소 **Settings → Pages → Build and deployment → Source**를 **`GitHub Actions`**로 선택.
3. *(선택, 즉시 반영용)* `DLPR-Fundamental.github.io`에 대해 `Contents: Read and write` 권한을 가진 Fine-grained PAT를 발급해 `DLPR-Wiki` 저장소 Secret `FRONTEND_DISPATCH_TOKEN`으로 등록하면 `DLPR-Wiki` 머지 즉시 자동 배포됩니다. *(미등록 상태여도 매일 1회 `schedule`과 수동 `workflow_dispatch`로 배포 가능)*
