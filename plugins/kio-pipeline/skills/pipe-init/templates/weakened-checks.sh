#!/bin/sh
# Lista as checagens enfraquecidas que esta branch acrescentou: skip/foco de teste, escapes de tipo, supressões de lint.
# Uso: .githooks/weakened-checks.sh [branch-base]
# Imprime arquivo:linha: texto por linha acrescentada. Sai 1 se houver alguma, 0 se não, 2 em erro. Nunca bloqueia sozinho.
set -u
base=${1:-}
if [ -z "$base" ]; then
  base=$(git symbolic-ref --quiet --short refs/remotes/origin/HEAD 2>/dev/null | sed 's|^origin/||')
fi
if [ -z "$base" ]; then
  for b in main master; do
    if git rev-parse --verify --quiet "$b" >/dev/null; then base=$b; break; fi
  done
fi
if [ -z "$base" ]; then echo "weakened-checks: nenhuma branch base encontrada; passe-a como argumento" >&2; exit 2; fi
fork=$(git merge-base "$base" HEAD) || { echo "weakened-checks: sem merge base com $base" >&2; exit 2; }

git diff -U0 --no-color "$fork" HEAD -- . ':!.githooks/weakened-checks.sh' | awk '
  /^\+\+\+ / { file = substr($0, 7); next }
  /^@@/ { split($3, a, ","); line = substr(a[1], 2) + 0; next }
  /^\+/ {
    text = substr($0, 2)
    if (text ~ /\.(skip|only)([^A-Za-z0-9_]|$)/ || text ~ /(^|[^A-Za-z0-9_])as any([^A-Za-z0-9_]|$)/ ||
        text ~ /eslint-disable/ || text ~ /@ts-ignore/) {
      print file ":" line ": " text; hits++
    }
    line++
  }
  END { exit hits > 0 ? 1 : 0 }
'
