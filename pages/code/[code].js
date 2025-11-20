import Header from "../../components/Header";
import Footer from "../../components/Footer";
import { useEffect, useState } from "react";
import { useRouter } from "next/router";
import Link from "next/link";

export default function CodeStats() {
  const router = useRouter();
  const { code } = router.query;
  const [link, setLink] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

useEffect(() => {
  if (!code) return;
  async function load() {
    setLoading(true);

    try {
      const res = await fetch(`/api/links/${encodeURIComponent(code)}`);
      if (res.status === 404) {
        throw new Error("not_found");
      }
      if (!res.ok) {
        throw new Error("fetch_error");
      }

      const data = await res.json();
      setLink(data);

    } catch (err) {
      setError(err.message === "not_found" ? "Link not found" : "Failed to load");

    } finally {
      setLoading(false);
    }
  }

  load();
}, [code]);


  return (
    <div className="min-h-screen bg-gray-50">
      <Header />
      <main className="max-w-3xl mx-auto px-4 py-8">
        <h2 className="text-2xl mb-4">Stats for {code}</h2>
        {loading ? <div>Loading...</div> :
          error ? <div className="text-red-600">{error}</div> :
          link ? (
            <div className="bg-white p-6 rounded shadow">
              <p><strong>Code:</strong> {link.code}</p>
              <p><strong>Target:</strong> <a className="text-blue-600" href={link.original_url}>{link.original_url}</a></p>
              <p><strong>Clicks:</strong> {link.clicks}</p>
              <p><strong>Last clicked:</strong> {link.last_clicked ? new Date(link.last_clicked).toLocaleString() : "Never"}</p>
              <p><strong>Created:</strong> {new Date(link.created_at).toLocaleString()}</p>
              <div className="mt-4 flex gap-3">
                <Link className="px-3 py-2 border rounded" href={`/${link.code}`}>Open short URL</Link>
                <Link className="px-3 py-2 border rounded" href="/">Back to dashboard</Link>
              </div>
            </div>
          ) : null
        }
        <Footer />
      </main>
    </div>
  );
}
