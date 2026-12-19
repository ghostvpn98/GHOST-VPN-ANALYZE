export async function measureEndpoint(url, timeoutMs = 4000) {
  const c = new AbortController(), timer = setTimeout(() => c.abort(), timeoutMs), t0 = performance.now();
  try { await fetch(url, { mode:"no-cors", cache:"no-store", signal:c.signal }); return { ok:true, rttMs:Math.round(performance.now()-t0) }; }
  catch { return { ok:false, rttMs:null }; } finally { clearTimeout(timer); }
}
export async function runDeviceDiagnostics(nodes) {
  const samples = [];
  for (let i = 0; i < 4; i++) { const r = await measureEndpoint("https://1.1.1.1/cdn-cgi/trace"); if (r.rttMs !== null) samples.push(r.rttMs); }
  const avgRttMs = samples.length ? Math.round(samples.reduce((a,b)=>a+b,0)/samples.length) : null;
  const jitterMs = samples.length > 1 ? Math.round(Math.max(...samples)-Math.min(...samples)) : 0;
  let score = 80;
  if (avgRttMs === null) score -= 35; else if (avgRttMs > 350) score -= 20;
  if (jitterMs > 120) score -= 15;
  return { score:Math.max(10,Math.min(100,score)), clientProbe:{avgRttMs,jitterMs,samples}, summary:{totalNodes:nodes.length,tunnelCandidates:nodes.filter(n=>n.routeMode==="tunnel-candidate").length,dnsLeak:"client-limited",ipTypeNote:"Needs IP/ASN API"}, nodes };
}
