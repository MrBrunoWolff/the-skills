---
name: web-game
description: Build and test browser games with Canvas 2D, Three.js or WebGPU, including optional shared presence and proximity voice. Use for game loops, controls, rendering, multiplayer and gameplay performance.
---

Start by finding the simulation tick, renderer, input handlers and scene teardown. Identify which state is authoritative. Preserve the project's renderer and controls unless the task requires changing them.

## Playable changes

- Reproduce the interaction before tuning it. Describe the goal, failure or finish condition and restart path. Keep scoring and collision math testable without a browser.
- Integrate motion in world units on a fixed step. Bound catch-up after a stall, clear held input on blur or pointer cancellation, and define what happens to clocks and networking when hidden. For competitive timing use an authoritative clock.
- Convert pointer coordinates through the canvas bounds and camera. Use a ray against the play plane for perspective cameras. Capture the active pointer, support keyboard input and leave page gestures available outside the game.
- Keep static scene resources out of the frame loop. Cap pixel density, inspect draw calls and frame times on representative hardware, and dispose of GPU buffers, textures, listeners and audio on scene changes. Test unsupported graphics APIs explicitly.

## Shared rooms and audio

- Separate local prediction from authoritative outcomes. Throttle pose snapshots independently of frame rate. Validate membership, finite bounds, size and rate on the server. Regenerate bindings after schema changes.
- Keep signaling recipient-scoped and short-lived. Choose one offerer per pair and buffer ICE until the remote description exists. Never log session descriptions, tokens or candidates.
- Require deliberate microphone activation. Distinguish playback attenuation from access control. Stop tracks on opt-out, close peers on departure and test denied permission, disconnects and rejoining. Use short-lived TURN credentials when relay coverage is required.

## Evidence

Run the project's checks. Play through a goal and restart on a production build. Exercise keyboard and narrow touch layouts, pause, background return and resize. For network changes use two independent sessions, check actual remote state and inbound media counters, then disconnect one. Report tested devices and any unverified paths.
