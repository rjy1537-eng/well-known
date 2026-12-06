#!/bin/bash
# Stop hook: okf/ 에 문서화된 파일이 바뀌었는데 okf/ 가 그대로면 Claude 에게 일을 돌려준다.
# 필요: bash, git, jq, GNU realpath (Windows Git Bash 에 포함. macOS 는 brew install coreutils)
cd "${CLAUDE_PROJECT_DIR:-.}" || exit 0
[ "$(jq -r '.stop_hook_active // false')" = true ] && exit 0

changed=$(git status --porcelain | awk '{print $NF}')
echo "$changed" | grep -q '^okf/' && exit 0

hits=""
while IFS= read -r f; do
  dir=$(dirname "$f")
  for r in $(sed -n 's/.*resource: *\(\.\.\/[^,} ]*\).*/\1/p' "$f"); do
    p=$(realpath -m --relative-to=. "$dir/$r")   # concept 위치 기준 → 저장소 기준
    # 접두사를 글자 그대로 비교한다 — grep "^$p" 는 [id] 같은 동적 라우트 경로를 정규식 문자 클래스로 읽어 놓쳤다.
    echo "$changed" | awk -v p="$p" 'index($0, p) == 1 { f = 1 } END { exit !f }' && hits="$hits $p"
  done
done < <(find okf -name '*.md')

hits=$(printf '%s\n' $hits | sort -u | tr '\n' ' ')
[ -z "${hits// }" ] && exit 0

jq -cn --arg f "${hits% }" '{
  decision: "block",
  reason: ("okf/ 가 갱신되지 않았다. 변경된 문서화 대상: " + $f + " — 해당 concept 본문과 generated.at 을 갱신하고 okf/log.md 에 한 줄 남겨라.")
}'
