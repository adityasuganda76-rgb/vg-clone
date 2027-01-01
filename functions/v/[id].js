export async function onRequestGet(context) {
  const { params } = context;
  const id = params.id || "";
  const safeId = encodeURIComponent(id);
  const videoUrl = `https://cdn2.videy.co/${safeId}.mp4`;

  const html = `<!DOCTYPE html>
<html lang="id">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Video Player</title>
  <style>
    * { box-sizing: border-box; margin: 0; padding: 0; }
    body {
      font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
      background-color: #ffffff;
      color: #111111;
    }
    header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      padding: 16px 24px;
    }
    .logo {
      display: flex;
      align-items: center;
      gap: 8px;
      font-weight: 700;
      font-size: 18px;
      text-decoration: none;
      color: #000;
    }
    .logo-badge {
      background: #000;
      color: #fff;
      width: 28px;
      height: 28px;
      border-radius: 50%;
      display: flex;
      align-items: center;
      justify-content: center;
      font-size: 14px;
    }
    .btn-upload {
      background: #000;
      color: #fff;
      padding: 8px 18px;
      border-radius: 999px;
      font-size: 13px;
      font-weight: 600;
      text-decoration: none;
    }
    .player-wrapper {
      max-width: 720px;
      margin: 24px auto;
      padding: 0 16px;
      text-align: center;
    }
    video {
      width: 100%;
      border-radius: 12px;
      background: #000;
      max-height: 70vh;
    }
    .actions {
      margin-top: 16px;
      display: flex;
      justify-content: center;
      gap: 12px;
    }
    .btn-action {
      background: #fff;
      color: #111;
      border: 1px solid #e5e7eb;
      padding: 8px 18px;
      border-radius: 999px;
      font-size: 13px;
      font-weight: 600;
      cursor: pointer;
    }
    .btn-action:hover {
      background: #f3f4f6;
    }
  </style>
</head>
<body>
  <header>
    <a href="/" class="logo">
      <span class="logo-badge">V</span>
      <span>vigo</span>
    </a>
    <a href="/admin.html" class="btn-upload">Upload</a>
  </header>

  <main class="player-wrapper">
    <video id="videoPlayer" controls playsinline>
      <source src="${videoUrl}" type="video/mp4">
      Browser kamu tidak mendukung pemutar video.
    </video>

    <div class="actions">
      <button class="btn-action" id="btnDownload">Download</button>
      <button class="btn-action" id="btnShare">Share video</button>
    </div>
  </main>

  <script>
    const videoUrl = ${JSON.stringify(videoUrl)};

    document.getElementById("btnDownload").addEventListener("click", () => {
      window.open(videoUrl, "_blank");
    });

    document.getElementById("btnShare").addEventListener("click", async () => {
      try {
        await navigator.clipboard.writeText(window.location.href);
        alert("Link video disalin!");
      } catch (e) {
        alert("Gagal menyalin link.");
      }
    });
  </script>

  <!-- Tempel kode iklan popunder Adsterra di sini -->
</body>
</html>`;

  return new Response(html, {
    status: 200,
    headers: { "Content-Type": "text/html; charset=utf-8" },
  });
}
