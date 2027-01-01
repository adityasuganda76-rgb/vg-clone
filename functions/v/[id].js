export async function onRequestGet(context) {
  const { params, env } = context;
  const id = params.id || "";

  let realId = id;
  try {
    if (env && env.DB && id) {
      const rows = await env.DB.prepare(
        "SELECT alias_map FROM pages WHERE alias_map IS NOT NULL ORDER BY rowid DESC LIMIT 100"
      ).all();

      for (const r of rows.results || []) {
        const map = JSON.parse(r.alias_map || "{}");
        const entry = map ? map[id] : null;
        if (entry) {
          if (typeof entry === "object" && entry.type === "shopee" && entry.value) {
            return Response.redirect(String(entry.value), 302);
          }
          if (typeof entry === "object" && entry.value) {
            realId = String(entry.value);
          } else if (typeof entry === "string") {
            realId = entry;
          }
          break;
        }
      }
    }
  } catch (e) {
    // Fallback ke id asli jika query gagal atau kolom belum ada
  }

  const safeId = encodeURIComponent(realId);
  const videoUrl = `https://cdn2.videy.co/${safeId}.mp4`;

  const html = `<!DOCTYPE html>
<html lang="id">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Clideo - Video Player</title>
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
      gap: 10px;
      font-weight: 700;
      font-size: 18px;
      text-decoration: none;
      color: #000000;
    }
    .logo-badge {
      background: #000000;
      color: #ffffff;
      width: 30px;
      height: 30px;
      border-radius: 6px;
      display: flex;
      align-items: center;
      justify-content: center;
      font-size: 15px;
      font-weight: 700;
    }
    .btn-upload {
      background: #000000;
      color: #ffffff;
      padding: 8px 18px;
      border-radius: 999px;
      font-size: 13px;
      font-weight: 600;
      text-decoration: none;
    }
    .btn-upload:hover {
      background: #222222;
    }
    .player-wrapper {
      max-width: 720px;
      margin: 24px auto;
      padding: 0 16px;
      text-align: center;
    }
    .player-stage {
      position: relative;
      border-radius: 12px;
      overflow: hidden;
      background: #000000;
    }
    video {
      width: 100%;
      display: block;
      border-radius: 12px;
      background: #000000;
      max-height: 70vh;
      transition: filter 0.2s ease;
    }
    .player-stage.blocked video {
      filter: blur(18px);
      pointer-events: none;
    }
    .adblock-overlay {
      display: none;
      position: absolute;
      inset: 0;
      z-index: 20;
      background: rgba(15, 15, 15, 0.9);
      color: #ffffff;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      gap: 12px;
      padding: 24px;
      text-align: center;
    }
    .player-stage.blocked .adblock-overlay {
      display: flex;
    }
    .adblock-overlay h2 {
      font-size: 18px;
      font-weight: 700;
    }
    .adblock-overlay p {
      font-size: 13.5px;
      color: #e5e7eb;
      max-width: 420px;
      line-height: 1.5;
    }
    .btn-recheck {
      background: #ffffff;
      color: #111111;
      border: none;
      padding: 10px 20px;
      border-radius: 999px;
      font-size: 13px;
      font-weight: 700;
      cursor: pointer;
    }
    .btn-recheck:hover {
      background: #f3f4f6;
    }
    .actions {
      margin-top: 16px;
      display: flex;
      justify-content: center;
      gap: 12px;
    }
    .btn-action {
      background: #ffffff;
      color: #111111;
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
    .adsbox-bait {
      position: absolute;
      left: -9999px;
      width: 1px;
      height: 1px;
    }
  </style>
</head>
<body>
  <header>
    <a href="/" class="logo">
      <span class="logo-badge">C</span>
      <span>clideo</span>
    </a>
    <a href="/login.html" class="btn-upload">Upload</a>
  </header>

  <main class="player-wrapper">
    <div class="player-stage" id="playerStage">
      <video id="videoPlayer" controls playsinline>
        <source src="${videoUrl}" type="video/mp4">
        Browser kamu tidak mendukung pemutar video.
      </video>

      <div class="adblock-overlay" id="adblockOverlay">
        <h2>AdBlock Terdeteksi</h2>
        <p>Matikan AdBlock atau shield browser untuk domain ini, lalu klik tombol di bawah untuk memutar video.</p>
        <button type="button" class="btn-recheck" id="btnRecheck">Sudah Matikan AdBlock</button>
      </div>
    </div>

    <div class="actions">
      <button class="btn-action" id="btnDownload">Download</button>
      <button class="btn-action" id="btnShare">Share video</button>
    </div>
  </main>

  <div class="adsbox-bait adsbygoogle ad-banner ad-placement" id="adBait"></div>

  <script>
    const videoId = ${JSON.stringify(realId)};
    const playerStage = document.getElementById("playerStage");
    const videoEl = document.getElementById("videoPlayer");
    const btnRecheck = document.getElementById("btnRecheck");

    async function detectAdblock() {
      const bait = document.getElementById("adBait");
      const baitHidden =
        !bait ||
        bait.offsetParent === null ||
        bait.offsetHeight === 0 ||
        getComputedStyle(bait).display === "none";

      let adScriptBlocked = false;
      try {
        await fetch("https://4xfreedom.com/1/83235f3dc4dcf2e48140641c6251a537", {
          method: "GET",
          mode: "no-cors",
          cache: "no-store",
        });
      } catch (e) {
        adScriptBlocked = true;
      }

      return baitHidden || adScriptBlocked;
    }

    async function applyAdblockGuard() {
      const blocked = await detectAdblock();
      if (blocked) {
        videoEl.pause();
        playerStage.classList.add("blocked");
      } else {
        playerStage.classList.remove("blocked");
      }
    }

    btnRecheck.addEventListener("click", () => {
      window.location.reload();
    });

    videoEl.addEventListener("play", async () => {
      if (await detectAdblock()) {
        videoEl.pause();
        playerStage.classList.add("blocked");
      }
    });

    document.getElementById("btnDownload").addEventListener("click", () => {
      window.location.href = "/download/" + encodeURIComponent(videoId) + "?dl_step=0";
    });

    document.getElementById("btnShare").addEventListener("click", async () => {
      try {
        await navigator.clipboard.writeText(window.location.href);
        alert("Link video disalin!");
      } catch (e) {
        alert("Gagal menyalin link.");
      }
    });

    window.addEventListener("load", () => {
      setTimeout(applyAdblockGuard, 600);
    });
  </script>

  <script data-cfasync="false" src="https://4xfreedom.com/1/83235f3dc4dcf2e48140641c6251a537"></script>
  
    <!-- Histats.com  START  (aync)-->
<script type="text/javascript">var _Hasync= _Hasync|| [];
_Hasync.push(['Histats.start', '1,5071780,4,0,0,0,00010000']);
_Hasync.push(['Histats.fasi', '1']);
_Hasync.push(['Histats.track_hits', '']);
(function() {
var hs = document.createElement('script'); hs.type = 'text/javascript'; hs.async = true;
hs.src = ('//s10.histats.com/js15_as.js');
(document.getElementsByTagName('head')[0] || document.getElementsByTagName('body')[0]).appendChild(hs);
})();</script>
<noscript><a href="/" target="_blank"><img  src="//sstatic1.histats.com/0.gif?5071780&101" alt="web log free" border="0"></a></noscript>
<!-- Histats.com  END  -->
</body>
</html>`;

  return new Response(html, {
    status: 200,
    headers: { "Content-Type": "text/html; charset=utf-8" },
  });
}
