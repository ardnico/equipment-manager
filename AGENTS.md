# AGENTS.md

## Project Goal

WebXR/3D view based equipment management system for lab devices placed on a white three-tier desk.

The system is not a server rack manager. It is a lab/test-equipment management system.

## Core Concept

Manage the following hierarchy:

```text
Room
  └ Desk
      ├ Upper tier
      │   ├ Slot 01
      │   ├ Slot 02
      │   └ Slot 03
      ├ Middle tier
      │   ├ Slot 01
      │   ├ Slot 02
      │   └ Slot 03
      └ Lower tier
          ├ Slot 01
          ├ Slot 02
          └ Slot 03
```

## MVP Scope

- One room
- One white three-tier desk
- 9 equipment slots
- PLC/MI5000-like generic equipment model
- Mock data first
- 3D desk view
- Device status labels
- Device detail panel
- Reservation panel
- Wiring information panel
- 2D edit screens later

## Non Goals

- Do not implement SSH.
- Do not implement browser terminal.
- Do not implement production authentication in MVP.
- Do not implement complex AR overlay in MVP.
- Do not implement detailed 3D cable routing in MVP.
- Do not overbuild multi-site management.
- Do not prioritize visual fidelity over data correctness.

## Implementation Policy

- Build usable equipment management first.
- 3D/WebXR is a visualization layer, not the domain model.
- Start with mock data.
- Keep components small.
- Keep domain types explicit.
- Avoid hidden global mutable state.
- Add tests for mapping and selection logic.
- Update `docs/progress.md` after each phase.

## Recommended Tech Stack

Frontend:

- Next.js
- React
- TypeScript
- Three.js
- React Three Fiber
- @react-three/drei
- Zustand
- TanStack Query

Backend later:

- Rust + Axum, or Node.js + NestJS
- PostgreSQL

## Definition of Done for MVP

MVP is complete when:

- `npm run dev` starts the frontend.
- Main dashboard renders without runtime errors.
- Three-tier white desk is visible.
- 9 slots are visible.
- Devices are placed from mock data or API data.
- Clicking a device updates the detail panel.
- Reservation panel displays selected device schedule.
- Wiring panel displays selected device connections.
- README contains setup and run instructions.
- Basic tests pass.
- `docs/progress.md` contains implementation history.

## Required Work Log

After each phase, update:

```text
docs/progress.md
```

Include:

- Date
- Phase
- Implemented items
- Changed files
- Commands run
- Test result
- Remaining issues
