const devices = [
  { name: "Living Room Hub", type: "Hub 2", status: "Online", value: "24.1C" },
  { name: "Desk Meter", type: "Meter Plus", status: "Online", value: "52%" },
  {
    name: "Bedroom Curtain",
    type: "Curtain 3",
    status: "Idle",
    value: "Closed",
  },
];

const actions = [
  "API token を環境変数に移す",
  "デバイス一覧 API を接続する",
  "操作コマンドの送信画面を作る",
];

export default function Home() {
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
          <span>API scaffold</span>
          <strong>Ready</strong>
        </div>
      </section>

      <section className="grid">
        <div className="panel">
          <div className="panel-header">
            <h2>Devices</h2>
            <span>{devices.length} items</span>
          </div>
          <div className="device-list">
            {devices.map((device) => (
              <article className="device-card" key={device.name}>
                <div>
                  <h3>{device.name}</h3>
                  <p>{device.type}</p>
                </div>
                <div className="device-meta">
                  <strong>{device.value}</strong>
                  <span>{device.status}</span>
                </div>
              </article>
            ))}
          </div>
        </div>

        <div className="panel">
          <div className="panel-header">
            <h2>Next Steps</h2>
          </div>
          <ol className="action-list">
            {actions.map((action) => (
              <li key={action}>{action}</li>
            ))}
          </ol>
        </div>
      </section>
    </main>
  );
}
