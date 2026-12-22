---
name: flyground-map-editor
description: Maintain FlyGround Map Editor and verify changes to portable projects, browser interactions and shared source.
---

# Map Editor

1. Read the README. Check source ownership in upstream.lock.json and exports.json before editing.
2. Trace the relevant view into src/modules and the worker entry points. Keep host-specific behavior outside the exported modules.
3. Preserve validation at file boundaries, byte limits, cancellation and object URL disposal. Use synthetic fixtures that can be shared.
4. Exercise undo, redo, save, reload and a JSON round trip. Keep collision geometry and editor previews aligned.
5. Verify the supported desktop and touch paths. Run the documented checks and record any hardware-dependent tests that were skipped.
