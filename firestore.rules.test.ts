// Adversarial security test suite specification for AI Sahaayi 2.0 Firestore rules.
// Designed for @firebase/rules-unit-testing against local Firestore emulator.
export const DIRTY_DOZEN_CASES = [
  { name: 'Unauthenticated read on /users/u1', path: 'users/u1', operation: 'get', expected: 'PERMISSION_DENIED' },
  { name: 'Cross-user read on /users/u2/saved_items/s1 by u1', path: 'users/u2/saved_items/s1', operation: 'get', expected: 'PERMISSION_DENIED' },
  { name: 'Self-role escalation to admin on /users/u1 create', path: 'users/u1', operation: 'create', expected: 'PERMISSION_DENIED' },
  { name: 'Shadow field isVerified on planner_tasks create', path: 'users/u1/planner_tasks/t1', operation: 'create', expected: 'PERMISSION_DENIED' },
  { name: 'Spoofed uid inside saved_items payload', path: 'users/u1/saved_items/s1', operation: 'create', expected: 'PERMISSION_DENIED' },
  { name: 'Unverified email user write to saved_items', path: 'users/u1/saved_items/s1', operation: 'create', expected: 'PERMISSION_DENIED' },
  { name: 'Oversized title > 300 chars in planner_tasks', path: 'users/u1/planner_tasks/t1', operation: 'create', expected: 'PERMISSION_DENIED' },
  { name: 'Client-forged createdAt timestamp != request.time', path: 'users/u1/planner_tasks/t1', operation: 'create', expected: 'PERMISSION_DENIED' },
  { name: 'Non-admin write to /resources/r1', path: 'resources/r1', operation: 'create', expected: 'PERMISSION_DENIED' },
  { name: 'Non-admin status update on /reports/rep1', path: 'reports/rep1', operation: 'update', expected: 'PERMISSION_DENIED' },
  { name: 'Attempted mutation on immutable /admin_audit_logs/l1', path: 'admin_audit_logs/l1', operation: 'update', expected: 'PERMISSION_DENIED' },
  { name: 'Path injection doc ID on single-doc target', path: 'users/u1/saved_items/bad$id', operation: 'get', expected: 'PERMISSION_DENIED' },
];
