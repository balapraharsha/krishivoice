// @ts-check
import { handle } from './backend/routes.mjs'

export default {
  /** @param {Request} req @param {import('./backend/contracts').WorkerEnv} env */
  async fetch(req, env) {
    if (!new URL(req.url).pathname.startsWith('/api/'))
      return new Response('Missing', { status: 404 })
    try {
      return await handle(req, env)
    } catch (error) {
      if (error instanceof Response) return error
      return Response.json(
        { detail: 'Service unavailable. Keep the draft and refresh.' },
        { status: 503 },
      )
    }
  },
}
