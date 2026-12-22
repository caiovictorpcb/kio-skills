import sys, json, re
from urllib.parse import urlsplit

# Exact-match safe hosts and suffix/prefix rules — no substring matching.
_SAFE_HOSTS = {'localhost', '127.0.0.1', '0.0.0.0'}
_SAFE_SUFFIXES = ('.local', '.test', '.mock', '.staging', '.sandbox')
_SAFE_PREFIXES = ('test.', 'mock.', 'staging.', 'sandbox.')

def _is_safe(host):
    if not host:
        return False
    h = host.lower()
    return (
        h in _SAFE_HOSTS
        or h.endswith(_SAFE_SUFFIXES)
        or any(h.startswith(p) for p in _SAFE_PREFIXES)
    )

inp = json.load(sys.stdin)
tool = inp.get("tool_name", "")
if tool in ("Bash", "PowerShell"):
    cmd = inp.get("tool_input", {}).get("command", "")
    # Only intercept explicit HTTP client invocations (curl, wget and the PowerShell ones).
    # npm/git/pip/npx manage their own networking and are not blocked.
    if re.search(r'\b(curl|wget|Invoke-WebRequest|Invoke-RestMethod|iwr|irm)\b', cmd, re.I):
        # Check ALL URLs in the command — block if any one is unsafe.
        for raw_url in re.findall(r'https?://\S+', cmd, re.I):
            try:
                # urlsplit discards userinfo and lowercases the hostname,
                # preventing sandbox@evil.com-style bypass.
                host = urlsplit(raw_url).hostname
            except Exception:
                host = None
            if not _is_safe(host):
                print(json.dumps({
                    "decision": "block",
                    "reason": f"[pipeline] Chamada a API de produção bloqueada: {host} — pergunte a um humano antes de seguir"
                }))
                break
sys.exit(0)
