#!/bin/zsh
set -eu
cd "${0:A:h}"
export PATH="$HOME/.local/bin:/opt/homebrew/bin:/usr/local/bin:$PATH"
url='http://127.0.0.1:47813/'
if ! command -v node >/dev/null 2>&1; then
  echo '需要 Node.js 18 或以上版本。仍可双击 3D 营地 HTML 玩单机版。'
  exit 1
fi
if /usr/bin/curl --noproxy '*' --silent --fail --max-time 2 "${url}api/observe" | /usr/bin/grep -q '"world":"camp03"'; then
  echo '已找到本机营地。请保留最早的启动窗口。'
  /usr/bin/open "$url"
  exit 0
fi
node 月球营地/camp.cjs serve &
camp_pid=$!
trap 'kill "$camp_pid" 2>/dev/null || true' EXIT
for attempt in {1..40}; do
  if ! kill -0 "$camp_pid" 2>/dev/null; then echo '启动未完成，请检查端口 47813。'; exit 1; fi
  if /usr/bin/curl --noproxy '*' --silent --fail --max-time 1 "${url}api/observe" | /usr/bin/grep -q '"world":"camp03"'; then
    echo '保留这个窗口即可继续玩，按 Control+C 停止本次服务。'
    /usr/bin/open "$url"
    wait "$camp_pid"
    exit 0
  fi
  sleep 0.2
done
echo '未能在本机打开营地。'
exit 1
