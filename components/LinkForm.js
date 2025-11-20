import { useState } from "react";

export default function LinkForm({ onCreated }) {
  const [originalUrl, setOriginalUrl] = useState("");
  const [code, setCode] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(null);

  function isValidCode(val) {
    return /^[A-Za-z0-9]{6,8}$/.test(val);
  }

  function isValidUrl(val) {
    try {
      const u = new URL(val);
      return u.protocol === "http:" || u.protocol === "https:";
    } catch (e) {
      return false;
    }
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
    setSuccess(null);

    if (!originalUrl || !isValidUrl(originalUrl)) {
      return setError("Please enter a valid URL (include http:// or https://).");
    }

    if (code && !isValidCode(code)) {
      return setError("Custom code must be 6-8 alphanumeric characters.");
    }

    setLoading(true);
    try {
      const res = await fetch("/api/links", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ original_url: originalUrl, code: code || undefined }),
      });

      if (res.status === 409) {
        setError("That custom code already exists. Pick another.");
        setLoading(false);
        return;
      }

      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        setError(data?.error || "Unknown error");
        setLoading(false);
        return;
      }

      const created = await res.json();
      setSuccess(created);
      setOriginalUrl("");
      setCode("");
      onCreated && onCreated(created);
    } catch (err) {
      console.error(err);
      setError("Network error");
    } finally {
      setLoading(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="bg-white p-4 shadow rounded">
      <label className="block mb-2">
        <div className="text-sm font-medium">Long URL</div>
        <input value={originalUrl} onChange={(e)=>setOriginalUrl(e.target.value)} placeholder="https://example.com/very/long/path" className="mt-1 w-full border rounded px-3 py-2" />
      </label>

      <label className="block mb-2">
        <div className="text-sm font-medium">Custom code (optional)</div>
        <input value={code} onChange={(e)=>setCode(e.target.value)} placeholder="6-8 letters/numbers" className="mt-1 w-full border rounded px-3 py-2" />
      </label>

      {error && <div className="text-sm text-red-600 mb-2">{error}</div>}
      {success && (
        <div className="text-sm text-green-600 mb-2">
          Created <a className="underline" href={`/${success.code}`}>{success.code}</a>
          <div className="text-xs text-gray-600">Refresh to view in the table</div>
        </div>
      )}

      <div className="flex items-center gap-3">
        <button disabled={loading} className="bg-blue-600 text-white px-4 py-2 rounded disabled:opacity-60">
          {loading ? "Creating..." : "Create"}
        </button>
        <button type="button" className="text-sm text-gray-600" onClick={() => { setOriginalUrl(""); setCode(""); setError(""); }}>
          Reset
        </button>
      </div>
    </form>
  );
}
