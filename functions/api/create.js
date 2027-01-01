export async function onRequestPost(context) {
  const { request, env } = context;

  // Cek apakah sudah login admin
  const cookieHeader = request.headers.get("Cookie") || "";
  const expectedCookie = `admin_auth=${encodeURIComponent(env.ADMIN_PASSWORD || "")}`;
  if (!env.ADMIN_PASSWORD || !cookieHeader.includes(expectedCookie)) {
    return new Response(
      JSON.stringify({ error: "Akses ditolak. Silakan login admin dulu." }),
      { status: 401, headers: { "Content-Type": "application/json" } }
    );
  }

  const SHOPEE_A = "https://s.shopee.co.id/AUokejQPcI";
  const SHOPEE_B = "https://s.shopee.co.id/7fUZHYXISz";

  function randomCode(length = 9) {
    const chars = "abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789";
    let out = "";
    for (let i = 0; i < length; i++) {
      out += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    return out;
  }

  function buildCloakedItems(origin, videyIds) {
    const aliasMap = {};

    const videoItems = videyIds.map((vid) => {
      const code = randomCode(9);
      aliasMap[code] = { type: "video", value: String(vid).trim() };
      return {
        type: "video",
        code,
        url: `${origin}/v/${code}`,
      };
    });

    const codeA = randomCode(9);
    const codeB = randomCode(9);
    aliasMap[codeA] = { type: "shopee", value: SHOPEE_A };
    aliasMap[codeB] = { type: "shopee", value: SHOPEE_B };

    const itemA = { type: "shopee", code: codeA, url: `${origin}/v/${codeA}` };
    const itemB = { type: "shopee", code: codeB, url: `${origin}/v/${codeB}` };

    // Pilih bergantian/acak siapa yang jadi baris pertama
    const flip = Math.random() < 0.5;
    const firstShopee = flip ? itemA : itemB;
    const secondShopee = flip ? itemB : itemA;

    // Sisipkan link Shopee kedua di posisi acak setelah baris pertama
    const insertIndex = Math.floor(Math.random() * (videoItems.length + 1));
    const tail = [...videoItems];
    tail.splice(insertIndex, 0, secondShopee);

    const items = [firstShopee, ...tail];
    return { items, aliasMap };
  }

  try {
    const body = await request.json();
    const title = (body.title || "").trim();
    const videyIds = Array.isArray(body.videy_ids)
      ? body.videy_ids.map((v) => String(v).trim()).filter(Boolean)
      : [];

    if (!title || videyIds.length === 0) {
      return new Response(
        JSON.stringify({ error: "Judul dan minimal 1 video wajib diisi." }),
        { status: 400, headers: { "Content-Type": "application/json" } }
      );
    }

    const origin = new URL(request.url).origin;
    const { items, aliasMap } = buildCloakedItems(origin, videyIds);
    const slug = randomCode(10);

    await env.DB.prepare(
      "INSERT INTO pages (slug, title, videy_ids, alias_map) VALUES (?, ?, ?, ?)"
    )
      .bind(slug, title, JSON.stringify(items), JSON.stringify(aliasMap))
      .run();

    return new Response(
      JSON.stringify({
        success: true,
        slug,
        url: `${origin}/p/${slug}`,
        items,
      }),
      { status: 201, headers: { "Content-Type": "application/json" } }
    );
  } catch (err) {
    return new Response(
      JSON.stringify({ error: err.message || "Gagal menyimpan ke database." }),
      { status: 500, headers: { "Content-Type": "application/json" } }
    );
  }
}
