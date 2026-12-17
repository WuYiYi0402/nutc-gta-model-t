#!/bin/zsh
set -eu
game="${0:A:h}/index.html"
if [[ -d "/Applications/Google Chrome.app" ]]; then
    /usr/bin/open -a "Google Chrome" "$game"
else
    /usr/bin/open "$game"
fi
