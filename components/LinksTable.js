import { useState } from "react";

function truncateUrl(u, n=60) {
  if (!u) return "";
  if (u.length <= n) return u;
  return u.slice(0, n-30) + "…" + u.slice(-30);
}

export default function LinksTable({ initialLinks = [], onDeleted }) {
  const [links, setLinks] = useState(initialLinks);
  const [filter, setFilter] = useState("");
  const [sortBy, setSortBy] = useState("created_at"); // or clicks
  const [busy, setBusy] = useState(null);

  function filtered() {
    const f = filter.trim().toLowerCase();
    return links.filter(l => !f || l.code.toLowerCase().includes(f) || l.original_url.toLowerCase().includes(f));
  }

  function sorted(items) {
    return items.slice().sort((a,b) => {
      if (sortBy === "clicks") return b.clicks - a.clicks;
      if (sortBy === "last_clicked") {
        const ta = a.last_clicked ? new Date(a.last_clicked).getTime() : 0;
        const tb = b.last_clicked ? new Date(b.last_clicked).getTime() : 0;
        return tb - ta;
      }
      return new Date(b.created_at) - new Date(a.created_at);
    });
  }

  async function handleDelete(code) {
    if (!confirm(`Delete link ${code}? This cannot be undone.`)) return;
    setBusy(code);
    try {
      const res = await fetch(`/api/links/${encodeURIComponent(code)}`, { method: "DELETE" });
      if (!res.ok) {
        alert("Delete failed");
        return;
      }
      setLinks(prev => prev.filter(l => l.code !== code));
      onDeleted && onDeleted(code);
    } catch (err) {
      console.error(err);
      alert("Network error");
    } finally {
      setBusy(null);
    }
  }

  async function handleCopy(code) {
    try {
      await navigator.clipboard.writeText(`${location.origin}/${code}`);
      alert("Copied to clipboard");
    } catch (err) {
      alert("Copy failed");
    }
  }

  const rows = sorted(filtered());

  return (
    <div className="bg-white shadow rounded p-4">
      <div className="flex flex-col md:flex-row md:items-center gap-3 justify-between mb-4">
        <input placeholder="Search by code or URL..." value={filter} onChange={e=>setFilter(e.target.value)} className="border rounded px-3 py-2 w-full md:w-1/2" />
        <div className="flex gap-2 items-center">
          <a className="text-sm mr-4" href="/">refresh</a>
          <label className="text-sm">Sort:</label>
          <select value={sortBy} onChange={e=>setSortBy(e.target.value)} className="border px-2 py-1 rounded">
            <option value="created_at">Newest</option>
            <option value="clicks">Most clicked</option>
            <option value="last_clicked">Last clicked</option>
          </select>
        </div>
      </div>

      {rows.length === 0 ? (
        <div className="text-center py-8 text-gray-500">No links yet — create one above.</div>
      ) : (
        <div className="overflow-x-auto">
          <table className="min-w-full text-sm">
            <thead className="text-left text-gray-600">
              <tr>
                <th className="py-2">Code</th>
                <th className="py-2">Target</th>
                <th className="py-2">Clicks</th>
                <th className="py-2">Last clicked</th>
                <th className="py-2">Actions</th>
              </tr>
            </thead>
            <tbody>
              {rows.map(l => (
                <tr key={l.code} className="border-t">
                  <td className="py-3">
                    <a className="font-mono text-blue-600" href={`/${l.code}`}>{l.code}</a>
                  </td>
                  <td className="py-3">
                    <div title={l.original_url} className="max-w-xl">{truncateUrl(l.original_url)}</div>
                  </td>
                  <td className="py-3">{l.clicks}</td>
                  <td className="py-3">{l.last_clicked ? new Date(l.last_clicked).toLocaleString() : "-"}</td>
                  <td className="py-3 flex gap-2">
                    <button onClick={()=>handleCopy(l.code)} className="px-2 py-1 border rounded text-xs">Copy</button>
                    <a href={`/code/${l.code}`} className="px-2 py-1 border rounded text-xs">Stats</a>
                    <button disabled={busy === l.code} onClick={()=>handleDelete(l.code)} className="px-2 py-1 border rounded text-xs text-red-600">{busy === l.code ? "Deleting..." : "Delete"}</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
