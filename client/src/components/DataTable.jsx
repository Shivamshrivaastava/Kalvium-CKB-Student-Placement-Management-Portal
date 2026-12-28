import React from "react";
export default function DataTable({
  columns,
  rows,
  loading,
  onSelect,
  empty = "No records found.",
}) {
  return (
    <div className="table-scroll">
      <table>
        <thead>
          <tr>
            {columns.map((c) => (
              <th key={c.key}>{c.label}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {loading ? (
            <tr>
              <td colSpan={columns.length} className="empty">
                Loading records…
              </td>
            </tr>
          ) : rows.length ? (
            rows.map((row, i) => (
              <tr
                key={row.id || i}
                onClick={() => onSelect?.(row)}
                className={onSelect ? "clickable" : ""}
              >
                {columns.map((c) => (
                  <td key={c.key}>
                    {c.render ? c.render(row) : row[c.key] || "—"}
                  </td>
                ))}
              </tr>
            ))
          ) : (
            <tr>
              <td colSpan={columns.length} className="empty">
                {empty}
              </td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  );
}
