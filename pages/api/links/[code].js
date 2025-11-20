// pages/api/links/[code].js
const db = require("../../../lib/db");

module.exports = async function handler(req, res) {
  const { code } = req.query;

  if (req.method === "GET") {
    try {
      const { rows } = await db.query(
        `SELECT id, code, original_url, clicks, last_clicked, created_at FROM links WHERE code = $1 LIMIT 1`,
        [code]
      );
      if (!rows.length) return res.status(404).json({ error: "not_found" });
      return res.status(200).json(rows[0]);
    } catch (err) {
      console.error("GET /api/links/:code error:", err);
      return res.status(500).json({ error: "internal_error" });
    }
  }

  if (req.method === "DELETE") {
    try {
      // delete the item
      const { rowCount } = await db.query(`DELETE FROM links WHERE code = $1`, [code]);
      if (rowCount === 0) return res.status(404).json({ error: "not_found" });
      return res.status(200).json({ ok: true });
    } catch (err) {
      console.error("DELETE /api/links/:code error:", err);
      return res.status(500).json({ error: "internal_error" });
    }
  }

  res.setHeader("Allow", "GET,DELETE");
  res.status(405).end(`Method ${req.method} Not Allowed`);
};
