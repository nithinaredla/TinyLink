// pages/api/links/index.js
const db = require("../../../lib/db");
const { URL } = require("url");
const crypto = require("crypto");

// helper to validate target URL
function isValidHttpUrl(value) {
  try {
    const u = new URL(value);
    return u.protocol === "http:" || u.protocol === "https:";
  } catch (e) {
    return false;
  }
}

// regex for code
const CODE_REGEX = /^[A-Za-z0-9]{6,8}$/;

// random code generator (n chars)
function randomCode(len = 6) {
  const chars = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789";
  let out = "";
  const bytes = crypto.randomFillSync(Buffer.alloc(len));
  for (let i = 0; i < len; i++) {
    out += chars[bytes[i] % chars.length];
  }
  return out;
}

module.exports = async function handler(req, res) {
  if (req.method === "GET") {
    // List all links
    try {
      const { rows } = await db.query(
        `SELECT id, code, original_url, clicks, last_clicked, created_at FROM links ORDER BY created_at DESC`
      );
      return res.status(200).json(rows);
    } catch (err) {
      console.error("GET /api/links error:", err);
      return res.status(500).json({ error: "internal_error" });
    }
  }

  if (req.method === "POST") {
    const { original_url, code: maybeCode } = req.body || {};
    // validation
    if (!original_url || typeof original_url !== "string" || !isValidHttpUrl(original_url)) {
      return res.status(400).json({ error: "invalid_url" });
    }

    let code = maybeCode ? String(maybeCode).trim() : "";

    if (code) {
      if (!CODE_REGEX.test(code)) {
        return res.status(400).json({ error: "invalid_code", reason: "allowed: A-Za-z0-9 (6-8 chars)" });
      }
    } else {
      // generate a code and ensure uniqueness
      let attempts = 0;
      do {
        code = randomCode(6);
        const exists = await db.query("SELECT 1 FROM links WHERE code = $1 LIMIT 1", [code]);
        if (exists.rowCount === 0) break;
        attempts++;
      } while (attempts < 5);

      // as a fallback, keep generating until unique
      while (true) {
        const exists = await db.query("SELECT 1 FROM links WHERE code = $1 LIMIT 1", [code]);
        if (exists.rowCount === 0) break;
        code = randomCode(6);
      }
    }

    // attempt insert; if conflict 409
    try {
      const { rows } = await db.query(
        `INSERT INTO links (code, original_url) VALUES ($1, $2) RETURNING id, code, original_url, clicks, last_clicked, created_at`,
        [code, original_url]
      );
      return res.status(201).json(rows[0]);
    } catch (err) {
      // unique violation -> 409
      if (err && err.code === "23505") {
        return res.status(409).json({ error: "code_exists" });
      }
      console.error("POST /api/links error:", err);
      return res.status(500).json({ error: "internal_error" });
    }
  }

  res.setHeader("Allow", "GET,POST");
  return res.status(405).end(`Method ${req.method} Not Allowed`);
};
