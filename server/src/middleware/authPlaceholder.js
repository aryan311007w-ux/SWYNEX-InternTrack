/**
 * Placeholder authentication and role-authorization middleware for Task 1.
 * Full JWT verification and bcrypt login flows will be implemented in Task 2.
 */
export function notImplementedYet(featureName) {
  return (_req, res) => {
    res.status(501).json({
      success: false,
      error: {
        code: 'NOT_IMPLEMENTED',
        message: `${featureName} is planned in the Task 1 architecture and scheduled for Task 2 implementation.`,
      },
    });
  };
}
