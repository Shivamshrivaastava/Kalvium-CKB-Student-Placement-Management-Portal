import React, { useEffect, useState } from "react";
import {
  Users,
  Building2,
  FileCheck2,
  BriefcaseBusiness,
  ArrowUpRight,
  RefreshCw,
} from "lucide-react";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";
import api from "../services/api";
const money = [];
export default function Dashboard() {
  const [data, setData] = useState(null),
    [error, setError] = useState(""),
    [loading, setLoading] = useState(true);
  const load = async () => {
    try {
      setLoading(true);
      const r = await api.get("/dashboard");
      setData(r.data);
      setError("");
    } catch (e) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  };
  useEffect(() => {
    load();
  }, []);
  const cards = [
    [
      "Total students",
      data?.totalStudents,
      Users,
      "Across your permitted squads",
    ],
    ["Companies", data?.companies, Building2, "Internship organizations"],
    [
      "Offer letters",
      data?.offerLetters,
      FileCheck2,
      "With a recorded reference",
    ],
    [
      "Active internships",
      data?.activeInternships,
      BriefcaseBusiness,
      "Currently in Internship stage",
    ],
  ];
  return (
    <>
      <div className="page-heading">
        <div>
          <span className="eyebrow">OVERVIEW</span>
          <h2>Good work starts with visibility.</h2>
          <p>Monitor student progress, placements and internship activity.</p>
        </div>
        <button className="secondary" onClick={load}>
          <RefreshCw size={15} /> Refresh
        </button>
      </div>
      {error && <div className="alert">{error}</div>}
      <div className="metric-grid">
        {cards.map(([label, value, Icon, sub]) => (
          <div className="metric-card" key={label}>
            <div className="metric-top">
              <span>{label}</span>
              <div className="metric-icon">
                <Icon size={18} />
              </div>
            </div>
            <strong>{loading ? "—" : (value ?? 0)}</strong>
            <small>{sub}</small>
          </div>
        ))}
      </div>
      <div className="dashboard-grid">
        <section className="panel">
          <div className="panel-head">
            <div>
              <h3>Squad distribution</h3>
              <p>Students in your accessible squads</p>
            </div>
            <span className="tag">LIVE DATA</span>
          </div>
          <div className="chart-wrap">
            {data?.squads?.length ? (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={data.squads}
                  layout="vertical"
                  margin={{ left: 0, right: 20 }}
                >
                  <CartesianGrid strokeDasharray="3 3" horizontal={false} />
                  <XAxis type="number" axisLine={false} tickLine={false} />
                  <YAxis
                    dataKey="squad"
                    type="category"
                    axisLine={false}
                    tickLine={false}
                    tickFormatter={(v) => `Squad ${v}`}
                  />
                  <Tooltip />
                  <Bar
                    dataKey="count"
                    fill="#345fe5"
                    radius={[0, 6, 6, 0]}
                    barSize={22}
                  />
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <div className="empty">
                {loading ? "Loading squad data…" : "No squad data available."}
              </div>
            )}
          </div>
        </section>
        <section className="panel">
          <div className="panel-head">
            <div>
              <h3>Placement snapshot</h3>
              <p>Students by current placement stage</p>
            </div>
            <span className="tag">PIPELINE</span>
          </div>
          <div className="stage-list">
            {[
              "Internship",
              "Applied",
              "Assessment",
              "Interview",
              "Offer",
              "Placed",
            ].map((stage) => (
              <div className="stage-row" key={stage}>
                <span>{stage}</span>
                <div className="stage-track">
                  <i
                    style={{
                      width: `${Math.min(100, ((data?.stageCounts?.[stage] || 0) / Math.max(1, data?.totalStudents || 1)) * 100)}%`,
                    }}
                  />
                </div>
                <b>{data?.stageCounts?.[stage] ?? 0}</b>
              </div>
            ))}
          </div>
        </section>
      </div>
      <div className="notice">
        <ArrowUpRight size={17} />
        <span>
          Dashboard metrics are calculated from Firestore records visible to
          your staff permissions.
        </span>
      </div>
    </>
  );
}
