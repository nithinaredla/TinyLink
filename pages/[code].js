// pages/[code].js
import React from "react";
const db = require("../lib/db");

export async function getServerSideProps({ params, res }) {
  const { code } = params;

  // Fetch the link
  try {
    const { rows } = await db.query(`SELECT id, original_url FROM links WHERE code = $1 LIMIT 1`, [code]);
    if (!rows.length) {
      // return 404
      res.statusCode = 404;
      return { props: { notFound: true, code } };
    }

    const link = rows[0];

    // Atomically increment clicks and update last_clicked
    try {
      await db.query(
        `UPDATE links SET clicks = clicks + 1, last_clicked = now() WHERE id = $1`,
        [link.id]
      );
    } catch (updateErr) {
      console.error("Error updating clicks for code", code, updateErr);
      // even if update fails, we still redirect
    }

    // send 302 redirect
    res.writeHead(302, { Location: link.original_url });
    res.end();

    return { props: {} };
  } catch (err) {
    console.error("Redirect error for code", code, err);
    res.statusCode = 500;
    return { props: { error: true } };
  }
}

export default function RedirectFallback({ notFound, code }) {
  if (notFound) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="p-6 border rounded">
          <h1 className="text-xl font-bold">404 — Not found</h1>
          <p>Link with code <strong>{code}</strong> was not found or has been deleted.</p>
        </div>
      </div>
    );
  }
  return <div>Redirecting…</div>;
}
