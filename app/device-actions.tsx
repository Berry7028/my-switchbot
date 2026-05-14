"use client";

import { useActionState } from "react";
import { useFormStatus } from "react-dom";
import { runDeviceCommand, type CommandResult } from "./actions";

type Props = {
  deviceId: string;
  commands: string[];
};

const initialState: CommandResult = {
  ok: false,
  message: "",
};

function SubmitButton({ command }: { command: string }) {
  const { pending } = useFormStatus();

  return (
    <button className="command-button" disabled={pending} type="submit">
      {pending ? "送信中" : command}
    </button>
  );
}

export function DeviceActions({ deviceId, commands }: Props) {
  const [state, formAction] = useActionState(runDeviceCommand, initialState);

  if (commands.length === 0) {
    return (
      <p className="empty-actions">このデバイスの標準操作は未定義です。</p>
    );
  }

  return (
    <div className="command-stack">
      <div className="command-grid" aria-label="Device commands">
        {commands.map((command) => (
          <form action={formAction} key={command}>
            <input name="deviceId" type="hidden" value={deviceId} />
            <input name="command" type="hidden" value={command} />
            <input name="commandType" type="hidden" value="command" />
            <input name="parameter" type="hidden" value="default" />
            <SubmitButton command={command} />
          </form>
        ))}
      </div>
      {state.message ? (
        <p className={state.ok ? "command-result ok" : "command-result error"}>
          {state.message}
        </p>
      ) : null}
    </div>
  );
}
