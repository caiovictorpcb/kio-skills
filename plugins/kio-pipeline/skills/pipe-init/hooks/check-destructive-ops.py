import sys, json, re

# Reads the command word by word instead of with one big regex: linear time, and
# options in any order, abbreviated or before the git subcommand are still seen.
# --force-with-lease stays allowed: it refuses to overwrite commits you haven't seen.

_SQL = re.compile(r'\bDROP\s+(TABLE|DATABASE|SCHEMA)\b|\bTRUNCATE\b', re.I)
_SEPARATORS = '|;&\n'
_CLOSES = {')': '(', '}': '{', '`': '`'}
_QUOTED = re.compile(r""""[^"]*"|'[^']*'""")
_WORD = re.compile(r'''[|;&()`{}\n]|(?:"[^"]*"|'[^']*'|[^\s|;&()`{}<>"'])+''')
_DELETE = {'rm', 'remove-item', 'ri', 'rd', 'rmdir', 'del', 'erase'}
_CMD_DELETE = {'rd', 'rmdir', 'del', 'erase'}
_GIT_OPTIONS_WITH_VALUE = {'-C', '-c', '--git-dir', '--work-tree', '--namespace', '--super-prefix', '--config-env', '--attr-source'}
_WHOLE_TREE = {'.', './', '.\\', ':/', '*', ':/*'}
# PowerShell parameters whose letters would look like a bundle of short flags.
_PS_PARAMS = ('filter', 'path', 'literalpath', 'include', 'exclude', 'confirm', 'whatif',
              'verbose', 'erroraction', 'credential', 'stream', 'warningaction')


def _short(args, letter):
    return any(re.fullmatch(r'-[A-Za-z]+', a) and letter in a for a in args)


def _long(args, name, shortest):
    return any(a.startswith('--') and len(a) >= shortest + 2 and name.startswith(a[2:]) for a in args)


def _is_forced_recursive_delete(command, args):
    if command in _CMD_DELETE and any(re.fullmatch(r'(/[a-z])+', a, re.I) and '/s' in a.lower() for a in args):
        return True
    recursive = force = False
    for a in args:
        if not re.match(r'--?[A-Za-z]', a):
            continue
        name = re.split('[:=]', a.lstrip('-'), maxsplit=1)[0].lower()
        if a.startswith('--') or 'recurse'.startswith(name) or 'force'.startswith(name):
            recursive |= 'recurse'.startswith(name) or 'recursive'.startswith(name)
            force |= 'force'.startswith(name)
        elif not (len(name) >= 3 and any(p.startswith(name) for p in _PS_PARAMS)):
            recursive |= 'r' in name
            force |= 'f' in name
    return recursive and force


def _is_destructive_git(words):
    i = 0
    while i < len(words) and words[i].startswith('-'):
        i += 2 if words[i] in _GIT_OPTIONS_WITH_VALUE else 1
    if i >= len(words):
        return False
    sub, args = words[i].lower(), words[i + 1:]
    whole_tree = any(a in _WHOLE_TREE for a in args)
    if sub == 'reset':
        return _long(args, 'hard', 2)
    if sub == 'clean':
        return _short(args, 'f') or _long(args, 'force', 1)
    if sub == 'checkout':
        return whole_tree or _short(args, 'f') or _long(args, 'force', 1)
    if sub == 'switch':
        return _short(args, 'f') or _long(args, 'force', 1) or _long(args, 'discard-changes', 2)
    if sub == 'restore':
        staged = _short(args, 'S') or _long(args, 'staged', 2)
        worktree = _short(args, 'W') or _long(args, 'worktree', 1)
        return whole_tree and (worktree or not staged)
    if sub == 'push':
        return _short(args, 'f') or '--force' in args or any(a.startswith('+') for a in args)
    return False


def is_destructive(cmd):
    if _SQL.search(cmd):
        return True
    cmd = re.sub(r'[\\`]\r?\n', ' ', cmd)  # line continuations
    segment, segments, outer = [], [], []
    end, after_group = -1, False
    for match in _WORD.finditer(cmd):
        raw, glued = match.group(), match.start() == end and bool(segment)
        end, closed, after_group = match.end(), after_group, False
        if raw in _SEPARATORS:
            segments.append(segment)
            segment = []
        elif raw in _CLOSES and outer and outer[-1][0] == _CLOSES[raw]:
            segments.append(segment)
            _, segment, joined = outer.pop()  # back to the command around the (...)
            if joined:
                segment[-1] += '()'
            else:
                segment.append('()')  # keeps its place: git -C (...) reset --hard
            after_group = True
        elif raw in '({`':
            outer.append((raw, segment, glued))
            segment = []
        elif raw not in _CLOSES:
            for quoted in _QUOTED.findall(raw):  # bash -c "..."
                if re.search(r'\s', quoted[1:-1]) and is_destructive(quoted[1:-1]):
                    return True
            word = _QUOTED.sub(lambda m: m.group()[1:-1], raw)
            if closed and glued:
                segment[-1] += word
            else:
                segment.append(word)
    segments.append(segment)
    segments += [words for _, words, _ in outer]
    for words in segments:
        for i, word in enumerate(words):
            command = re.split(r'[/\\]', word)[-1].lower()
            command = command[:-4] if command.endswith('.exe') else command
            if command in _DELETE and _is_forced_recursive_delete(command, words[i + 1:]):
                return True
            if command == 'git' and _is_destructive_git(words[i + 1:]):
                return True
    return False


inp = json.load(sys.stdin)
if inp.get("tool_name", "") in ("Bash", "PowerShell"):
    cmd = inp.get("tool_input", {}).get("command", "")
    # In PowerShell a backtick escapes the next character; it never groups commands.
    if is_destructive(re.sub(r'`\r?\n', ' ', cmd).replace('`', '') if inp["tool_name"] == "PowerShell" else cmd):
        print(json.dumps({
            "decision": "block",
            "reason": f"[pipeline] Operação destrutiva bloqueada — pergunte a um humano antes de seguir: {cmd[:120]}"
        }))
sys.exit(0)
