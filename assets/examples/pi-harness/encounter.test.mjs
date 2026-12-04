import test from 'node:test';
import assert from 'node:assert/strict';
import { analyzeSnapshot, calculateCpa, demoSnapshot } from './encounter.mjs';
const request = { snapshotId: 'snap-001', targetId: 't1', observedSimTimeSec: 100 };
const clone = () => structuredClone(demoSnapshot);
const near = (a, b) => assert.ok(Math.abs(a - b) < 1e-9, `${a} != ${b}`);

test('fixed scenario has an analytical CPA of 600 metres', () => {
  const result = analyzeSnapshot(demoSnapshot, request);
  near(result.dcpaNm, 600 / 1852); near(result.tcpaMin, (1200 / (14 * 1852 / 3600)) / 60);
  assert.equal(result.status, 'within_horizon');
});
test('swapping the two vessels leaves CPA and TCPA unchanged', () => {
  const { ownship, targets } = demoSnapshot;
  const a = calculateCpa(ownship, targets[0]), b = calculateCpa(targets[0], ownship);
  near(a.dcpaNm, b.dcpaNm); near(a.tcpaMin, b.tcpaMin);
});
test('translation of coordinates leaves the result unchanged', () => {
  const s = clone(); [s.ownship, ...s.targets].forEach(v => { v.positionM[0] += 10000; v.positionM[1] -= 20000; });
  const a = analyzeSnapshot(s, request), b = analyzeSnapshot(demoSnapshot, request);
  near(a.dcpaNm, b.dcpaNm); near(a.tcpaMin, b.tcpaMin);
});
test('equal velocity returns constant range without infinity', () => {
  const s = clone(); s.targets[0].sogKn = s.ownship.sogKn; s.targets[0].cogDeg = s.ownship.cogDeg;
  const r = analyzeSnapshot(s, request); assert.equal(r.status, 'constant_range'); assert.equal(r.tcpaMin, null); near(r.dcpaNm, Math.hypot(1200,600) / 1852);
});
test('past CPA is signed and horizon minimum starts at current range', () => {
  const s = clone(); s.targets[0].positionM[0] = -1200;
  const r = analyzeSnapshot(s, request); assert.ok(r.tcpaMin < 0); assert.equal(r.status, 'past_cpa'); near(r.minDistanceWithinHorizonNm, Math.hypot(1200,600) / 1852);
});
test('short horizon clips the time of minimum distance', () => {
  const r = analyzeSnapshot(demoSnapshot, { ...request, horizonSec: 30 });
  assert.equal(r.status, 'beyond_horizon'); near(r.timeWithinHorizonMin, .5); assert.ok(r.minDistanceWithinHorizonNm > r.dcpaNm);
});
test('mismatched snapshot cannot be used', () => assert.throws(() => analyzeSnapshot(demoSnapshot, { ...request, snapshotId: 'old' }), { code: 'snapshot_mismatch' }));
test('stale and future snapshots are rejected using simulation time', () => {
  for (const observedSimTimeSec of [99, 106]) assert.throws(() => analyzeSnapshot(demoSnapshot, { ...request, observedSimTimeSec }), { code: 'stale_snapshot' });
});
test('unknown target is an explicit domain error', () => assert.throws(() => analyzeSnapshot(demoSnapshot, { ...request, targetId: 'missing' }), { code: 'target_not_found' }));
test('non-finite values, negative speed and invalid course are rejected', () => {
  for (const [key, value] of [['sogKn', NaN], ['sogKn', -1], ['cogDeg', 360]]) {
    const s = clone(); s.targets[0][key] = value; assert.throws(() => analyzeSnapshot(s, request), { code: 'invalid_input' });
  }
});
test('duplicate vessel ids and invalid horizon are rejected', () => {
  const s = clone(); s.targets[0].id = 'own'; assert.throws(() => analyzeSnapshot(s, request), { code: 'invalid_input' });
  assert.throws(() => analyzeSnapshot(demoSnapshot, { ...request, horizonSec: 0 }), { code: 'invalid_input' });
});
test('pre-cancelled work stays cancelled', () => {
  const controller = new AbortController(); controller.abort();
  assert.throws(() => analyzeSnapshot(demoSnapshot, request, controller.signal), { name: 'AbortError' });
});
