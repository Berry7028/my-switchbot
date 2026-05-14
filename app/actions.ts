"use server";

import { revalidatePath } from "next/cache";
import { sendSwitchBotCommand } from "../lib/switchbot";

export type CommandResult = {
  ok: boolean;
  message: string;
};

export async function runDeviceCommand(
  _previousState: CommandResult,
  formData: FormData,
): Promise<CommandResult> {
  const deviceId = String(formData.get("deviceId") ?? "");
  const command = String(formData.get("command") ?? "");
  const commandType = String(formData.get("commandType") ?? "command");
  const parameter = String(formData.get("parameter") ?? "default");

  try {
    await sendSwitchBotCommand({
      deviceId,
      command,
      commandType,
      parameter,
    });
    revalidatePath("/");

    return {
      ok: true,
      message: `${command} を送信しました。`,
    };
  } catch (error) {
    return {
      ok: false,
      message:
        error instanceof Error
          ? error.message
          : "コマンドの送信に失敗しました。",
    };
  }
}
