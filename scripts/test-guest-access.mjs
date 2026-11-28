// Run against a local test server and a disposable PostgreSQL database with migrations applied.
import assert from 'node:assert/strict';
import { createHash, randomBytes } from 'node:crypto';
import { PrismaClient } from '@prisma/client';

const base = new URL(process.env.TEST_BASE_URL);
const db = new URL(process.env.DATABASE_URL);
if (![base, db].every(url => ['localhost', '127.0.0.1'].includes(url.hostname)) || !db.pathname.endsWith('_fixture')) {
  throw new Error('Gebruik localhost en een tijdelijke database met suffix _fixture.');
}
const origin = process.env.TEST_COLLECTION_ORIGIN || base.origin;
const prisma = new PrismaClient();
const token = randomBytes(32).toString('base64url');
const hash = createHash('sha256').update(token).digest('hex');
const day = '2030-12-01';
const session = await prisma.session.create({ data: { title: 'Testavond', dateOptions: { create: { date: day } },
  invitations: { create: { tokenHash: hash, expiresAt: new Date(Date.now() + 60000) } } } });
const path = '/api/sessions/' + session.id;
async function request(route, method = 'GET', jar = '', body) {
  return fetch(new URL(route, base), { method, redirect: 'manual', headers: {
    Origin: origin, Cookie: jar, 'Content-Type': 'application/json'
  }, body: body === undefined ? undefined : JSON.stringify(body) });
}
function cookieJar(response) {
  return response.headers.getSetCookie().map(cookie => cookie.split(';')[0]).join('; ');
}
try {
  assert.equal((await request(path)).status, 404);
  const open = async () => {
    const res = await request('/uitnodiging/' + token);
    assert.equal(res.status, 303);
    return cookieJar(res);
  };
  const legacy = randomBytes(32).toString('base64url');
  const legacyPlayer = await prisma.player.create({ data: { sessionId: session.id, name: 'Bestaande gast',
    guestTokenHash: createHash('sha256').update(legacy).digest('hex') } });
  const retained = await request(path, 'GET', 'mg_guest_' + session.id + '=' + legacy);
  assert.equal((await retained.json()).viewer_player_id, legacyPlayer.id);
  const guest = await open();
  const second = await open();
  const waiting = await open();
  const join = async jar => {
    const res = await request(path + '/players', 'POST', jar, { name: 'Sam' });
    assert.equal(res.status, 200);
    return (await res.json()).player.id;
  };
  const [firstId, repeated] = await Promise.all([join(guest), join(guest)]);
  assert.equal(firstId, repeated);
  assert.notEqual(await join(second), firstId);
  const vote = { player_id: firstId, day, available: true };
  assert.equal((await request(path + '/availability', 'PUT', guest, vote)).status, 200);
  assert.equal((await request(path + '/availability', 'PUT', second, vote)).status, 403);
  const makeRecovery = await request(path + '/guest-recovery', 'POST', guest);
  assert.equal(makeRecovery.status, 201);
  const recovery = new URL((await makeRecovery.json()).url).hash.slice(1);
  const results = await Promise.all([1, 2].map(() => request('/api/gast/herstel', 'POST', '', { token: recovery })));
  assert.deepEqual(results.map(r => r.status).sort(), [200, 404]);
  const restored = cookieJar(results.find(r => r.ok));
  assert.equal((await (await request(path, 'GET', restored)).json()).viewer_player_id, firstId);
  assert.equal((await request(path + '/availability', 'PUT', guest, vote)).status, 403);
  await prisma.sessionInvitation.update({ where: { tokenHash: hash }, data: { revokedAt: new Date() } });
  assert.equal((await request(path, 'GET', waiting)).status, 404);
  assert.equal((await request(path, 'GET', restored)).status, 200);
  assert.equal((await request('/uitnodiging/' + token)).status, 404);
  console.log('Geslaagd: privéavond, parallel deelnemen, naamgenoten, eigen stem, eenmalig herstel en ingetrokken uitnodiging.');
} finally {
  await prisma.session.delete({ where: { id: session.id } });
  await prisma.$disconnect();
}
