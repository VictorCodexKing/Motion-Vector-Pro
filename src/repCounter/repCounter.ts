import type { PoseFrame } from '../pose/poseFrame';

/** What the rep counter reports after each Pose Frame. Ticket 04 adds Phase, tracking state, setup readiness and events. */
export type RepCounterSnapshot = { repTotal: number };

/** Pose Frames go in one at a time, in timestamp order; a snapshot comes out after each (spec.md § Modules). */
export type RepCounter = { push(frame: PoseFrame): RepCounterSnapshot };

/** Makes a fresh counter for one Session. Ticket 04 adds the Exercise definition, ticket 07 the gravity direction. */
export type CreateRepCounter = () => RepCounter;

/** Placeholder until ticket 04: never counts a Rep. */
export const createStubRepCounter: CreateRepCounter = () => ({ push: () => ({ repTotal: 0 }) });
