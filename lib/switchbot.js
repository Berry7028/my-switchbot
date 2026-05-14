import crypto from "node:crypto";

export const SWITCHBOT_API_BASE_URL = "https://api.switch-bot.com/v1.1";

const DEFAULT_PARAMETER = "default";

const COMMANDS_BY_TYPE = new Map([
  ["Bot", ["turnOn", "turnOff", "press"]],
  ["Curtain", ["turnOn", "turnOff"]],
  ["Curtain 3", ["turnOn", "turnOff"]],
  ["Humidifier", ["turnOn", "turnOff"]],
  ["Humidifier2", ["turnOn", "turnOff"]],
  ["Plug", ["turnOn", "turnOff"]],
  ["Plug Mini (US)", ["turnOn", "turnOff"]],
  ["Plug Mini (JP)", ["turnOn", "turnOff"]],
  ["Plug Mini (EU)", ["turnOn", "turnOff"]],
  ["Relay Switch 1PM", ["turnOn", "turnOff"]],
  ["Relay Switch 1", ["turnOn", "turnOff"]],
  ["Garage Door Opener", ["turnOn", "turnOff"]],
  ["Floor Lamp", ["turnOn", "turnOff"]],
  ["Strip Light", ["turnOn", "turnOff"]],
  ["Strip Light 3", ["turnOn", "turnOff"]],
  ["Color Bulb", ["turnOn", "turnOff"]],
  ["Ceiling Light", ["turnOn", "turnOff"]],
  ["Ceiling Light Pro", ["turnOn", "turnOff"]],
  ["RGBICWW Strip Light", ["turnOn", "turnOff"]],
  ["RGBICWW Floor Lamp", ["turnOn", "turnOff"]],
  ["RGBIC Neon Wire Rope Light", ["turnOn", "turnOff"]],
  ["RGBIC Neon Rope Light", ["turnOn", "turnOff"]],
  ["Smart Radiator Thermostat", ["turnOn", "turnOff"]],
  ["Battery Circulator Fan", ["turnOn", "turnOff"]],
  ["Circulator Fan", ["turnOn", "turnOff"]],
  ["Standing Circulator Fan", ["turnOn", "turnOff"]],
  ["Candle Warmer Lamp", ["turnOn", "turnOff"]],
]);

/**
 * @typedef {Object} SwitchBotDevice
 * @property {string} id
 * @property {string} name
 * @property {string} type
 * @property {"physical" | "infrared"} source
 * @property {string | undefined} hubDeviceId
 * @property {boolean | undefined} enableCloudService
 * @property {string[]} commands
 */

export function getSwitchBotConfig(env = process.env) {
  const token = env.SWITCHBOT_TOKEN ?? env.SWITCHBOT_OPEN_TOKEN;
  const secret =
    env.SWITCHBOT_SECRET ??
    env.SWITCHBOT_SECRET_KEY ??
    env.SWITCHBOT_CLIENT_SECRET;

  return {
    token,
    secret,
    isConfigured: Boolean(token && secret),
  };
}

export function createSwitchBotSign({ token, secret, timestamp, nonce }) {
  return crypto
    .createHmac("sha256", secret)
    .update(`${token}${timestamp}${nonce}`)
    .digest("base64");
}

export function createSwitchBotHeaders({
  token,
  secret,
  now = Date.now,
  randomUUID = crypto.randomUUID,
} = {}) {
  if (!token || !secret) {
    throw new Error(
      "SWITCHBOT_TOKEN and SWITCHBOT_SECRET environment variables are required.",
    );
  }

  const timestamp = String(now());
  const nonce = randomUUID();

  return {
    Authorization: token,
    sign: createSwitchBotSign({ token, secret, timestamp, nonce }),
    nonce,
    t: timestamp,
    "Content-Type": "application/json; charset=utf8",
  };
}

export function getAvailableCommands(device) {
  const exactCommands = COMMANDS_BY_TYPE.get(device.type);

  if (exactCommands) {
    return exactCommands;
  }

  if (device.source === "infrared") {
    return ["turnOn", "turnOff"];
  }

  return [];
}

export function normalizeDevices(body) {
  const physicalDevices = Array.isArray(body?.deviceList)
    ? body.deviceList
    : [];
  const infraredDevices = Array.isArray(body?.infraredRemoteList)
    ? body.infraredRemoteList
    : [];

  return [
    ...physicalDevices.map((device) => {
      const normalized = {
        id: String(device.deviceId),
        name: device.deviceName || "Unnamed device",
        type: device.deviceType || "Unknown",
        source: "physical",
        hubDeviceId: device.hubDeviceId,
        enableCloudService: device.enableCloudService,
      };

      return {
        ...normalized,
        commands: getAvailableCommands(normalized),
      };
    }),
    ...infraredDevices.map((device) => {
      const normalized = {
        id: String(device.deviceId),
        name: device.deviceName || "Unnamed remote",
        type: device.remoteType || "Infrared remote",
        source: "infrared",
        hubDeviceId: device.hubDeviceId,
        enableCloudService: true,
      };

      return {
        ...normalized,
        commands: getAvailableCommands(normalized),
      };
    }),
  ];
}

async function parseSwitchBotResponse(response) {
  const payload = await response.json().catch(() => null);

  if (!response.ok) {
    throw new Error(
      payload?.message ||
        `SwitchBot API request failed with ${response.status}.`,
    );
  }

  if (payload?.statusCode && payload.statusCode !== 100) {
    throw new Error(
      payload.message || `SwitchBot API returned ${payload.statusCode}.`,
    );
  }

  return payload;
}

export async function fetchSwitchBotDevices({
  env = process.env,
  fetchImpl = fetch,
} = {}) {
  const config = getSwitchBotConfig(env);

  if (!config.isConfigured) {
    return {
      devices: [],
      configured: false,
      error: "SWITCHBOT_TOKEN と SWITCHBOT_SECRET を env に設定してください。",
    };
  }

  try {
    const response = await fetchImpl(`${SWITCHBOT_API_BASE_URL}/devices`, {
      headers: createSwitchBotHeaders(config),
      cache: "no-store",
    });
    const payload = await parseSwitchBotResponse(response);

    return {
      devices: normalizeDevices(payload?.body),
      configured: true,
      error: null,
    };
  } catch (error) {
    return {
      devices: [],
      configured: true,
      error:
        error instanceof Error
          ? error.message
          : "SwitchBot API からデバイスを取得できませんでした。",
    };
  }
}

export async function sendSwitchBotCommand({
  deviceId,
  command,
  parameter = DEFAULT_PARAMETER,
  commandType = "command",
  env = process.env,
  fetchImpl = fetch,
}) {
  const config = getSwitchBotConfig(env);

  if (!config.isConfigured) {
    throw new Error(
      "SWITCHBOT_TOKEN と SWITCHBOT_SECRET を env に設定してください。",
    );
  }

  if (!deviceId || !command) {
    throw new Error("deviceId and command are required.");
  }

  const response = await fetchImpl(
    `${SWITCHBOT_API_BASE_URL}/devices/${encodeURIComponent(deviceId)}/commands`,
    {
      method: "POST",
      headers: createSwitchBotHeaders(config),
      body: JSON.stringify({
        command,
        parameter,
        commandType,
      }),
    },
  );

  return parseSwitchBotResponse(response);
}
