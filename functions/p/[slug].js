export async function onRequestGet(context) {
  const { params, env, request } = context;
  const slug = params.slug;

  try {
    const row = await env.DB.prepare(
      "SELECT title, videy_ids FROM pages WHERE slug = ?"
    )
      .bind(slug)
      .first();

    if (!row) {
      return new Response("Halaman tidak ditemukan.", {
        status: 404,
        headers: { "Content-Type": "text/plain; charset=utf-8" },
      });
    }

    const videyIds = JSON.parse(row.videy_ids || "[]");
    const origin = new URL(request.url).origin;

    const escapeHtml = (str) =>
      String(str)
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;");

    const linksHtml = videyIds
      .map(
        (id) =>
          `<a href="/v/${encodeURIComponent(id)}">${escapeHtml(origin)}/v/${escapeHtml(id)}</a>`
      )
      .join("\n      ");

    const html = `<!DOCTYPE html>
<html lang="id">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${escapeHtml(row.title)}</title>
  <style>
    body {
      font-family: Georgia, serif;
      background-color: #ffffff;
      color: #000000;
      display: flex;
      justify-content: center;
      padding: 40px 20px;
      margin: 0;
    }
    .container {
      width: 100%;
      max-width: 500px;
    }
    h1 {
      font-size: 32px;
      margin-bottom: 24px;
    }
    .link-list {
      display: flex;
      flex-direction: column;
      gap: 10px;
    }
    .link-list a {
      color: #1a56db;
      text-decoration: none;
      font-size: 16px;
      word-break: break-all;
    }
    .link-list a:hover {
      text-decoration: underline;
    }
  </style>
</head>
<body>
  <div class="container">
    <h1>${escapeHtml(row.title)}</h1>
    <div class="link-list">
      ${linksHtml}
    </div>
  </div>
</body>
</html>`;

    return new Response(html, {
      status: 200,
      headers: { "Content-Type": "text/html; charset=utf-8" },
    });
  } catch (err) {
    return new Response("Terjadi kesalahan: " + err.message, {
      status: 500,
      headers: { "Content-Type": "text/plain; charset=utf-8" },
    });
  }
}
