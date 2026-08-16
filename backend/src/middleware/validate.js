/**
 * Wraps a Zod schema into an Express middleware. Validates req.body
 * (or another target) and returns a generic 400 on failure, never
 * leaking internal validation internals.
 */
export function validate(schema, target = 'body') {
  return (req, res, next) => {
    const result = schema.safeParse(req[target]);
    if (!result.success) {
      return res.status(400).json({
        error: 'Invalid request data.',
        details: result.error.issues.map((issue) => ({
          field: issue.path.join('.'),
          message: issue.message,
        })),
      });
    }
    req[target] = result.data;
    return next();
  };
}
