import { useEffect, useState } from "react";
import { Activity, Hospital, RefreshCw } from "lucide-react";
import api from "../services/api";
import "./LiveOperationalInfo.css";

type OperationalSnapshot = {
  facility_id: string;
  facility_name: string;
  city: string | null;
  area: string | null;
  service_name: string | null;
  operational_status: string | null;
  emergency_status: string | null;
  icu_status: string | null;
  last_updated: string | null;
  is_stale: boolean;
};

export default function LiveOperationalInfo() {
  const [items, setItems] = useState<OperationalSnapshot[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const featuredItems = items.filter(item => {
    const name = item.facility_name.toLowerCase();
    return name.includes("patel") || name.includes("nicvd") || name.includes("national institute of cardiovascular") || name.includes("national institute of cardiac");
  }).reduce<OperationalSnapshot[]>((featured, item) => {
    const name = item.facility_name.toLowerCase();
    const isPatel = name.includes("patel");
    const alreadyIncluded = featured.some(existing => {
      const existingName = existing.facility_name.toLowerCase();
      return isPatel ? existingName.includes("patel") : existingName.includes("nicvd") || existingName.includes("national institute of cardiovascular") || existingName.includes("national institute of cardiac");
    });
    if (!alreadyIncluded) featured.push(item);
    return featured;
  }, []).slice(0, 2);
  const load = () => api.get("/operational-status", { headers: { "Cache-Control": "no-cache" } })
    .then(response => { setItems(response.data.data || []); setError(""); })
    .catch(() => setError("Live operational information is temporarily unavailable."))
    .finally(() => setLoading(false));

  useEffect(() => {
    void load();
    const refreshWhenVisible = () => { if (document.visibilityState === "visible") void load(); };
    const timer = window.setInterval(() => void load(), 5000);
    window.addEventListener("focus", refreshWhenVisible);
    document.addEventListener("visibilitychange", refreshWhenVisible);
    return () => { window.clearInterval(timer); window.removeEventListener("focus", refreshWhenVisible); document.removeEventListener("visibilitychange", refreshWhenVisible); };
  }, []);

  return <section className="live-ops">
    <div className="live-ops-head"><div><div className="eyebrow"><span className="live-dot"/> LIVE HOSPITAL UPDATES</div><h2>Hospital readiness</h2><p>Availability reported by participating hospitals.</p></div><button className="live-ops-refresh" onClick={() => void load()}><RefreshCw size={15}/> Refresh</button></div>
    {error && <p className="live-ops-message">{error}</p>}
    {loading && !items.length ? <p className="live-ops-message">Loading updates…</p> : featuredItems.length ? <div className="live-ops-grid">{featuredItems.map(h => <article className="live-ops-card" key={h.facility_id}>
      <div className="live-ops-card-title"><span className="live-ops-icon"><Hospital size={19}/></span><div><h3>{h.facility_name}</h3><small>{[h.area, h.city].filter(Boolean).join(" · ") || "Location not listed"}{h.service_name ? ` · ${h.service_name} report` : " · Whole facility"}</small></div></div>
      <div className="live-ops-status-list">{[["General Ward",h.operational_status],["ICU",h.icu_status],["Emergency",h.emergency_status]].map(([label,status])=><div key={label}><span>{label}</span><strong className={`live-status status-${String(status||"Unknown").toLowerCase().replaceAll(" ","-")}`}>{status||"Unknown"}</strong></div>)}</div>
      <div className="live-ops-foot"><span>{h.is_stale ? "Update may be out of date" : "Hospital update"}</span><time>Updated {h.last_updated ? new Date(h.last_updated).toLocaleString() : "time unavailable"}</time></div>
    </article>)}</div> : !error ? <div className="live-ops-empty"><Activity size={20}/><span>No hospital updates have been reported yet.</span></div> : null}
    <small className="live-ops-note">Hospital reported · Auto refresh every 5 seconds</small>
  </section>;
}
