import sys, json, re

inp = json.load(sys.stdin)
tool = inp.get("tool_name", "")
if tool in ["Write", "Edit"]:
    path = inp.get("tool_input", {}).get("file_path", "")
    if re.search(r'[/\\](auth|authentication|authorization)[/\\]', path, re.I) or \
       re.search(r'[/\\]middleware[/\\].*?(session|token|jwt|oauth)', path, re.I) or \
       re.search(r'[/\\](session|jwt|oauth|passport)[/\\]', path, re.I):
        print(json.dumps({
            "decision": "block",
            "reason": f"[pipeline] Alteração em arquivo de autenticação bloqueada: {path} — pergunte a um humano antes de seguir"
        }))
sys.exit(0)
