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
