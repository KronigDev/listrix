import { startStack } from '../apps/web/scripts/stack.ts';

/** Ein frischer Stack für alle Specs außer denen, die eigene Stacks brauchen (Neustart). */
export default async function globalSetup(): Promise<() => Promise<void>> {
  const stack = await startStack({ port: 8092 });
  process.env.LX_ORIGIN = stack.origin;
  process.env.LX_SETUP_TOKEN = stack.setupToken;
  return stack.stop;
}
