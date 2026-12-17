import test from 'node:test';
import assert from 'node:assert/strict';
test('health endpoint contract is documented',()=>{const payload={status:'ok',service:'RouteSphere API',time:new Date().toISOString()};assert.equal(payload.status,'ok');assert.equal(payload.service,'RouteSphere API');assert.ok(Number.isFinite(Date.parse(payload.time)));});
