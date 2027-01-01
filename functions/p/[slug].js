export async function onRequestGet(context) {
  const { params, env, request } = context;
  const slug = params.slug || "";
  const origin = new URL(request.url).origin;

  const row = await env.DB.prepare(
    "SELECT title, videy_ids FROM pages WHERE slug = ? LIMIT 1"
  )
    .bind(slug)
    .first();

  if (!row) {
    return new Response("Halaman tidak ditemukan.", { status: 404 });
  }

  let parsed = [];
  try {
    parsed = JSON.parse(row.videy_ids || "[]");
  } catch (e) {
    parsed = [];
  }

  const links = parsed
    .map((item) => {
      // Format baru (object dari /api/create)
      if (item && typeof item === "object") {
        if (item.type === "shopee" && item.url) return String(item.url);
        if (item.url) return String(item.url);
        if (item.code) return `${origin}/v/${encodeURIComponent(item.code)}`;
        return "";
      }
      // Format lama (string videy_id)
      if (typeof item === "string" && item.trim()) {
        return `${origin}/v/${encodeURIComponent(item.trim())}`;
      }
      return "";
    })
    .filter(Boolean);

  const escapeHtml = (s) =>
    String(s)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");

  const listHtml = links
    .map(
      (url) =>
        `<a href="${escapeHtml(url)}" target="_blank" rel="noopener noreferrer">${escapeHtml(url)}</a>`
    )
    .join("\n");

  const html = `<!DOCTYPE html>
<html lang="id">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${escapeHtml(row.title || "Daftar Link")}</title>
  <style>
    * { box-sizing: border-box; margin: 0; padding: 0; }
    body {
      font-family: Georgia, "Times New Roman", serif;
      background: #ffffff;
      color: #111111;
      padding: 48px 20px;
    }
    .container {
      max-width: 680px;
      margin: 0 auto;
    }
    h1 {
      font-size: 30px;
      font-weight: 700;
      margin-bottom: 18px;
    }
    .links {
      display: flex;
      flex-direction: column;
      gap: 6px;
    }
    .links a {
      color: #1d4ed8;
      text-decoration: underline;
      font-size: 15px;
      word-break: break-all;
    }
  </style>
</head>
<body>
  <div class="container">
    <h1>${escapeHtml(row.title || "Daftar Link")}</h1>
    <div class="links">
      ${listHtml}
    </div>
  </div>
</body>
</html>`;

  return new Response(html, {
    status: 200,
    headers: { "Content-Type": "text/html; charset=utf-8" },
  });
}
