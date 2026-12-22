import sys, json, re

inp = json.load(sys.stdin)
tool = inp.get("tool_name", "")
path = inp.get("tool_input", {}).get("file_path", "")
content = ""

if tool in ("Bash", "PowerShell"):
    content = inp.get("tool_input", {}).get("command", "")
elif tool in ["Write", "Edit"]:
    content = (
        inp.get("tool_input", {}).get("new_string", "") or
        inp.get("tool_input", {}).get("content", "")
    )

if path and re.search(r'[/\\](migrations?|migrate)[/\\]', path, re.I):
    print(json.dumps({
        "decision": "block",
        "reason": f"[pipeline] Alteração em migration bloqueada: {path} — pergunte a um humano antes de seguir"
    }))
    sys.exit(0)

if content and re.search(
    r'\b(CREATE\s+TABLE|ALTER\s+TABLE|DROP\s+TABLE|DROP\s+DATABASE|TRUNCATE\s+TABLE)\b',
    content, re.I
):
    print(json.dumps({
        "decision": "block",
        "reason": "[pipeline] Mudança de schema (DDL) bloqueada — pergunte a um humano antes de seguir"
    }))

sys.exit(0)
