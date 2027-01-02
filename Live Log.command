#!/bin/bash
# Double-click to open the live log. Starts it first if it isn't running.
cd "$(dirname "$0")" || exit 1
export PATH="/opt/homebrew/bin:/usr/local/bin:$PATH"
URL=http://localhost:8799
if curl -s -o /dev/null --max-time 5 "$URL"; then open "$URL"; echo "The live log is already running. You can close this window."; exit 0; fi
(for i in 1 2 3 4 5 6 7 8 9 10; do curl -s -o /dev/null "$URL" && open "$URL" && break; sleep 0.5; done) &
echo "Keep this window open while you use the live log."
exec node Plan/collab/log/live-log.mjs
