// Educational planar constant-velocity calculation. Units: metres, knots, degrees.
export class DomainError extends Error {
  constructor(code, message) { super(message); this.name = 'DomainError'; this.code = code; }
}
export const demoSnapshot = {
  episodeId: 'demo-001', snapshotId: 'snap-001', simTimeSec: 100,
  frame: 'local-enu',
  ownship: { id: 'own', positionM: [0, 0], sogKn: 8, cogDeg: 90 },
  targets: [{ id: 't1', positionM: [1200, 600], sogKn: 6, cogDeg: 270 }],
};
const KNOT_MS = 1852 / 3600;
function finite(value, label) {
  if (typeof value !== 'number' || !Number.isFinite(value)) throw new DomainError('invalid_input', label + ' must be finite');
}
function checkVessel(vessel) {
  if (!vessel || typeof vessel.id !== 'string' || !vessel.id || !Array.isArray(vessel.positionM) || vessel.positionM.length !== 2) {
    throw new DomainError('invalid_input', 'vessel id and ENU position are required');
  }
  vessel.positionM.forEach(v => finite(v, 'position'));
  finite(vessel.sogKn, 'sogKn'); finite(vessel.cogDeg, 'cogDeg');
  if (vessel.sogKn < 0 || vessel.cogDeg < 0 || vessel.cogDeg >= 360) throw new DomainError('invalid_input', 'speed or course outside range');
}
function velocity(vessel) {
  const angle = vessel.cogDeg * Math.PI / 180;
  return [Math.sin(angle) * vessel.sogKn * KNOT_MS, Math.cos(angle) * vessel.sogKn * KNOT_MS];
}
export function calculateCpa(own, target, horizonSec = 900) {
  checkVessel(own); checkVessel(target); finite(horizonSec, 'horizonSec');
  if (horizonSec <= 0 || horizonSec > 3600) throw new DomainError('invalid_input', 'horizonSec must be within (0, 3600]');
  const r = target.positionM.map((v, i) => v - own.positionM[i]);
  const vo = velocity(own), vt = velocity(target), v = vt.map((x, i) => x - vo[i]);
  const vv = v[0] * v[0] + v[1] * v[1];
  const rangeM = Math.hypot(...r);
  if (vv < 1e-10) return {
    status: 'constant_range', tcpaMin: null, dcpaNm: rangeM / 1852,
    minDistanceWithinHorizonNm: rangeM / 1852, timeWithinHorizonMin: 0,
    horizonSec, assumption: 'planar constant velocity; no manoeuvring dynamics',
  };
  const t = -(r[0] * v[0] + r[1] * v[1]) / vv;
  const boundedT = Math.max(0, Math.min(horizonSec, t));
  const distanceAt = sec => Math.hypot(r[0] + v[0] * sec, r[1] + v[1] * sec) / 1852;
  const result = {
    status: t < 0 ? 'past_cpa' : t > horizonSec ? 'beyond_horizon' : 'within_horizon',
    tcpaMin: t / 60, dcpaNm: distanceAt(t),
    minDistanceWithinHorizonNm: distanceAt(boundedT), timeWithinHorizonMin: boundedT / 60,
    horizonSec, assumption: 'planar constant velocity; no manoeuvring dynamics',
  };
  if (![result.tcpaMin, result.dcpaNm, result.minDistanceWithinHorizonNm].every(Number.isFinite)) {
    throw new DomainError('invalid_input', 'numeric range exceeded');
  }
  return result;
}
export function analyzeSnapshot(snapshot, request, signal) {
  signal?.throwIfAborted();
  if (!snapshot || !request || typeof request !== 'object' || snapshot.frame !== 'local-enu') throw new DomainError('invalid_input', 'local-enu snapshot and request required');
  if (typeof snapshot.snapshotId !== 'string' || !snapshot.snapshotId || typeof snapshot.episodeId !== 'string' || !snapshot.episodeId) throw new DomainError('invalid_input', 'snapshot identity required');
  if (request.snapshotId !== snapshot.snapshotId) throw new DomainError('snapshot_mismatch', 'request a new snapshot');
  finite(snapshot.simTimeSec, 'simTimeSec'); finite(request.observedSimTimeSec, 'observedSimTimeSec');
  const ageSec = request.observedSimTimeSec - snapshot.simTimeSec;
  if (ageSec < 0 || ageSec > 5) throw new DomainError('stale_snapshot', 'snapshot must be within the previous five simulated seconds');
  if (!Array.isArray(snapshot.targets)) throw new DomainError('invalid_input', 'targets must be an array');
  const all = [snapshot.ownship, ...snapshot.targets]; all.forEach(checkVessel);
  if (new Set(all.map(v => v.id)).size !== all.length) throw new DomainError('invalid_input', 'duplicate vessel id');
  const target = snapshot.targets.find(v => v.id === request.targetId);
  if (!target) throw new DomainError('target_not_found', 'target does not exist in this snapshot');
  const result = calculateCpa(snapshot.ownship, target, request.horizonSec ?? 900);
  signal?.throwIfAborted();
  return { episodeId: snapshot.episodeId, snapshotId: snapshot.snapshotId, targetId: target.id, simTimeSec: snapshot.simTimeSec, ...result };
}
