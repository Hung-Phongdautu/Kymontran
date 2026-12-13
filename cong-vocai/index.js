// © 2026 Trận Pháp Kỳ Môn. Bảo lưu mọi quyền — xem tệp LICENSE.
// Cổng vocai.dev/kymon: chuyển mọi yêu cầu dưới /kymon/ sang web app trên Cloudflare Pages.
// ORIGIN (địa chỉ <dự án>.pages.dev) do workflow điền khi triển khai, không sửa tay.
const TIEN_TO = '/kymon';

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (!env.ORIGIN) return new Response('Chưa cấu hình ORIGIN', { status: 500 });
    // /kymon → /kymon/ để các đường dẫn tương đối (sw.js, img/, icons/) trỏ đúng.
    if (url.pathname === TIEN_TO) {
      return Response.redirect(url.origin + TIEN_TO + '/' + url.search, 301);
    }
    if (!url.pathname.startsWith(TIEN_TO + '/')) return fetch(request);

    const target = new URL(url.pathname.slice(TIEN_TO.length) + url.search, env.ORIGIN);
    const res = await fetch(new Request(target, request), { redirect: 'manual' });

    // Pages có thể chuyển hướng (ví dụ /index.html → /): giữ người dùng trong /kymon/.
    const loc = res.headers.get('Location');
    if (loc) {
      const dich = new URL(loc, target);
      if (dich.host === target.host) {
        const headers = new Headers(res.headers);
        headers.set('Location', TIEN_TO + dich.pathname + dich.search);
        return new Response(res.body, { status: res.status, headers });
      }
    }
    return res;
  },
};
