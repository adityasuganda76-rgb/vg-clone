export async function onRequestPost(context) {
  const { request, env } = context;

  try {
    const body = await request.json();
    const password = (body.password || "").trim();
    const validPassword = env.ADMIN_PASSWORD || "";

    if (!validPassword || password !== validPassword) {
      return new Response(
        JSON.stringify({ error: "Password salah." }),
        { status: 401, headers: { "Content-Type": "application/json" } }
      );
    }

    // Set cookie berlaku 7 hari
    const headers = new Headers({
      "Content-Type": "application/json",
      "Set-Cookie": `admin_auth=${encodeURIComponent(validPassword)}; Path=/; HttpOnly; SameSite=Lax; Max-Age=604800`,
    });

    return new Response(JSON.stringify({ success: true }), {
      status: 200,
      headers,
    });
  } catch (err) {
    return new Response(
      JSON.stringify({ error: "Gagal memproses login." }),
      { status: 500, headers: { "Content-Type": "application/json" } }
    );
  }
}
