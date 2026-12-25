/* Packet Quest service worker (version f96576746e0f, written by v3/pwa/pack.py).
   It keeps the app's pages, and any narration you have played or saved, on this device so the installed app
   opens and plays without a connection. Pages: network first, saved copy when offline or slow. Narration files
   (their names change whenever their audio changes): saved copy first, with byte ranges answered from it,
   because Safari asks for audio in pieces. Nothing here sends data anywhere. */
const VERSION = 'f96576746e0f';
const SHELL = 'pq-shell-' + VERSION, MEDIA = 'pq-media', FONTS = 'pq-fonts';
const BASE = new URL('./', self.location).href;
const PAGES = ["academy.html", "index.html", "v2.html", "grounds.html", "course.html", "anim.html", "ccna.html", "hopfall.html", "nocarrier.html", "tierone.html", "office.html", "dispatch.html", "manifest.json", "pwa.js", "snd.js", "saves.js", "offline.json", "icon.png", "icons/icon-192.png", "icons/icon-512.png", "icons/maskable-512.png", "icons/apple-touch-icon.png", "icons/favicon-48.png", "v4a/ap.webp", "v4a/bit0.webp", "v4a/bit1.webp", "v4a/book.webp", "v4a/bulb.webp", "v4a/cloud.webp", "v4a/data.webp", "v4a/desktop.webp", "v4a/firewall.webp", "v4a/frame.webp", "v4a/homerouter.webp", "v4a/house.webp", "v4a/laptop.webp", "v4a/lock.webp", "v4a/office.webp", "v4a/packet.webp", "v4a/person.webp", "v4a/phone.webp", "v4a/rack.webp", "v4a/router.webp", "v4a/segment.webp", "v4a/server.webp", "v4a/switch.webp", "v4a/tower.webp", "v4a/wave.webp"];
const MEDIA_FILES = new Set(["a3/sc21-f55f865a84-m1.mp3", "a3/sc210-3c8fd7f16f-m1.mp3", "a3/sc211-d0fb458788-m1.mp3", "a3/sc22-a2da345511-m1.mp3", "a3/sc23-8e922925fe-m1.mp3", "a3/sc24-b566e6504e-m1.mp3", "a3/sc25-536eddf555-m1.mp3", "a3/sc26-fd40d9caeb-m1.mp3", "a3/sc27-2fc35ac333-m1.mp3", "a3/sc28-a99b08aa51-m1.mp3", "a3/sc29-514daa6acf-m1.mp3", "a/aaa-5c626f2531-m1.mp3", "a/acl1-bb6a9f08fd-m1.mp3", "a/acl2-8fd368f2bd-m1.mp3", "a/acl3-72414b449a-m1.mp3", "a/acl4-b8d0cadeae-m1.mp3", "a/agentic-7c23458bd3-m1.mp3", "a/ansible-972af4b1c7-m1.mp3", "a/apis-91ffcde4e4-m1.mp3", "a/arch-5d725e5e64-m1.mp3", "a/arp-85618b80ed-m1.mp3", "a/arp2-099e119146-m1.mp3", "a/attacks-f3b9f814f7-m1.mp3", "a/bgp-19689ee85a-m1.mp3", "a/c_bits-1748bf87c1-m1.mp3", "a/c_cli-c1f1a521e7-m1.mp3", "a/c_net-91d3b9d271-m1.mp3", "a/c_sw-90d239a3ba-m1.mp3", "a/c_what-e6593c01d7-m1.mp3", "a/cables-6bf1f62fc7-m1.mp3", "a/cables2-59db86beaf-m1.mp3", "a/capstone-39726cc9f6-m1.mp3", "a/cdp-fbeae4abcf-m1.mp3", "a/cef-db5c7ed29a-m1.mp3", "a/client-1becdbffd9-m1.mp3", "a/client2-2d95725e86-m1.mp3", "a/cloud-0056b486e3-m1.mp3", "a/cloud2-56ebf74566-m1.mp3", "a/containers-b643dde1bd-m1.mp3", "a/crypto-b595c28ec5-m1.mp3", "a/devices-0c8c9334d8-m1.mp3", "a/devices2-2da2603810-m1.mp3", "a/dhcp-78447603ee-m1.mp3", "a/dhcp2-c58d80debf-m1.mp3", "a/dhcpsec-e2792f8cf1-m1.mp3", "a/dns-3daefa5937-m1.mp3", "a/dns2-2b9976d281-m1.mp3", "a/dot1x-abf38c5088-m1.mp3", "a/dtpvtp-a61ef7ad56-m1.mp3", "a/edge-90ed93d2f1-m1.mp3", "a/encap-7cfe38efdc-m1.mp3", "a/encap2-f21aefd7b1-m1.mp3", "a/ether-463c75240b-m1.mp3", "a/ether2-fbfd29e3fe-m1.mp3", "a/ethernet-d18b23d0d4-m1.mp3", "a/ethernet2-7d486e765e-m1.mp3", "a/fhrp-96b2dd7a7b-m1.mp3", "a/fhrp2-17015a313c-m1.mp3", "a/files-e31804c15d-m1.mp3", "a/files2-84c92d9ff3-m1.mp3", "a/fw-9acc0d07e3-m1.mp3", "a/fw2-0325b40f9b-m1.mp3", "a/genai-fae48eff22-m1.mp3", "a/hex-88c2271b77-m1.mp3", "a/host-9c004676c7-m1.mp3", "a/host2-dcf21b8f18-m1.mp3", "a/hosts-b1f4658704-m1.mp3", "a/hosts2-6d5bbb4aa6-m1.mp3", "a/icmp-a4f03f1c5d-m1.mp3", "a/incident-1135417134-m1.mp3", "a/ios-7e92dbcd82-m1.mp3", "a/ios2-56ddfced8c-m1.mp3", "a/ipv4-e47fe562b7-m1.mp3", "a/ipv6-d175f50c87-m1.mp3", "a/ipv6b-b7e9d4de40-m1.mp3", "a/ipv6c-f47cc82f49-m1.mp3", "a/ipv6cfg-16a217e28f-m1.mp3", "a/ivrtroubl-ab355ad586-m1.mp3", "a/journey-edf227d71a-m1.mp3", "a/journey2-3c439a4345-m1.mp3", "a/l2sec-cfae8cac70-m1.mp3", "a/lsdb-fda7db9522-m1.mp3", "a/mgmt-60192b5edb-m1.mp3", "a/mlbasics-61572b9bd6-m1.mp3", "a/monitor-047463d151-m1.mp3", "a/nat-bed8382f60-m1.mp3", "a/nat2-b933c123be-m1.mp3", "a/ntp-e9896b33d8-m1.mp3", "a/osi-d300cac16a-m1.mp3", "a/osi2-c16e40d814-m1.mp3", "a/ospf-79941924a6-m1.mp3", "a/ospf3-241ab82c52-m1.mp3", "a/ospf4-06fd74ec6d-m1.mp3", "a/ospfcfg-d133686c0b-m1.mp3", "a/ospftune-04c215a2f5-m1.mp3", "a/p_career-0c93882e25-m1.mp3", "a/p_design-2e56425c8c-m1.mp3", "a/p_docs-44be8cf9f8-m1.mp3", "a/p_project-a668cf6aca-m1.mp3", "a/pki-038062b63a-m1.mp3", "a/ports-a7dcbeb872-m1.mp3", "a/protocols-58f2440f8c-m1.mp3", "a/protocols2-6e5fb0101f-m1.mp3", "a/protos-d91608d90c-m1.mp3", "a/proxies-26b0e3ae67-m1.mp3", "a/qos-4b4e438300-m1.mp3", "a/router-7586b138d7-m1.mp3", "a/router2-116369f947-m1.mp3", "a/rstp-6d98a52e82-m1.mp3", "a/rstp2-76cd6a41f9-m1.mp3", "a/rtable-a4b96d7a84-m1.mp3", "a/rtable2-cac1aab721-m1.mp3", "a/sdn-10952b434c-m1.mp3", "a/secfund-96efc71801-m1.mp3", "a/snmp-dd49a334a8-m1.mp3", "a/static-d0c54b6a37-m1.mp3", "a/static2-666f3c151d-m1.mp3", "a/static6-fb5a5142a2-m1.mp3", "a/stp-82611bd1bb-m1.mp3", "a/stp2-a65bbc5f21-m1.mp3", "a/sub0-8f751886dc-m1.mp3", "a/sub1-103338c1b1-m1.mp3", "a/sub1b-f77c2e5357-m1.mp3", "a/sub2-138b64b66a-m1.mp3", "a/sub2b-c4110bb27f-m1.mp3", "a/sub3-93eceedca8-m1.mp3", "a/summ-87cfee2d81-m1.mp3", "a/summ2-6f3330f964-m1.mp3", "a/svi-8bfe51fcfc-m1.mp3", "a/switch-129a121189-m1.mp3", "a/switch2-5930d1e8cc-m1.mp3", "a/switching-eee1e6fa7d-m1.mp3", "a/syslog-fcc6031689-m1.mp3", "a/syslog2-664da241db-m1.mp3", "a/t_cases-b17d95dd46-m1.mp3", "a/t_perf-8286db45b5-m1.mp3", "a/t_tools-a3d8c3166d-m1.mp3", "a/tcp2-3efdb8f486-m1.mp3", "a/tcp3-268f7f1c8b-m1.mp3", "a/trouble-920d330223-m1.mp3", "a/trouble2-51f83ce0f0-m1.mp3", "a/trunks-3edc7b3eea-m1.mp3", "a/upper-098d216a53-m1.mp3", "a/upper2-6f3b8a05db-m1.mp3", "a/v6table-daec0f42e3-m1.mp3", "a/virt-fa3111e1c6-m1.mp3", "a/vlan3-2c17f86d87-m1.mp3", "a/vlans-783fde414a-m1.mp3", "a/vlans2-c4a91fc167-m1.mp3", "a/vpn-857d3313b8-m1.mp3", "a/w_rf-a4b5a505e3-m1.mp3", "a/w_trouble-3d33b32694-m1.mp3", "a/wan-f9e4d5aacf-m1.mp3", "a/web-b11010fa91-m1.mp3", "a/wifi-9070767591-m1.mp3", "a/wifi2-286997239c-m1.mp3", "a/wifisec-0be75d0d34-m1.mp3", "a/wild-da190a6c0b-m1.mp3", "a/wlc-7e484297b7-m1.mp3", "a/zerotrust-a3a7426216-m1.mp3", "a2/v2_dns-a8439052af-m1.mp3", "a2/v2_packet-dc547eb872-m1.mp3", "a2/v2_subnet-a07f119cd3-m1.mp3", "v4a/audio/e01-5cfb0aff7d-m1.mp3", "v4a/audio/e02-4d641c30d7-m1.mp3", "v4a/audio/e03-7ef80463b2-m1.mp3", "v4a/audio/e04-16e5983fe9-m1.mp3", "v4a/audio/e05-8348413b66-m1.mp3", "v4a/audio/e06-10d6787afb-m1.mp3", "v4a/audio/e07-952dea9d2e-m1.mp3", "v4a/audio/e08-02e3c08bca-m1.mp3", "v4a/audio/e09-d325c88e1c-m1.mp3", "v4a/audio/e10-130ab000c7-m1.mp3", "v4a/audio/e11-497b69fc3d-m1.mp3", "v4a/audio/e12-f13301269e-m1.mp3", "v4a/audio/e13-d21d3057a9-m1.mp3", "v4a/audio/e14-4bbbc08a3d-m1.mp3", "v4a/audio/e15-01f1d6f804-m1.mp3", "v4a/audio/e16-cd8b7d5919-m1.mp3", "v4a/audio/e17-e460989163-m1.mp3", "v4a/audio/e18-900b61a3db-m1.mp3", "v4a/audio/e19-13f783208e-m1.mp3", "v4a/audio/e20-04726a251b-m1.mp3", "v4a/audio/e21-38224fdd4c-m1.mp3", "v4a/audio/e22-7e9659a3d2-m1.mp3", "v4a/audio/e23-ad5908dacf-m1.mp3", "v4a/audio/e24-18d835fdec-m1.mp3", "v4a/audio/e25-012882d83a-m1.mp3", "v4a/audio/e26-de44db86ba-m1.mp3", "v4a/audio/e27-c999e1c7bc-m1.mp3", "v4a/audio/e28-96daa66745-m1.mp3", "v4a/audio/e29-e7024d2ae0-m1.mp3", "v4a/audio/e30-5f0c2361f0-m1.mp3", "v4a/audio/e31-6b253ec253-m1.mp3", "v4a/audio/e32-889492cdf1-m1.mp3", "v4a/audio/e33-6b0ff8615a-m1.mp3", "v4a/audio/e34-55eccd6742-m1.mp3", "v4a/audio/e35-023568fadd-m1.mp3", "v4a/audio/e36-9a603b7f5c-m1.mp3", "v4a/audio/e37-45bb5a2a4a-m1.mp3", "v4a/audio/e38-161fe027f8-m1.mp3", "v4a/audio/e39-13b270abaa-m1.mp3", "v4a/audio/e40-8034d50840-m1.mp3", "v4a/audio/e41-5241cb7989-m1.mp3", "v4a/audio/e42-8c1afd7193-m1.mp3", "v4a/audio/e43-59450b6b80-m1.mp3", "v4a/audio/e44-5a1634f7ed-m1.mp3", "v4a/audio/e45-9915c83775-m1.mp3", "v4a/audio/e46-4b1f1fca43-m1.mp3", "v4a/audio/e47-25245d4ed6-m1.mp3", "v4a/audio/e48-f561913900-m1.mp3", "v4a/audio/e49-e19d80439e-m1.mp3", "v4a/audio/e50-dce569bf85-m1.mp3", "v4a/audio/e51-164a73a0d4-m1.mp3", "v4a/audio/e52-4aaedbe421-m1.mp3", "v4a/audio/e53-359c66f039-m1.mp3", "v4a/audio/e54-6d71afbcba-m1.mp3", "v4a/audio/e55-bffeabdad8-m1.mp3", "v4a/audio/e56-f8f0853c87-m1.mp3", "g/g-arch-gw-f4ecd08377-m1.mp3", "g/g-arch-l2-1c4e2edfac-m1.mp3", "g/g-arch-route-5c7018a510-m1.mp3", "g/g-arch-vlan-3ee3bc9c1c-m1.mp3", "g/g-ep-subnet-ed63cebff9-m1.mp3", "g/g-ep-trouble-b97105d441-m1.mp3", "g/g-sub-bcast-f9be9bb8d0-m1.mp3", "g/g-sub-bits-6edcc3a0c5-m1.mp3", "g/g-sub-block-fe455079ba-m1.mp3", "g/g-sub-cidr-9f00ef5dbe-m1.mp3", "g/g-sub-divide-6d7c3aac17-m1.mp3", "g/g-sub-net-c2ed4f6a7a-m1.mp3", "g/g-ts-method-9dce4e5a83-m1.mp3", "g/g-ts-ping-f253b52d7d-m1.mp3", "g/g-ts-show-eb518824e8-m1.mp3", "v5a/v5-p1-ac977889b9-m1.mp3", "v5a/v5-p2-4b529abf53-m1.mp3", "v5a/v5-p3-e0a72d55b3-m1.mp3"].map(f => BASE + f));
const MEDIA_RE = /\.(mp3|m4a|ogg|opus|wav)$/i;
const FONT_HOSTS = ['fonts.googleapis.com', 'fonts.gstatic.com'];
const SLOW_MS = 4000;
const OFFLINE_PAGE = '<!doctype html><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Packet Quest</title>'
  + '<body style="font:17px/1.5 system-ui,sans-serif;margin:0;padding:24px;max-width:36rem"><h1 style="font-size:1.4rem">This page isn\'t saved yet</h1>'
  + '<p>You\'re offline, and this page hasn\'t been opened with a connection yet, so there is no saved copy. Connect once and it will be saved.</p>'
  + '<p><a href="academy.html">Open the academy</a></p></body>';

/* a response that was redirected can't be handed to a page navigation, so store a plain copy */
async function plain(r) {
  if (!r.redirected) return r;
  return new Response(await r.blob(), {status: r.status, statusText: r.statusText, headers: r.headers});
}

self.addEventListener('install', e => {
  e.waitUntil((async () => {
    const c = await caches.open(SHELL);
    await Promise.all(PAGES.map(async p => {
      const r = await fetch(new Request(BASE + p, {cache: 'reload'}));
      if (!r.ok) throw new Error(p + ' answered ' + r.status);
      await c.put(BASE + p, await plain(r));
    }));
    await self.skipWaiting();
  })());
});

self.addEventListener('activate', e => {
  e.waitUntil((async () => {
    for (const k of await caches.keys()) if (k.startsWith('pq-shell-') && k !== SHELL) await caches.delete(k);
    const m = await caches.open(MEDIA);
    for (const r of await m.keys()) if (!MEDIA_FILES.has(r.url)) await m.delete(r);
    await self.clients.claim();
  })());
});

self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin === self.location.origin) {
    if (!req.url.startsWith(BASE)) return;
    if (MEDIA_RE.test(url.pathname)) return e.respondWith(media(req));
    if (req.mode === 'navigate' || /(\.html|\/)$/.test(url.pathname)) return e.respondWith(page(req, e));
    return e.respondWith(asset(req, e));
  }
  if (FONT_HOSTS.includes(url.hostname)) return e.respondWith(font(req));
});

function pageKey(u) {
  const url = new URL(u); url.search = ''; url.hash = '';
  if (url.pathname.endsWith('/')) url.pathname += 'index.html';
  return url.href;
}
const sleep = ms => new Promise(res => setTimeout(() => res('slow'), ms));

/* fetch from the network and, in the background, keep a copy of a good answer */
function fetchKeep(req, c, key, e) {
  const net = fetch(req);
  e.waitUntil(net.then(r => {
    if (r.status === 200 && r.type === 'basic') return plain(r.clone()).then(p => c.put(key, p));
  }).catch(() => {}));
  return net;
}

async function page(req, e) {
  const c = await caches.open(SHELL), key = pageKey(req.url);
  const net = fetchKeep(req, c, key, e);
  const first = await Promise.race([net.then(r => r, () => null), sleep(SLOW_MS)]);
  if (first && first !== 'slow') return first;
  const hit = await c.match(key, {ignoreVary: true});
  if (hit) return hit;
  if (first === 'slow') { try { return await net } catch (err) {} }
  return new Response(OFFLINE_PAGE, {status: 503, headers: {'Content-Type': 'text/html; charset=utf-8'}});
}

async function asset(req, e) {
  const c = await caches.open(SHELL), key = req.url.split('#')[0];
  const hit = await c.match(key, {ignoreVary: true});
  const net = fetchKeep(req, c, key, e);
  if (hit) { net.catch(() => {}); return hit }
  return net;
}

async function media(req) {
  const key = req.url.split('#')[0].split('?')[0];
  const c = await caches.open(MEDIA);
  let full = await c.match(key, {ignoreVary: true});
  if (!full) {
    let r;
    try { r = await fetch(key, {credentials: 'same-origin'}) } catch (err) { return Response.error() }
    if (r.status !== 200) return r;
    try { await c.put(key, r.clone()) } catch (err) { /* no room left: still play it */ }
    full = r;
  }
  return ranged(req, full);
}

/* answer "Range: bytes=a-b" from a whole saved file */
async function ranged(req, full) {
  const h = req.headers.get('range');
  const m = h && /^bytes=(\d*)-(\d*)$/.exec(h.trim());
  if (!m || (m[1] === '' && m[2] === '')) return full;
  const blob = await full.blob(), size = blob.size, type = full.headers.get('Content-Type') || 'audio/mpeg';
  let start, end;
  if (m[1] === '') { start = Math.max(0, size - Number(m[2])); end = size - 1 }
  else { start = Number(m[1]); end = m[2] === '' ? size - 1 : Math.min(Number(m[2]), size - 1) }
  if (start >= size || start > end) return new Response(null, {status: 416, headers: {'Content-Range': 'bytes */' + size}});
  return new Response(blob.slice(start, end + 1, type), {status: 206, statusText: 'Partial Content', headers: {
    'Content-Type': type, 'Content-Length': String(end - start + 1), 'Content-Range': 'bytes ' + start + '-' + end + '/' + size, 'Accept-Ranges': 'bytes'}});
}

async function font(req) {
  const c = await caches.open(FONTS);
  const hit = await c.match(req, {ignoreVary: true});
  if (hit) return hit;
  try {
    const r = await fetch(req);
    if (r.ok) { try { await c.put(req, r.clone()) } catch (err) {} }   // opaque answers aren't kept: browsers count them as several MB each
    return r;
  } catch (err) { return Response.error() }
}
