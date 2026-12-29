// www adresi: istek asıl kapıya aynı adresle iletilir (oturum çerezi ve kaynak denetimi bu adrese göre çalışır).
export default {
  fetch(istek, env) {
    const u = new URL(istek.url);
    if (u.protocol === "http:") { u.protocol = "https:"; return Response.redirect(u.href, 301); }
    return env.KAPI.fetch(istek);
  },
} satisfies ExportedHandler<{ KAPI: Fetcher }>;
