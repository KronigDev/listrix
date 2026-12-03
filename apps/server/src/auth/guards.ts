import type { FastifyReply, FastifyRequest } from 'fastify';
import { AppError } from '../http/errors.ts';
import type { ResolvedSession } from './sessions.ts';

export const SESSION_COOKIE = 'lx_sid';

declare module 'fastify' {
  interface FastifyRequest {
    auth: ResolvedSession | null;
  }
}

export function currentAuth(req: FastifyRequest): ResolvedSession {
  if (!req.auth) throw new AppError('UNAUTHORIZED', 401, 'Anmeldung erforderlich');
  return req.auth;
}

export async function requireUser(req: FastifyRequest, _reply: FastifyReply): Promise<void> {
  currentAuth(req);
  await Promise.resolve();
}

export async function requireAdmin(req: FastifyRequest, _reply: FastifyReply): Promise<void> {
  if (currentAuth(req).user.role !== 'admin') throw new AppError('FORBIDDEN', 403, 'Nur für Administratoren');
  await Promise.resolve();
}
