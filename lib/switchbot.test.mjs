import assert from "node:assert/strict";
import crypto from "node:crypto";
import test from "node:test";
import {
  createSwitchBotHeaders,
  createSwitchBotSign,
  fetchSwitchBotDevices,
  getSwitchBotConfig,
  normalizeDevices,
  sendSwitchBotCommand,
} from "./switchbot.js";

test("getSwitchBotConfig reads supported env names", () => {
  assert.deepEqual(
    getSwitchBotConfig({
      SWITCHBOT_OPEN_TOKEN: "token",
      SWITCHBOT_SECRET_KEY: "secret",
    }),
    {
      token: "token",
      secret: "secret",
      isConfigured: true,
    },
  );
});

test("createSwitchBotSign uses SwitchBot v1.1 HMAC payload", () => {
  const expected = crypto
    .createHmac("sha256", "secret")
    .update("token123nonce")
    .digest("base64");

  assert.equal(
    createSwitchBotSign({
      token: "token",
      secret: "secret",
      timestamp: "123",
      nonce: "nonce",
    }),
    expected,
  );
});

test("createSwitchBotHeaders includes auth signature headers", () => {
  const headers = createSwitchBotHeaders({
    token: "token",
    secret: "secret",
    now: () => 123,
    randomUUID: () => "nonce",
  });

  assert.equal(headers.Authorization, "token");
  assert.equal(headers.t, "123");
  assert.equal(headers.nonce, "nonce");
  assert.equal(
    headers.sign,
    createSwitchBotSign({
      token: "token",
      secret: "secret",
      timestamp: "123",
      nonce: "nonce",
    }),
  );
});

test("normalizeDevices merges physical and infrared device actions", () => {
  const devices = normalizeDevices({
    deviceList: [
      {
        deviceId: "bot-1",
        deviceName: "Desk Bot",
        deviceType: "Bot",
        enableCloudService: true,
        hubDeviceId: "hub-1",
      },
    ],
    infraredRemoteList: [
      {
        deviceId: "tv-1",
        deviceName: "Living TV",
        remoteType: "TV",
        hubDeviceId: "hub-1",
      },
    ],
  });

  assert.equal(devices.length, 2);
  assert.deepEqual(devices[0].commands, ["turnOn", "turnOff", "press"]);
  assert.deepEqual(devices[1].commands, ["turnOn", "turnOff"]);
});

test("fetchSwitchBotDevices calls devices endpoint and normalizes response", async () => {
  const calls = [];
  const result = await fetchSwitchBotDevices({
    env: {
      SWITCHBOT_TOKEN: "token",
      SWITCHBOT_SECRET: "secret",
    },
    fetchImpl: async (url, init) => {
      calls.push({ url, init });

      return Response.json({
        statusCode: 100,
        body: {
          deviceList: [
            {
              deviceId: "plug-1",
              deviceName: "Kitchen Plug",
              deviceType: "Plug",
            },
          ],
          infraredRemoteList: [],
        },
        message: "success",
      });
    },
  });

  assert.equal(calls[0].url, "https://api.switch-bot.com/v1.1/devices");
  assert.equal(calls[0].init.headers.Authorization, "token");
  assert.equal(result.devices[0].name, "Kitchen Plug");
  assert.deepEqual(result.devices[0].commands, ["turnOn", "turnOff"]);
});

test("sendSwitchBotCommand posts command payload", async () => {
  const calls = [];
  await sendSwitchBotCommand({
    deviceId: "device 1",
    command: "turnOn",
    env: {
      SWITCHBOT_TOKEN: "token",
      SWITCHBOT_SECRET: "secret",
    },
    fetchImpl: async (url, init) => {
      calls.push({ url, init });

      return Response.json({
        statusCode: 100,
        body: {},
        message: "success",
      });
    },
  });

  assert.equal(
    calls[0].url,
    "https://api.switch-bot.com/v1.1/devices/device%201/commands",
  );
  assert.equal(calls[0].init.method, "POST");
  assert.deepEqual(JSON.parse(calls[0].init.body), {
    command: "turnOn",
    parameter: "default",
    commandType: "command",
  });
});
