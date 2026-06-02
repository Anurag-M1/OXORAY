#!/usr/bin/env python3
"""Run the OXORAY remote browser stream with branded fallback pages."""

from __future__ import annotations

from html import escape
from http import HTTPStatus
from pathlib import Path
from urllib.parse import urlparse

from websockify.websocketproxy import ProxyRequestHandler, WebSocketProxy


WEB_ROOT = Path("/opt/OXORAY Engine Stream")
APP_ROOT = Path("/app")
FRONTEND_PUBLIC = APP_ROOT / "frontend" / "public"


class OxorayEngineStreamHandler(ProxyRequestHandler):
    def do_GET(self) -> None:
        route = urlparse(self.path).path
        if route in {"/favicon.ico", "/icon.svg"}:
            self._send_favicon()
            return
        if route in {"/", "/engine.html"}:
            self._send_html(self._viewer_html(), status=HTTPStatus.OK)
            return
        if route == "/" + "vn" + "c.html":
            self.send_response(HTTPStatus.MOVED_PERMANENTLY)
            self.send_header("Location", "/engine.html")
            self.send_header("Content-Length", "0")
            self.send_header("Cache-Control", "no-store")
            self.end_headers()
            return

        super().do_GET()

    def _send_favicon(self) -> None:
        icon_path = FRONTEND_PUBLIC / "icon.svg"
        if not icon_path.exists():
            self.send_error(HTTPStatus.NOT_FOUND)
            return

        body = icon_path.read_bytes()
        self.send_response(HTTPStatus.OK)
        self.send_header("Content-Type", "image/svg+xml")
        self.send_header("Content-Length", str(len(body)))
        self.send_header("Cache-Control", "public, max-age=3600")
        self.end_headers()
        if self.command != "HEAD":
            self.wfile.write(body)

    def send_error(self, code: int, message: str | None = None, explain: str | None = None) -> None:
        if code != HTTPStatus.NOT_FOUND:
            super().send_error(code, message, explain)
            return

        self._send_html(self._not_found_html(), status=HTTPStatus.NOT_FOUND)

    def _send_html(self, html: str, status: int = HTTPStatus.OK) -> None:
        body = html.encode("utf-8")
        self.send_response(status)
        self.send_header("Content-Type", "text/html; charset=utf-8")
        self.send_header("Content-Length", str(len(body)))
        self.send_header("Cache-Control", "no-store")
        self.end_headers()

        if self.command != "HEAD":
            self.wfile.write(body)

    def _viewer_html(self) -> str:
        return """<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>OXORAY Engine Stream</title>
    <link rel="icon" href="/icon.svg" type="image/svg+xml">
    <style>
      :root {
        color-scheme: dark;
        --bg: #0a0a0a;
        --panel: rgba(255, 255, 255, 0.04);
        --border: rgba(255, 255, 255, 0.1);
        --text: #ffffff;
        --muted: rgba(255, 255, 255, 0.62);
        --violet: #8b5cf6;
        --fuchsia: #d946ef;
      }

      * { box-sizing: border-box; }

      html,
      body,
      #screen {
        width: 100%;
        height: 100%;
        margin: 0;
      }

      body {
        overflow: hidden;
        background: #0a0a0a;
        color: var(--text);
        font-family: Inter, ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
      }

      #screen {
        background: #050505;
      }

      .status {
        position: fixed;
        inset: 16px auto auto 16px;
        z-index: 10;
        display: flex;
        align-items: center;
        gap: 10px;
        max-width: calc(100vw - 32px);
        padding: 10px 12px;
        border: 1px solid var(--border);
        border-radius: 10px;
        background: var(--panel);
        backdrop-filter: blur(12px);
        box-shadow: 0 20px 50px rgba(0, 0, 0, 0.28);
        color: var(--muted);
        font-size: 13px;
      }

      .mark {
        display: flex;
        width: 28px;
        height: 28px;
        align-items: center;
        justify-content: center;
        border-radius: 8px;
        background: linear-gradient(135deg, var(--violet), var(--fuchsia));
        color: #fff;
        font-size: 11px;
        font-weight: 800;
      }

      .dot {
        width: 8px;
        height: 8px;
        border-radius: 999px;
        background: var(--violet);
        box-shadow: 0 0 18px rgba(139, 92, 246, 0.75);
      }

      .error {
        position: fixed;
        inset: 0;
        display: none;
        place-items: center;
        padding: 24px;
        background:
          radial-gradient(circle at 20% 15%, rgba(139, 92, 246, 0.18), transparent 34rem),
          radial-gradient(circle at 78% 80%, rgba(217, 70, 239, 0.12), transparent 30rem),
          #0a0a0a;
      }

      .error-card {
        width: min(560px, 100%);
        border: 1px solid var(--border);
        border-radius: 12px;
        background: var(--panel);
        padding: 28px;
      }

      .error h1 {
        margin: 0;
        font-size: 28px;
      }

      .error p {
        margin: 12px 0 0;
        color: var(--muted);
        line-height: 1.6;
      }
    </style>
  </head>
  <body>
    <div id="screen"></div>
    <div class="status">
      <span class="mark">OX</span>
      <span class="dot"></span>
      <span id="status-text">Connecting to OXORAY Engine Stream...</span>
    </div>
    <div id="error" class="error">
      <div class="error-card">
        <div class="mark">OX</div>
        <h1>Engine stream is unavailable.</h1>
        <p>The Docker service is running, but the browser stream did not connect. Restart the app service and try again.</p>
      </div>
    </div>

    <script type="module">
      import RFB from './core/rfb.js';

      const screen = document.getElementById('screen');
      const statusText = document.getElementById('status-text');
      const error = document.getElementById('error');
      const protocol = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
      const url = `${protocol}//${window.location.host}/websockify`;

      const rfb = new RFB(screen, url, {
        shared: true,
        credentials: { password: '' },
      });

      rfb.scaleViewport = true;
      rfb.resizeSession = false;
      rfb.clipViewport = false;
      rfb.showDotCursor = true;

      rfb.addEventListener('connect', () => {
        statusText.textContent = 'Connected to OXORAY Engine Stream';
        setTimeout(() => {
          const badge = document.querySelector('.status');
          if (badge) badge.style.opacity = '0';
        }, 1400);
      });

      rfb.addEventListener('disconnect', () => {
        statusText.textContent = 'Engine stream disconnected';
        error.style.display = 'grid';
      });

      rfb.addEventListener('credentialsrequired', () => {
        rfb.sendCredentials({ password: '' });
      });
    </script>
  </body>
</html>
"""

    def _not_found_html(self) -> str:
        path = escape(self.path, quote=True)
        return f"""<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>Page not found - OXORAY Engine Stream</title>
    <link rel="icon" href="/icon.svg" type="image/svg+xml">
    <style>
      :root {{
        color-scheme: dark;
        --bg: #0a0a0a;
        --panel: rgba(255, 255, 255, 0.04);
        --border: rgba(255, 255, 255, 0.11);
        --text: #ffffff;
        --muted: rgba(255, 255, 255, 0.62);
        --faint: rgba(255, 255, 255, 0.42);
        --violet: #8b5cf6;
        --fuchsia: #d946ef;
      }}

      * {{ box-sizing: border-box; }}

      body {{
        min-height: 100vh;
        margin: 0;
        position: relative;
        background:
          radial-gradient(circle at 20% 15%, rgba(139, 92, 246, 0.18), transparent 34rem),
          radial-gradient(circle at 78% 80%, rgba(217, 70, 239, 0.12), transparent 30rem),
          #0a0a0a;
        color: var(--text);
        font-family: Inter, ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
      }}

      body::before {{
        content: "";
        position: fixed;
        inset: 0 0 auto;
        height: 1px;
        background: linear-gradient(90deg, transparent, rgba(139, 92, 246, 0.8), rgba(217, 70, 239, 0.8));
      }}

      main {{
        width: min(920px, calc(100vw - 32px));
        min-height: 100vh;
        margin: 0 auto;
        padding: 80px 24px;
        display: flex;
        flex-direction: column;
        justify-content: center;
      }}

      .brand {{
        display: flex;
        align-items: center;
        gap: 12px;
        margin-bottom: 32px;
      }}

      .mark {{
        display: flex;
        width: 44px;
        height: 44px;
        align-items: center;
        justify-content: center;
        border-radius: 12px;
        background: linear-gradient(135deg, var(--violet), var(--fuchsia));
        box-shadow: 0 18px 36px rgba(139, 92, 246, 0.2);
        color: #fff;
        font-weight: 800;
      }}

      .brand strong {{
        display: block;
        font-size: 16px;
      }}

      .brand span {{
        display: block;
        margin-top: 3px;
        color: var(--faint);
        font-size: 12px;
      }}

      .eyebrow {{
        display: inline-flex;
        align-items: center;
        gap: 10px;
        margin: 0 0 28px;
        padding: 9px 12px;
        border: 1px solid var(--border);
        border-radius: 8px;
        color: var(--muted);
        background: var(--panel);
        backdrop-filter: blur(10px);
        font-size: 14px;
      }}

      .dot {{
        width: 8px;
        height: 8px;
        border-radius: 999px;
        background: var(--violet);
        box-shadow: 0 0 18px rgba(139, 92, 246, 0.75);
      }}

      .code {{
        margin: 0 0 10px;
        color: #c4b5fd;
        font: 600 14px ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
      }}

      h1 {{
        max-width: 720px;
        margin: 0;
        font-size: clamp(38px, 7vw, 72px);
        line-height: 0.98;
        letter-spacing: 0;
      }}

      p {{
        max-width: 660px;
        margin: 24px 0 0;
        color: var(--muted);
        font-size: 17px;
        line-height: 1.7;
      }}

      .path {{
        display: inline-block;
        max-width: 100%;
        margin-top: 18px;
        padding: 8px 10px;
        overflow-wrap: anywhere;
        border: 1px solid var(--border);
        border-radius: 8px;
        color: var(--faint);
        background: rgba(0, 0, 0, 0.22);
        font: 13px ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
      }}

      .actions {{
        display: flex;
        flex-wrap: wrap;
        gap: 12px;
        margin-top: 34px;
      }}

      a {{
        display: inline-flex;
        align-items: center;
        justify-content: center;
        min-height: 42px;
        padding: 0 16px;
        border: 1px solid var(--border);
        border-radius: 8px;
        color: var(--text);
        text-decoration: none;
        font-weight: 600;
        transition: 160ms ease;
      }}

      a.primary {{
        border-color: transparent;
        background: linear-gradient(90deg, var(--violet), var(--fuchsia));
      }}

      a:hover {{
        transform: translateY(-1px);
        border-color: rgba(255, 255, 255, 0.25);
        background: rgba(255, 255, 255, 0.07);
      }}

      a.primary:hover {{
        background: linear-gradient(90deg, #a78bfa, #e879f9);
      }}

      .cards {{
        display: grid;
        grid-template-columns: repeat(3, minmax(0, 1fr));
        gap: 12px;
        margin-top: 56px;
      }}

      .card {{
        display: block;
        min-height: 96px;
        padding: 16px;
        border: 1px solid rgba(255, 255, 255, 0.1);
        border-radius: 10px;
        background: rgba(255, 255, 255, 0.035);
        backdrop-filter: blur(10px);
      }}

      .card:hover {{
        border-color: rgba(196, 181, 253, 0.5);
      }}

      .card strong {{
        display: block;
        margin-bottom: 6px;
      }}

      .card span {{
        color: var(--faint);
        font-size: 14px;
      }}

      @media (max-width: 640px) {{
        main {{ padding: 30px 22px; }}
        .cards {{ grid-template-columns: 1fr; }}
      }}
    </style>
  </head>
  <body>
    <main>
      <div class="brand">
        <div class="mark">OX</div>
        <div>
          <strong>Oxoray</strong>
          <span>LinkedIn automation admin</span>
        </div>
      </div>
      <div class="eyebrow"><span class="dot"></span> Engine stream route not found</div>
      <p class="code">404</p>
      <h1>This page is outside the OXORAY workspace.</h1>
      <p>
        The Docker stack is running, but this address does not match an
        available screen. Use one of the main control surfaces below.
      </p>
      <div class="path">{path}</div>
      <div class="actions">
        <a class="primary" href="http://localhost:3000/">Back to Dashboard</a>
        <a href="http://localhost:3000/campaigns">Campaigns</a>
        <a href="http://localhost:3000/settings">Settings</a>
      </div>
      <div class="cards">
        <a class="card" href="http://localhost:3000/">
          <strong>Dashboard</strong>
          <span>/</span>
        </a>
        <a class="card" href="http://localhost:3000/campaigns">
          <strong>Campaigns</strong>
          <span>/campaigns</span>
        </a>
        <a class="card" href="http://localhost:3000/settings">
          <strong>Settings</strong>
          <span>/settings</span>
        </a>
      </div>
    </main>
  </body>
</html>
"""


if __name__ == "__main__":
    server = WebSocketProxy(
        RequestHandlerClass=OxorayEngineStreamHandler,
        listen_host="",
        listen_port=8000,
        target_host="localhost",
        target_port=5900,
        web=str(WEB_ROOT),
    )
    server.start_server()
