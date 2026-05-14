import { DeviceActions } from "./device-actions";
import { fetchSwitchBotDevices } from "../lib/switchbot";

export const dynamic = "force-dynamic";

export default async function Home() {
  const { devices, configured, error } = await fetchSwitchBotDevices();

  return (
    <main className="page-shell">
      <section className="hero">
        <div>
          <p className="eyebrow">SwitchBot API workspace</p>
          <h1>My SwitchBot</h1>
          <p className="lead">
            SwitchBot API v1.1
            のリファレンスを使いながら、デバイス一覧・状態確認・操作コマンドを実装していくための
            Next.js アプリです。
          </p>
        </div>
        <div className="status-panel" aria-label="API status">
          <span>API connection</span>
          <strong>{configured ? "Live" : "Env required"}</strong>
        </div>
      </section>

      <section className="grid">
        <div className="panel">
          <div className="panel-header">
            <h2>Devices</h2>
            <span>{devices.length} items</span>
          </div>
          {error ? <p className="notice">{error}</p> : null}
          {devices.length > 0 ? (
            <div className="device-list">
              {devices.map((device) => (
                <article className="device-card" key={device.id}>
                  <div className="device-main">
                    <div>
                      <h3>{device.name}</h3>
                      <p>{device.type}</p>
                    </div>
                    <div className="device-meta">
                      <strong>
                        {device.source === "infrared" ? "IR" : "API"}
                      </strong>
                      <span>
                        {device.enableCloudService === false
                          ? "Cloud off"
                          : "Ready"}
                      </span>
                    </div>
                  </div>
                  <DeviceActions
                    deviceId={device.id}
                    commands={device.commands}
                  />
                </article>
              ))}
            </div>
          ) : (
            <p className="empty-state">表示できるデバイスがありません。</p>
          )}
        </div>

        <div className="panel">
          <div className="panel-header">
            <h2>Environment</h2>
          </div>
          <dl className="env-list">
            <div>
              <dt>SWITCHBOT_TOKEN</dt>
              <dd>{configured ? "Set" : "Missing"}</dd>
            </div>
            <div>
              <dt>SWITCHBOT_SECRET</dt>
              <dd>{configured ? "Set" : "Missing"}</dd>
            </div>
          </dl>
        </div>
      </section>
    </main>
  );
}
