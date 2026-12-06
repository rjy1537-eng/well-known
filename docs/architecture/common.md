# 공통 AI·에이전트 설정

스택과 관계없이 모든 신규 프로젝트에 같은 형태로 넣는 설정이다. 스택에 따라 달라지는 부분(명령어, 스택 스킬, guard 도구, okf 감시 경로)은 `<스택 탭>`으로 표시했고 각 스택 탭에서 채운다.

## 저장소 안 AI 설정 파일

```text
<project-root>/
├── AGENTS.md                  # 공통 지침 본문 (Claude Code가 읽음)
├── CLAUDE.md                  # "@AGENTS.md" 한 줄
├── DESIGN.md                  # UI가 있는 스택만
├── .gitattributes             # *.sh text eol=lf
├── .claude/
│   ├── settings.json          # graphify PreToolUse + okf Stop 훅
│   ├── hooks/okf-stale.sh
│   ├── rules/                 # paths 스코프 규칙 (okf.md + <스택 탭>)
│   ├── agents/                # okf-auditor + <스택 탭>의 리뷰어
│   └── skills/                # okf-ingest 본체 + 외부 스킬 링크
├── .agents/skills/            # 외부 스킬 본체
├── skills-lock.json
├── .github/workflows/pr-agent.yml
├── okf/                       # index.md, log.md, concept 파일, screens/, conventions/
└── docs/
    ├── architecture/          # 이 문서에서 내보낸 common.md + <stack>.md
    ├── raw/README.md
    ├── mockup/                # HTML 목업 + _check.py (okf-from-mockup 입력)
    ├── coding-conventions.md, system-architecture.md, development-guide.md, agent-teams-guide.md
    ├── 01-plan/features/  02-design/features/  03-analysis/
    └── superpowers/{specs,plans}/
```

`.gitignore`에는 `graphify-out/`, `.worktrees/`, `.claude/worktrees/`, `.env*`(단 `!.env.example`)를 넣는다. `okf/`는 커밋한다.

## 지식 계층: graphify · okf · docs

graphify는 코드 구조(기계가 만듦), okf는 확인된 사실과 결정(사람이 검토), docs는 작업 한 건의 산출물을 담는다.

&#91;embedded content: 지식 계층 · 입력 3개, 저장소 2개\]

| 계층 | 담는 것 | 누가 · 언제 갱신 | 커밋 |
| --- | --- | --- | --- |
| `graphify-out/` | 모듈 관계, god node, 커뮤니티 구조 | `graphify update .` — 코드 수정 후 | 아니오 |
| `okf/` | 스택, 인증·권한 흐름, 화면별 상태, 이름 규칙, 결정과 근거 ID | 코드 변경 시 Claude(Stop 훅 감시), 회의록은 `/okf-ingest` | 예 |
| `docs/01~03`, `superpowers/` | 기능 하나의 plan → design → analysis | 기능 작업 시작·종료 | 예 |
| `docs/raw/` | 회의록·기획서 원문 | 사람이 넣는다 | 예 |

1. 작업이 끝난 계획 문서의 결론은 okf로 옮긴다. "지금 시스템이 어떤가"는 okf만 답한다.
2. okf `sources`에는 코드 경로만 넣는다. 원자료·계획 문서는 본문 "근거:" 줄로 적는다.
3. graphify 산출물은 okf에 복사하지 않는다.

## 진입점: CLAUDE.md → AGENTS.md

규칙 본문은 `AGENTS.md` 하나에, `CLAUDE.md`는 `@AGENTS.md` 한 줄이다. 긴 규칙은 `.claude/rules/`에 `paths` 스코프로 나눠 해당 파일을 만질 때만 로드되게 한다.

```markdown
# <프로젝트 이름>

<스택 탭: 프레임워크 경고 블록 (예: Next 문서 우선 읽기)>

## Memo
- 코드 작성시 @docs/coding-conventions.md 를 참조한다.
- 모든 답변과 추론은 한국어로 작성한다.
- task가 끝나면 서브 에이전트로 lint · 타입 체크 · test(guard) · build 를 수행한다.
- 에이전트 팀은 @docs/agent-teams-guide.md 를 참조한다.
- 코드 수정 후 필요하면 AGENTS.md, README.md 를 갱신하고 `graphify update .` 를 실행한다.

## okf/
`okf/`는 OKF v0.2 지식 번들이다. 고친 파일이 어떤 concept의 `sources[].resource`에 있으면
그 concept 본문과 `generated.at`을 고치고 `okf/log.md`에 한 줄 남긴다. 없으면 건드리지 않는다.
회의록·기획서는 `docs/raw/`에 넣고 `/okf-ingest` 를 실행한다.
기능 작업이 끝나면 docs/01-plan · 03-analysis 의 결론을 해당 concept 에 옮긴다.

## 네이밍
@okf/conventions/naming.md

## <도메인 규칙 이름> (스택 탭)
<한 문장 원칙> — guard 테스트가 확인한다. 허용 목록을 늘리면 그 줄에 이유를 적는다.

## Commands / Architecture / Key Conventions (스택 탭)

## Git Commit Message
type(영어: feat, fix, refactor, style, docs, chore, test) + 한국어 subject 50자 이내.

## 워크트리
(아래 「개발·리뷰 흐름」)

## graphify
- 구조 질문은 graphify-out/GRAPH_REPORT.md 를 먼저 읽는다.
- 코드 수정 후 `graphify update .`
```

## okf 지식 번들

OKF v0.2는 "이 시스템에 대해 확인된 사실"을 Markdown concept 파일 묶음으로 보관한다. 파일 원문 템플릿(index, Application, Screen, Area, log)은 참조 R2(Whale AI 셋업 키트) 4절을 그대로 복사한다.

| type | 담는 것 | 근거 | 스택과의 관계 |
| --- | --- | --- | --- |
| Application | 스택, 폴더 구조, 공통 길목, 인증·권한 흐름 | 코드 (`sources`로 감시) | 감시 경로는 스택 탭 「8. okf 초기 concept」 |
| Screen | 구현한 화면 하나: 데이터 출처, 빠진 것, 다음 작업 | 화면 코드 | UI가 있는 스택만 |
| Convention | 여러 저장소가 함께 지키는 규칙 (네이밍 등) | `docs/raw/` 원자료 | 공통 |
| Area | 업무 영역의 화면 목록·정책·보류 쟁점 | HTML 목업 | 목업 영역마다 하나 |

### .claude/rules/okf.md

```markdown
---
paths:
  - "okf/**"
---
### okf 파일 규칙
- type: Application | Screen | Convention (목업을 쓰면 Area)
- sources[].resource 는 concept 파일 기준 상대경로, 코드 경로만 넣는다.
  거의 모든 작업이 건드리는 폴더(예: src/lib 전체)는 넣지 않는다.
- generated.at 은 date -u +%Y-%m-%dT%H:%M:%SZ
- 줄마다 근거 ID(이슈·Redmine 번호, 결정자·날짜)를 단다.
- log.md 는 최신 날짜가 위, 한 변경 = 한 줄. 1,000줄이 넘으면 log-YYYY-QN.md 로 떼어 낸다.
- 새 concept 은 사용자 승인 후 만든다.
```

## 훅

두 훅은 이벤트가 달라 한 파일에 나란히 둔다. 둘 다 git과 셸만 쓰므로 스택과 관계없이 동작한다.

```json
{
  "hooks": {
    "PreToolUse": [
      { "matcher": "Bash",
        "hooks": [ { "type": "command", "command": "<참조 R1의 graphify 명령 그대로>" } ] }
    ],
    "Stop": [
      { "hooks": [ {
          "type": "command",
          "command": "[ ! -x \"${CLAUDE_PROJECT_DIR}/.claude/hooks/okf-stale.sh\" ] || \"${CLAUDE_PROJECT_DIR}/.claude/hooks/okf-stale.sh\"",
          "timeout": 10,
          "statusMessage": "okf 신선도 확인"
      } ] }
    ]
  }
}
```

- `okf-stale.sh`는 참조 R2의 **개선판**을 쓴다. 하위 폴더 concept(`okf/screens/*.md`)도 감시한다.
- 필요한 도구: bash, git, jq, GNU realpath, python3(graphify 훅). Windows는 `winget install jqlang.jq`.
- 실행 비트: `git update-index --chmod=+x .claude/hooks/okf-stale.sh`. 빠지면 훅이 조용히 안 돈다.
- Codex는 쓰지 않는다. `.codex/` 폴더와 Codex 전용 훅·설정은 만들지 않는다.

## 공통 스킬

스택 전용 스킬은 각 스택 탭 「7. 외부 스킬」에 있다.

| 스킬 | 출처 | 적용 |
| --- | --- | --- |
| `okf-ingest` | 참조 R2 (직접 작성) | 필수 — `.claude/skills/`에 본체를 직접 둔다 |
| `grill-me` | mattpocock/skills | 필수 — 계획 검증 인터뷰 |
| `okf-from-mockup` | 참조 R2 | 필수 — HTML 목업의 확정 쟁점을 okf로 옮긴다 |

외부 스킬은 `.agents/skills/`에 받고 `.claude/skills/`에 심볼릭 링크를 건다. 출처·해시는 `skills-lock.json`에 남는다. Windows에서 링크가 텍스트 파일로 풀리면 `git config core.symlinks true` 후 다시 체크아웃하거나 복사한다.

## 공통 에이전트

전역(`~/.claude/agents/`)에 기대지 않는다. 팀원 PC에는 없을 수 있다. 필요한 것만 저장소 `.claude/agents/`에 둔다.

| 에이전트 | tools | model | 하는 일 |
| --- | --- | --- | --- |
| `okf-auditor` | Read, Glob, Grep | sonnet | concept 서술과 실제 코드를 대조해 concept · 서술 · 실제 · 파일:줄 표로 보고. 고치지 않는다 |
| `<스택>-reviewer` | Read, Glob, Grep | sonnet | 스택 탭의 도메인 규칙 점검 (예: Next.js의 `rbac-reviewer`) |

## guard 테스트 원칙

AGENTS.md 규칙 중 어기면 사고가 나는 것은 코드 분석 테스트로 만들어 빌드 전에 실패하게 한다.

- 규칙마다 ID(G1, G2 …)를 붙이고 AGENTS.md의 해당 절에 "어느 테스트가 확인하는가"를 적는다.
- 허용 목록은 줄마다 이유 주석을 단다. 이유 없는 예외는 리뷰에서 거절한다.
- 도구는 스택마다 다르다(TypeScript 컴파일러 API, ArchUnit 등). 스택 탭 「9. guard 테스트」에 적는다.
- CI(Jenkins)에서는 이미지 빌드 전에 돌린다.

## 개발·리뷰 흐름

1. 계획: `docs/01-plan/features/<feature>.plan.md` — 근거(Redmine 번호, 결정자·날짜), 고칠 파일, 검증 방법. 큰 기능은 superpowers brainstorming → writing-plans.
2. 구현: 스택 탭 「3. 레이어별 구현 패턴」의 새 기능 추가 순서.
3. okf: sources에 걸린 파일을 고쳤으면 해당 concept과 `log.md` 갱신(잊으면 Stop 훅이 되돌린다).
4. 검증(서브 에이전트): lint → 타입 체크 → guard test → build, 오류 0.
5. 자체 리뷰: `superpowers:requesting-code-review` + 스택 리뷰어 에이전트.
6. 커밋·PR: `feature/<topic>` → `development`.
7. PR-Agent 자동 리뷰(Anthropic 키, `claude-opus-5-5`, 한국어). 반복 지적은 해당 `.claude/rules/` 파일에 누적한다.
8. 정리: 계획 문서의 결론을 okf로 옮기고 `graphify update .`.

### 워크트리

- Orca·Claude Code가 만드는 워크트리는 도구가 정한 위치를 따른다.
- 손으로 만들 때는 `C:\workspace\.<팀>-worktrees\<프로젝트>\<워크트리>`, 워크트리는 관광 명소, 브랜치는 포켓몬 이름.
- 분기 기준은 `development`. 만든 직후 `.env*`를 복사한다.

## 주의할 점

| 문제 | 대처 |
| --- | --- |
| Windows에서 만든 `.sh`에 실행 비트가 없어 훅이 안 돈다 | `git update-index --chmod=+x` |
| `bash\r: not found` | `.gitattributes`에 `*.sh text eol=lf` |
| 심볼릭 링크가 경로 문자열 파일로 풀린다 | `core.symlinks true` + 개발자 모드, 안 되면 복사 |
| sources에 자주 바뀌는 폴더를 넣어 매 턴 훅이 막는다 | 코드 파일 단위로만 넣는다 |
| log.md·DESIGN.md가 커져 컨텍스트를 많이 쓴다 | log는 분기별로 떼고, DESIGN.md는 원칙·토큰만 |
| 전역 규칙(SuperClaude 등)과 충돌 | 프로젝트에서 지켜야 할 것은 AGENTS.md에 쓴다 |
