import { downloadExport } from "../services/download";
import React, { useEffect, useState } from "react";
import { Upload, Download, RefreshCw } from "lucide-react";
import api from "../services/api";
import DataTable from "../components/DataTable";
export default function BeltTests() {
  const [rows, setRows] = useState([]),
    [jobs, setJobs] = useState([]),
    [loading, setLoading] = useState(true),
    [busy, setBusy] = useState(false),
    [error, setError] = useState(""),
    [summary, setSummary] = useState(null),
    [assessment, setAssessment] = useState(null),
    [saving, setSaving] = useState(false);
  const load = async () => {
    try {
      const [a, b] = await Promise.all([
        api.get("/belt-tests"),
        api.get("/belt-tests/import-jobs"),
      ]);
      setRows(a.data.items);
      setJobs(b.data);
    } catch (e) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  };
  useEffect(() => {
    load();
  }, []);
  const upload = async (e) => {
    const files = Array.from(e.target.files || []);
    if (!files.length) return;
    try {
      setBusy(true);
      const fd = new FormData();
      files.forEach((f) => fd.append("files", f));
      const r = await api.post("/belt-tests/import", fd, {
        headers: { "Content-Type": "multipart/form-data" },
      });
      setSummary(r.data);
      await load();
    } catch (e) {
      setError(e.message);
    } finally {
      setBusy(false);
      e.target.value = "";
    }
  };
  return (
    <>
      <div className="page-heading">
        <div>
          <span className="eyebrow">TECHNICAL ASSESSMENT</span>
          <h2>Belt tests</h2>
          <p>
            Review historical attempts and manage manual assessment outcomes.
          </p>
        </div>
        <div className="actions">
          <button
            className="secondary"
            onClick={() => downloadExport("belt-tests")}
          >
            <Download size={15} /> Export
          </button>
          <label className="primary upload-btn">
            <Upload size={15} />
            {busy ? "Importing…" : "Import CSV files"}
            <input
              type="file"
              accept=".csv,text/csv"
              multiple
              disabled={busy}
              onChange={upload}
            />
          </label>
        </div>
      </div>
      {error && <div className="alert">{error}</div>}
      {summary && (
        <div className="notice">
          Import completed · {summary.rowsInserted} inserted ·{" "}
          {summary.rowsMatched} matched · {summary.rowsUnmatched} unmatched ·{" "}
          {summary.duplicatesSkipped} duplicates · {summary.invalidRows} invalid
        </div>
      )}
      <section className="panel">
        <div className="panel-head">
          <div>
            <h3>Historical attempts</h3>
            <p>
              Imported records are immutable history; manual clearance is stored
              separately.
            </p>
          </div>
          <button className="icon-button" onClick={load}>
            <RefreshCw size={16} />
          </button>
        </div>
        <DataTable
          loading={loading}
          rows={rows}
          columns={[
            { key: "studentName", label: "Student" },
            { key: "email", label: "Email" },
            { key: "squad", label: "Squad" },
            { key: "startTime", label: "Test date" },
            {
              key: "studentId",
              label: "Match",
              render: (r) => (
                <span className={r.studentId ? "status" : "status muted"}>
                  {r.studentId ? "Matched" : "Unmatched"}
                </span>
              ),
            },
            { key: "sourceId", label: "Source ID" },
            {
              key: "manualStatus",
              label: "Manual status",
              render: (r) => r.manualStatus?.clearedStatus || "Not assessed",
            },
            {
              key: "assess",
              label: "Manual assessment",
              render: (r) => (
                <button
                  className="text-button"
                  onClick={(e) => {
                    e.stopPropagation();
                    setAssessment({
                      id: r.studentId || "",
                      name: r.studentName,
                      email: r.email,
                      squad: r.squad,
                      clearedStatus: "Not assessed",
                      clearedOn: "",
                      beltTestInfo: "",
                    });
                  }}
                  disabled={!r.studentId}
                >
                  Assess
                </button>
              ),
            },
          ]}
        />
      </section>
      {assessment && (
        <div className="modal-backdrop">
          <form
            className="modal compact"
            onSubmit={async (e) => {
              e.preventDefault();
              try {
                setSaving(true);
                await api.patch(`/belt-tests/status/${assessment.id}`, {
                  clearedStatus: assessment.clearedStatus,
                  clearedOn: assessment.clearedOn || null,
                  beltTestInfo: assessment.beltTestInfo,
                });
                setAssessment(null);
              } catch (e) {
                setError(e.message);
              } finally {
                setSaving(false);
              }
            }}
          >
            <div className="modal-head">
              <h3>Manual assessment · {assessment.name}</h3>
              <button
                type="button"
                className="icon-button"
                onClick={() => setAssessment(null)}
              >
                ×
              </button>
            </div>
            <label>
              Assessment status
              <select
                value={assessment.clearedStatus}
                onChange={(e) =>
                  setAssessment((a) => ({
                    ...a,
                    clearedStatus: e.target.value,
                  }))
                }
              >
                {["Not assessed", "Cleared", "Not cleared"].map((x) => (
                  <option key={x}>{x}</option>
                ))}
              </select>
            </label>
            <label>
              Cleared date
              <input
                type="date"
                value={assessment.clearedOn}
                onChange={(e) =>
                  setAssessment((a) => ({ ...a, clearedOn: e.target.value }))
                }
              />
            </label>
            <label>
              Assessment notes
              <textarea
                rows="3"
                value={assessment.beltTestInfo}
                onChange={(e) =>
                  setAssessment((a) => ({ ...a, beltTestInfo: e.target.value }))
                }
              />
            </label>
            <div className="modal-actions">
              <button
                type="button"
                className="secondary"
                onClick={() => setAssessment(null)}
              >
                Cancel
              </button>
              <button className="primary" disabled={saving}>
                Save assessment
              </button>
            </div>
          </form>
        </div>
      )}
      <section className="panel jobs">
        <div className="panel-head">
          <div>
            <h3>Import history</h3>
            <p>Recent belt-test data jobs</p>
          </div>
        </div>
        <DataTable
          rows={jobs}
          columns={[
            {
              key: "startedAt",
              label: "Started",
              render: (r) => r.startedAt?.toDate?.().toLocaleString() || "—",
            },
            { key: "uploadedBy", label: "Uploaded by" },
            { key: "rowsProcessed", label: "Processed" },
            { key: "rowsInserted", label: "Inserted" },
            { key: "status", label: "Status" },
          ]}
        />
      </section>
    </>
  );
}
