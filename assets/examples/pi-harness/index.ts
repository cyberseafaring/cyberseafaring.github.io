// Put this file and encounter.mjs together in .pi/extensions/encounter-demo/.
import type { ExtensionAPI } from '@earendil-works/pi-coding-agent';
import { Type } from 'typebox';
import { analyzeSnapshot, demoSnapshot, DomainError } from './encounter.mjs';

export default function (pi: ExtensionAPI) {
  pi.registerTool({
    name: 'get_demo_snapshot', label: 'Get demo snapshot',
    description: 'Return a fixed educational ENU snapshot. This is a frozen demo, not live vessel data.',
    parameters: Type.Object({}),
    async execute(_id, _params, signal) {
      signal?.throwIfAborted();
      return { content: [{ type: 'text', text: JSON.stringify(demoSnapshot) }], details: { snapshotId: demoSnapshot.snapshotId } };
    },
  });
  pi.registerTool({
    name: 'analyze_demo_encounter', label: 'Analyze demo encounter',
    description: 'Calculate planar constant-velocity CPA for a target in the frozen demo snapshot. First call get_demo_snapshot; copy snapshotId and its simTimeSec into observedSimTimeSec. Return signed TCPA and finite-horizon minimum distance; this tool does not determine COLREGs compliance or manoeuvring safety.',
    parameters: Type.Object({
      snapshotId: Type.String(), targetId: Type.String(),
      observedSimTimeSec: Type.Number(),
      horizonSec: Type.Optional(Type.Number({ exclusiveMinimum: 0, maximum: 3600 })),
    }),
    async execute(_id, params, signal) {
      try {
        const result = analyzeSnapshot(demoSnapshot, params, signal);
        return { content: [{ type: 'text', text: JSON.stringify(result) }], details: result };
      } catch (error) {
        // Cancellation and unexpected programming errors retain their original control flow.
        if (!(error instanceof DomainError)) throw error;
        return {
          isError: true,
          content: [{ type: 'text', text: JSON.stringify({ status: 'error', code: error.code, message: error.message }) }],
          details: { code: error.code },
        };
      }
    },
  });
}
