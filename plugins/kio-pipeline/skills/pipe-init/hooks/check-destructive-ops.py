import sys, json, re

inp = json.load(sys.stdin)
tool = inp.get("tool_name", "")
if tool == "Bash":
    cmd = inp.get("tool_input", {}).get("command", "")
    if re.search(
        r'(rm\s+-[rRfF]*rf|rm\s+-[rRfF]*f[rRfF]*\s|DROP\s+(TABLE|DATABASE|SCHEMA)|'
        r'git\s+reset\s+--hard|git\s+clean\s+-[fdxXq]*f|TRUNCATE\b)',
        cmd, re.I
    ):
        print(json.dumps({
            "decision": "block",
            "reason": f"[pipeline] Operação destrutiva bloqueada — pergunte a um humano antes de seguir: {cmd[:120]}"
        }))
sys.exit(0)
