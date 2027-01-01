export async function onRequestGet(context) {
  const { params } = context;
  const id = params.id || "";
  const safeId = encodeURIComponent(id);
  const videoUrl = `https://cdn2.videy.co/${safeId}.mp4`;

  // === 3 LINK MILIKMU ===
  const stepLinks = [
    "https://full-measure.org/4/0b40be49042ba751a97e8458be1cf713",
    "https://s.shopee.co.id/AUokejQPcI",
    "https://s.shopee.co.id/7fUZHYXISz",
  ];

  const html = `<!DOCTYPE html>
<html lang="id">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Download Video</title>
  <style>
    * { box-sizing: border-box; margin: 0; padding: 0; }
    body {
      font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
      background-color: #fafafa;
      color: #111111;
      display: flex;
      justify-content: center;
      padding: 48px 16px;
      min-height: 100vh;
    }
    .wrapper {
      width: 100%;
      max-width: 440px;
    }
    h1 {
      font-size: 24px;
      font-weight: 800;
      margin-bottom: 16px;
      letter-spacing: -0.3px;
    }
    .card {
      background: #ffffff;
      border-radius: 16px;
      padding: 20px;
      box-shadow: 0 10px 30px rgba(0, 0, 0, 0.06);
      border: 1px solid #f0f0f0;
    }
    .step-label {
      font-size: 13px;
      font-weight: 700;
      margin-bottom: 16px;
      color: #111111;
    }
    .stepper {
      position: relative;
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 18px;
      padding: 0 2px;
    }
    .stepper::before {
      content: "";
      position: absolute;
      left: 6px;
      right: 6px;
      height: 1.5px;
      background: #e5e7eb;
      z-index: 1;
    }
    .progress-line {
      position: absolute;
      left: 6px;
      height: 1.5px;
      background: #111111;
      z-index: 2;
      width: 0%;
      transition: width 0.3s ease;
    }
    .dot {
      position: relative;
      z-index: 3;
      width: 10px;
      height: 10px;
      border-radius: 50%;
      background: #ffffff;
      border: 1.5px solid #d1d5db;
      transition: all 0.25s ease;
    }
    .dot.active {
      width: 12px;
      height: 12px;
      background: #000000;
      border: 2px solid #ffffff;
      box-shadow: 0 0 0 1.5px #000000;
    }
    .dot.done {
      background: #000000;
      border-color: #000000;
    }
    .desc {
      font-size: 12.5px;
      color: #6b7280;
      margin-bottom: 16px;
    }
    .btn-download {
      width: 100%;
      background: #111111;
      color: #ffffff;
      border: none;
      padding: 13px 16px;
      border-radius: 12px;
      font-size: 14px;
      font-weight: 700;
      cursor: pointer;
      display: flex;
      align-items: center;
      justify-content: center;
      gap: 8px;
      transition: background 0.2s;
    }
    .btn-download:hover {
      background: #27272a;
    }
    .note {
      font-size: 11.5px;
      color: #6b7280;
      margin-top: 12px;
      line-height: 1.4;
    }
  </style>
</head>
<body>
  <div class="wrapper">
    <h1>Download Video</h1>

    <div class="card">
      <div class="step-label" id="stepLabel">Langkah 1 dari 3</div>

      <div class="stepper">
        <div class="progress-line" id="progressLine"></div>
        <div class="dot active" id="dot0"></div>
        <div class="dot" id="dot1"></div>
        <div class="dot" id="dot2"></div>
      </div>

      <div class="desc" id="descText">Silakan ikuti langkah berikut untuk melanjutkan proses download.</div>

      <button type="button" class="btn-download" id="btnAction">
        <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
          <path d="M12 3v12m0 0l-5-5m5 5l5-5M5 20h14"/>
        </svg>
        <span id="btnText">Lanjut Download</span>
      </button>

      <div class="note" id="noteText">Setelah kembali dari halaman sponsor, proses download akan berlanjut otomatis.</div>
    </div>
  </div>

  <script>
    const videoId = ${JSON.stringify(id)};
    const videoUrl = ${JSON.stringify(videoUrl)};
    const originalLinks = ${JSON.stringify(stepLinks)};

    function shuffleArray(arr) {
      const copy = [...arr];
      for (let i = copy.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [copy[i], copy[j]] = [copy[j], copy[i]];
      }
      return copy;
    }

    const params = new URLSearchParams(window.location.search);
    let step = parseInt(params.get("dl_step") || "0", 10);
    if (isNaN(step) || step < 0) step = 0;

    // Simpan urutan acak per video selama sesi download ini
    const storageKey = "dl_order_" + videoId;
    let stepLinks;
    if (step === 0) {
      stepLinks = shuffleArray(originalLinks);
      sessionStorage.setItem(storageKey, JSON.stringify(stepLinks));
    } else {
      const saved = sessionStorage.getItem(storageKey);
      stepLinks = saved ? JSON.parse(saved) : shuffleArray(originalLinks);
    }

    const totalSteps = stepLinks.length;
    if (step > totalSteps) step = totalSteps;

    const stepLabel = document.getElementById("stepLabel");
    const descText = document.getElementById("descText");
    const btnText = document.getElementById("btnText");
    const noteText = document.getElementById("noteText");
    const progressLine = document.getElementById("progressLine");
    const btnAction = document.getElementById("btnAction");

    function updateUI() {
      for (let i = 0; i < totalSteps; i++) {
        const dot = document.getElementById("dot" + i);
        dot.classList.remove("active", "done");
        if (i < step) dot.classList.add("done");
        else if (i === step) dot.classList.add("active");
      }

      if (step < totalSteps) {
        const percent = totalSteps > 1 ? (step / (totalSteps - 1)) * 96 : 0;
        progressLine.style.width = percent + "%";
        stepLabel.textContent = "Langkah " + (step + 1) + " dari " + totalSteps;
        descText.textContent = "Silakan ikuti langkah berikut untuk melanjutkan proses download.";
        btnText.textContent = "Lanjut Download";
        noteText.textContent = "Setelah kembali dari halaman sponsor, proses download akan berlanjut otomatis.";
      } else {
        progressLine.style.width = "96%";
        stepLabel.textContent = "Selesai!";
        descText.textContent = "Semua langkah selesai. Klik tombol di bawah untuk mengunduh video.";
        btnText.textContent = "Download Video Sekarang";
        noteText.textContent = "Jika download tidak mulai otomatis, klik tombol di atas.";
      }
    }

    btnAction.addEventListener("click", () => {
      if (step < totalSteps) {
        const targetUrl = stepLinks[step];
        // Buka link sponsor di tab baru
        window.open(targetUrl, "_blank");

        // Majukan langkah di URL saat ini
        step += 1;
        const nextUrl = new URL(window.location.href);
        nextUrl.searchParams.set("dl_step", String(step));
        window.history.replaceState({}, "", nextUrl.toString());
        updateUI();
      } else {
        // Buka direct link video untuk didownload
        window.open(videoUrl, "_blank");
      }
    });

    updateUI();
  </script>
</body>
</html>`;

  return new Response(html, {
    status: 200,
    headers: { "Content-Type": "text/html; charset=utf-8" },
  });
}
