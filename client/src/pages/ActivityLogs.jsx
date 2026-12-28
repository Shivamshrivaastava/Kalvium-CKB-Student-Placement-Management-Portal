import React, { useEffect, useState } from "react";
import api from "../services/api";
import DataTable from "../components/DataTable";
export default function ActivityLogs() {
  const [rows, setRows] = useState([]),
    [loading, setLoading] = useState(true),
    [error, setError] = useState("");
  useEffect(() => {
    api
      .get("/activity")
      .then((r) => setRows(r.data))
      .catch((e) => setError(e.message))
      .finally(() => setLoading(false));
  }, []);
  return (
    <>
      <div className="page-heading">
        <div>
          <span className="eyebrow">AUDIT TRAIL</span>
          <h2>Activity logs</h2>
          <p>Review staff actions recorded by the application backend.</p>
        </div>
      </div>
      {error && <div className="alert">{error}</div>}
      <section className="panel">
        <DataTable
          loading={loading}
          rows={rows}
          columns={[
            {
              key: "createdAt",
              label: "Timestamp",
              render: (r) => r.createdAt?.toDate?.().toLocaleString() || "—",
            },
            { key: "actorName", label: "Actor" },
            { key: "actorEmail", label: "Email" },
            { key: "action", label: "Action" },
            {
              key: "details",
              label: "Details",
              render: (r) => JSON.stringify(r.details || {}),
            },
          ]}
        />
      </section>
    </>
  );
}
