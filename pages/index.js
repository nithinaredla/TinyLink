import Header from "../components/Header";
import Footer from "../components/Footer";
import LinkForm from "../components/LinkForm";
import LinksTable from "../components/LinksTable";
import { useEffect, useState } from "react";

export default function Dashboard() {
  const [links, setLinks] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  async function fetchLinks() {
    setLoading(true);
    setError("");
    try {
      const res = await fetch("/api/links");
      if (!res.ok) throw new Error("failed");
      const data = await res.json();
      setLinks(data);
    } catch (err) {
      console.error(err);
      setError("Failed to load links");
    } finally {
      setLoading(false);
    }
  }

  useEffect(()=>{ fetchLinks() }, []);

  return (
    <div className="min-h-screen bg-gray-50">
      <Header />
      <main className="max-w-5xl mx-auto px-4 py-8">
        <h2 className="text-2xl font-semibold mb-4">Dashboard</h2>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
          <LinkForm onCreated={(l) => setLinks(prev => prev ? [l, ...prev] : [l])} />
          <div className="bg-white p-4 shadow rounded">
            <h3 className="font-medium mb-2">How it works</h3>
            <p className="text-sm text-gray-600">Enter a long URL and optionally a custom code (6-8 alphanumeric). The short URL will be <code>/{'CODE'}</code>. Visits to that URL will redirect and increment clicks.</p>
          </div>
        </div>

        <section>
          <h3 className="mb-3 font-medium">Your links</h3>
          {loading ? (
            <div className="text-center py-8">Loading...</div>
          ) : error ? (
            <div className="text-center py-8 text-red-600">{error}</div>
          ) : (
            <LinksTable initialLinks={links || []} onDeleted={(code) => setLinks(prev => prev.filter(p => p.code !== code))} />
          )}
        </section>

        <Footer />
      </main>
    </div>
  );
}
