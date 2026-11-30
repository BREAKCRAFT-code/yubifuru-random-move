
export default {
  async fetch(request) {
    if (request.method !== "GET") {
      return new Response("Method Not Allowed", { status: 405 });
    }

    const base = "https://yakkun.com/ch/move_list.htm";
    const unavailable =
      "この技は現在のバージョンのポケモンチャンピオンズでは、使用できません。";

    try {
      const response = await fetch(base, {
        headers: { "User-Agent": "Mozilla/5.0" }
      });

      if (!response.ok) throw new Error("一覧取得失敗");

      const html = new TextDecoder("euc-jp").decode(
        await response.arrayBuffer()
      );

      const urls = [...new Set(
        [...html.matchAll(/href=["']([^"']+)["']/gi)]
          .map(m => {
            try {
              return new URL(m[1], base);
            } catch {
              return null;
            }
          })
          .filter(u =>
            u &&
            u.origin === "https://yakkun.com" &&
            u.pathname === "/ch/zukan/search/" &&
            /^\d+$/.test(u.searchParams.get("move") || "")
          )
          .map(u => u.href)
      )];

      for (let i = urls.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [urls[i], urls[j]] = [urls[j], urls[i]];
      }

      for (const url of urls) {
        try {
          const r = await fetch(url, {
            headers: { "User-Agent": "Mozilla/5.0" }
          });

          if (!r.ok) continue;

          const page = new TextDecoder("euc-jp").decode(
            await r.arrayBuffer()
          );

          if (!page.includes(unavailable)) {
            return Response.redirect(url, 302);
          }
        } catch {}
      }

      return new Response("使用可能な技が見つかりませんでした。", {
        status: 404
      });

    } catch (e) {
      return new Response("技一覧を取得できませんでした。", {
        status: 502
      });
    }
  }
};
