import { ZodError } from 'zod'
import { ApiError } from '../utils/ApiError.js'

// Validates req.body / req.query / req.params against Zod schemas and
// replaces them with the parsed (coerced) result. Usage:
//   router.post('/', validate({ body: createIssueSchema }), controller)
export function validate(schemas) {
  return (req, res, next) => {
    try {
      if (schemas.body) req.body = schemas.body.parse(req.body)
      if (schemas.query) {
        // Express 5 exposes req.query as a getter-only property, so it
        // can't be reassigned directly — redefine it instead.
        const parsedQuery = schemas.query.parse(req.query)
        Object.defineProperty(req, 'query', {
          value: parsedQuery,
          writable: true,
          configurable: true,
          enumerable: true,
        })
      }
      if (schemas.params) req.params = schemas.params.parse(req.params)
      next()
    } catch (err) {
      if (err instanceof ZodError) {
        return next(
          ApiError.badRequest(
            'Validation failed.',
            err.issues.map((issue) => ({ path: issue.path.join('.'), message: issue.message }))
          )
        )
      }
      next(err)
    }
  }
}
