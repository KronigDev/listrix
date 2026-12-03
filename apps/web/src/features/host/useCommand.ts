import { useCallback, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import type { CommandAck } from '@listrix/shared';
import { errorMessage } from '../../lib/errors.ts';
import type { Command } from '../../lib/socket.ts';
import { toast } from '../../ui/index.ts';

/** Sendet Kommandos, sperrt bis zum ACK (je Schlüssel) und meldet Fehler lokalisiert. */
export function useCommand(send: (c: Command) => Promise<CommandAck>) {
  const { t } = useTranslation();
  const inflight = useRef(new Set<string>());
  const [busy, setBusy] = useState<ReadonlySet<string>>(() => new Set());
  const run = useCallback(
    async (command: Command, key: string = command.type): Promise<boolean> => {
      if (inflight.current.has(key)) return false;
      inflight.current.add(key);
      setBusy(new Set(inflight.current));
      try {
        const ack = await send(command);
        if (!ack.ok) toast(errorMessage(t, { code: ack.error }), 'danger');
        return ack.ok;
      } finally {
        inflight.current.delete(key);
        setBusy(new Set(inflight.current));
      }
    },
    [send, t],
  );
  return { run, isBusy: (key: string) => busy.has(key) };
}
