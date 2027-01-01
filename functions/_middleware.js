export async function onRequest(context) {
  const { request, env, next } = context;
  const url = new URL(request.url);
  const path = url.pathname;

  // Proteksi halaman /admin dan /admin.html
  if (path === "/admin" || path === "/admin.html") {
    const cookieHeader = request.headers.get("Cookie") || "";
    const expectedCookie = `admin_auth=${encodeURIComponent(env.ADMIN_PASSWORD || "")}`;

    if (!env.ADMIN_PASSWORD || !cookieHeader.includes(expectedCookie)) {
      return Response.redirect(`${url.origin}/login.html`, 302);
    }
  }

  return next();
}
