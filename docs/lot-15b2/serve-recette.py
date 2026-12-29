"""Serve a checked V2 build over HTTPS on USB loopback only."""
import argparse
import http.server
import json
from pathlib import Path
import ssl
from urllib.parse import urlsplit

ORIGIN = "https://127.0.0.1:8443"

parser = argparse.ArgumentParser(description=__doc__)
parser.add_argument("dist", type=Path)
parser.add_argument("--cert", required=True, type=Path)
parser.add_argument("--key", required=True, type=Path)
args = parser.parse_args()
dist = args.dist.resolve()
worker = (dist / "sw-v2.js").read_text(encoding="utf-8")
if json.dumps(ORIGIN) not in worker:
    parser.error(f"Compiler le paquet avec LUMELAN_ORIGIN={ORIGIN}")
allowed = set(json.loads(worker.splitlines()[0].removeprefix("const assets = ")))
allowed.add("/sw-v2.js")
context = ssl.SSLContext(ssl.PROTOCOL_TLS_SERVER)
context.minimum_version = ssl.TLSVersion.TLSv1_2
context.load_cert_chain(args.cert, args.key)


class RecipeHandler(http.server.SimpleHTTPRequestHandler):
    extensions_map = {
        **http.server.SimpleHTTPRequestHandler.extensions_map,
        ".js": "application/javascript",
        ".webmanifest": "application/manifest+json",
    }

    def __init__(self, *request):
        super().__init__(*request, directory=str(dist))

    def send_head(self):
        url = urlsplit(self.path)
        path = "/index.html" if url.path == "/" else url.path
        if url.query or path not in allowed:
            self.send_error(404)
            return None
        return super().send_head()

    def end_headers(self):
        self.send_header("Cache-Control", "no-cache, no-transform")
        self.send_header("Content-Security-Policy", "frame-ancestors 'none'")
        self.send_header("X-Content-Type-Options", "nosniff")
        self.send_header("Referrer-Policy", "no-referrer")
        self.send_header("Permissions-Policy", "camera=(), microphone=(), geolocation=()")
        super().end_headers()


with http.server.ThreadingHTTPServer(("127.0.0.1", 8443), RecipeHandler) as server:
    server.socket = context.wrap_socket(server.socket, server_side=True)
    print(f"Recette USB locale : {ORIGIN}", flush=True)
    try:
        server.serve_forever()
    except KeyboardInterrupt:
        pass
