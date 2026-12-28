#!/bin/sh
# Mac ve Linux: ./test.sh
cd "$(dirname "$0")" || exit 1
A="http://localhost:8000/?test"
echo "Yeniköy açılıyor: $A   Kapatmak için Ctrl+C"
(sleep 1; open "$A" 2>/dev/null || xdg-open "$A" 2>/dev/null) &
if command -v php >/dev/null; then PHP_CLI_SERVER_WORKERS=4 exec php -S localhost:8000; else exec python3 -m http.server 8000; fi
