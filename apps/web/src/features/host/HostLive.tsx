import type { HostView } from '@listrix/game-engine';
import type { GameSocketApi } from '../../lib/socket.ts';
import type { RoomInfo } from './InvitePanel.tsx';
import type { useCommand } from './useCommand.ts';

/** Platzhalter bis Task 8 (Live-Regie). */
export function HostLive({
  view,
}: {
  room: RoomInfo;
  view: HostView;
  socket: GameSocketApi<HostView>;
  cmd: ReturnType<typeof useCommand>;
}) {
  return <p className="px-6 py-8">{view.phase}</p>;
}
