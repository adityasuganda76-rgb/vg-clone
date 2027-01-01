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

  try {
    const body = await request.json();
    const title = (body.title || "").trim();
    const videyIds = Array.isArray(body.videy_ids) ? body.videy_ids : [];

    if (!title || videyIds.length === 0) {
      return new Response(
        JSON.stringify({ error: "Judul dan minimal 1 video wajib diisi." }),
        { status: 400, headers: { "Content-Type": "application/json" } }
      );
    }

    // Generate kode slug acak 10 karakter (huruf & angka)
    const chars = "abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789";
    let slug = "";
    for (let i = 0; i < 10; i++) {
      slug += chars.charAt(Math.floor(Math.random() * chars.length));
    }

    await env.DB.prepare(
      "INSERT INTO pages (slug, title, videy_ids) VALUES (?, ?, ?)"
    )
      .bind(slug, title, JSON.stringify(videyIds))
      .run();

    const origin = new URL(request.url).origin;
    return new Response(
      JSON.stringify({
        success: true,
        slug,
        url: `${origin}/p/${slug}`,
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
