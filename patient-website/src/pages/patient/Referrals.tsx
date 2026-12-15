import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import api from "../../services/api";
import "./identity-ui.css";
type Referral = { referral_id: number; sending_hospital: string; receiving_hospital: string; referral_reason: string; status: string; created_at: string };
export default function Referrals() {
  const [items, setItems] = useState<Referral[]>([]);
  const [patientId, setPatientId] = useState("");
  const [error, setError] = useState("");
  useEffect(() => {
    const load = () => api.get("/referrals").then(r => setItems(r.data.data || [])).catch(e => setError(e?.response?.data?.message || "Referrals could not be loaded."));
    void load();
    api.get("/patients/referral-id").then(r => setPatientId(r.data.data?.referral_id || "")).catch(() => {});
    const timer = window.setInterval(() => { void load(); }, 5000);
    return () => window.clearInterval(timer);
  }, []);
  return <section className="patient-page"><div className="eyebrow">CARE COORDINATION</div><h1>My Referrals</h1><p className="muted">Follow referrals between your hospitals.</p>{patientId && <article className="record-card patient-id-card"><small>SEHATLINK PATIENT ID · FOR REFERRALS</small><p><code>{patientId}</code></p><small>Give this ID to hospital staff to start a referral.</small></article>}{error && <p className="form-error">{error}</p>}{items.length ? <div className="record-list">{items.map(r => <article key={r.referral_id}><span className="badge">{r.status}</span><div><strong>{r.sending_hospital} → {r.receiving_hospital}</strong><small>{r.referral_reason}</small><small>{new Date(r.created_at).toLocaleDateString()}</small></div></article>)}</div> : !error && <div className="empty-inline">No referrals are currently linked to your patient account.</div>}<Link to="/hospitals" className="textlink">Continue discovering care</Link></section>;
}
