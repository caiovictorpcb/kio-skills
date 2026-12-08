import sys, json, re

inp = json.load(sys.stdin)
tool = inp.get("tool_name", "")
if tool in ["Write", "Edit"]:
    path = inp.get("tool_input", {}).get("file_path", "")
    if re.search(r'(^|[/\\])\.env($|\.)', path) or \
       re.search(r'(secrets?|credentials?)(\.(json|yml|yaml|txt|env))?$', path, re.I):
        print(json.dumps({
            "decision": "block",
            "reason": f"[pipeline] Escrita em arquivo de segredos/.env bloqueada: {path} — pergunte a um humano antes de seguir"
        }))
sys.exit(0)
