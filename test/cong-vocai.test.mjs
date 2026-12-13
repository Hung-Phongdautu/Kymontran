// Kiểm thử cổng vocai.dev/kymon với fetch giả lập.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import worker from '../cong-vocai/index.js';

const ORIGIN = 'https://kymon-3g8.pages.dev';
function giaLap(handler) {
  const goc = globalThis.fetch;
  const da = [];
  globalThis.fetch = async (req) => { da.push(req.url); return handler(req); };
  return { da, tra: () => { globalThis.fetch = goc; } };
}

test('/kymon chuyển hướng sang /kymon/', async () => {
  const res = await worker.fetch(new Request('https://vocai.dev/kymon?a=1'), { ORIGIN });
  assert.equal(res.status, 301);
  assert.equal(res.headers.get('Location'), 'https://vocai.dev/kymon/?a=1');
});

test('tệp dưới /kymon/ lấy từ Pages, bỏ tiền tố', async () => {
  const g = giaLap(() => new Response('ok'));
  try {
    await worker.fetch(new Request('https://vocai.dev/kymon/'), { ORIGIN });
    await worker.fetch(new Request('https://vocai.dev/kymon/img/logo.png?v=2'), { ORIGIN });
    assert.deepEqual(g.da, [ORIGIN + '/', ORIGIN + '/img/logo.png?v=2']);
  } finally { g.tra(); }
});

test('chuyển hướng của Pages được giữ trong /kymon/', async () => {
  const g = giaLap(() => new Response(null, { status: 308, headers: { Location: '/' } }));
  try {
    const res = await worker.fetch(new Request('https://vocai.dev/kymon/index.html'), { ORIGIN });
    assert.equal(res.headers.get('Location'), '/kymon/');
  } finally { g.tra(); }
});

test('thiếu ORIGIN thì báo lỗi rõ ràng', async () => {
  const res = await worker.fetch(new Request('https://vocai.dev/kymon/'), {});
  assert.equal(res.status, 500);
});
