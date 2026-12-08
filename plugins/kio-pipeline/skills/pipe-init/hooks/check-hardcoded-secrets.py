import sys, json, re

inp = json.load(sys.stdin)
tool = inp.get("tool_name", "")
if tool in ["Write", "Edit"]:
    content = (
        inp.get("tool_input", {}).get("new_string", "") or
        inp.get("tool_input", {}).get("content", "")
    )
    patterns = [
        r'(api[_-]?key|apikey)\s*[=:]\s*["\'][a-zA-Z0-9_\-]{16,}["\']',
        r'(secret|password|passwd)\s*[=:]\s*["\'][^\s"\']{8,}["\']',
        r'sk-[a-zA-Z0-9]{20,}',
        r'AKIA[0-9A-Z]{16}',
        r'ghp_[a-zA-Z0-9]{36}',
        r'xoxb-[0-9]+-[a-zA-Z0-9]+',
    ]
    for p in patterns:
        if re.search(p, content, re.I):
            print(json.dumps({
                "decision": "block",
                "reason": "[pipeline] Credencial no código bloqueada — remova antes de gravar e use variáveis de ambiente."
            }))
            sys.exit(0)
sys.exit(0)
