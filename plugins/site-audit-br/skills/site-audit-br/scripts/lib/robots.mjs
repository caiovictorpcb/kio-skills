// robots.txt parsing and the crawler lists the audit checks.
// robots.txt per RFC 9309: groups of user-agent lines; a bot uses every group naming it, else the * groups; longest matching rule wins, allow on ties.
export const SEARCH_BOTS = ["Googlebot", "Bingbot", "OAI-SearchBot", "ChatGPT-User", "Claude-SearchBot", "Claude-User", "PerplexityBot", "Perplexity-User", "Applebot", "DuckAssistBot"];
export const TRAINING_BOTS = ["GPTBot", "ClaudeBot", "Google-Extended", "Applebot-Extended", "CCBot", "meta-externalagent"];
export const BOT_UAS = {
  "OAI-SearchBot": "Mozilla/5.0 AppleWebKit/537.36 (KHTML, like Gecko); compatible; OAI-SearchBot/1.3; +https://openai.com/searchbot",
  PerplexityBot: "Mozilla/5.0 AppleWebKit/537.36 (KHTML, like Gecko; compatible; PerplexityBot/1.0; +https://perplexity.ai/perplexitybot)",
  "Claude-SearchBot": "Mozilla/5.0 AppleWebKit/537.36 (KHTML, like Gecko; compatible; Claude-SearchBot/1.0; +https://www.anthropic.com)",
};
export function robotsGroups(txt) {
  const groups = []; let cur = null, inAgents = false;
  for (const raw of txt.split(/\r?\n/)) {
    const m = raw.replace(/#.*/, "").trim().match(/^([a-z-]+)\s*:\s*(.*)$/i);
    if (!m) continue;
    const k = m[1].toLowerCase(), v = m[2].trim();
    if (k === "user-agent") { if (!inAgents) groups.push(cur = { agents: [], rules: [] }); cur.agents.push(v.toLowerCase()); inAgents = true; }
    else { inAgents = false; if (cur && (k === "allow" || k === "disallow") && v) cur.rules.push([k, v]); }
  }
  return groups;
}
export function blocksHome(groups, bot) {
  const b = bot.toLowerCase();
  let mine = groups.filter(g => g.agents.includes(b));
  if (!mine.length) mine = groups.filter(g => g.agents.includes("*"));
  let best = null;
  for (const [k, v] of mine.flatMap(g => g.rules)) {
    const re = new RegExp("^" + v.replace(/\$$/, "").replace(/[.+?^${}()|[\]\\]/g, "\\$&").replace(/\*/g, ".*") + (v.endsWith("$") ? "$" : ""));
    if (re.test("/") && (!best || v.length > best[1].length || (v.length === best[1].length && k === "allow"))) best = [k, v];
  }
  return best?.[0] === "disallow";
}
