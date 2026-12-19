export function parseSubscription(input) {
  const t = input.trim();
  if (!t) return [];
  let d = t;
  if (!t.includes("://")) { try { d = atob(t.replace(/\s+/g, "")); } catch { return []; } }
  return d.split(/\r?\n/).map(l => l.trim()).filter(Boolean).map((raw, i) => {
    const protocol = raw.includes("://") ? raw.split("://")[0].toLowerCase() : "unknown";
    const m = raw.match(/@([^:/?#]+):(\d+)/) || raw.match(/\/\/([^:/?#]+):(\d+)/);
    const host = m ? m[1] : "unknown";
    return { id:`node-${i+1}`, protocol, host, port:m?Number(m[2]):null, routeMode:host.endsWith(".ir")?"tunnel-candidate":"direct-or-relay" };
  });
}
