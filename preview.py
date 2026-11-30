#!/usr/bin/env python3
"""
Local static preview server reproducing Vercel-style static 404 routing.

Serves files from ./site with HTTP 200 and serves ./site/404.html
with a genuine HTTP 404 status (no 200 fallback or redirect) for any
unmatched path. Supports both GET and HEAD requests.
"""

from __future__ import annotations

import argparse
from http import HTTPStatus
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
import mimetypes
import os
from pathlib import Path
import sys
from urllib.parse import unquote, urlsplit


ROOT_DIR = Path(__file__).resolve().parent
SITE_DIR = (ROOT_DIR / "site").resolve()

EXPLICIT_MIME_TYPES = {
    ".html": "text/html; charset=utf-8",
    ".css": "text/css; charset=utf-8",
    ".js": "application/javascript; charset=utf-8",
    ".mjs": "application/javascript; charset=utf-8",
    ".json": "application/json; charset=utf-8",
    ".svg": "image/svg+xml",
    ".ico": "image/x-icon",
    ".png": "image/png",
    ".jpg": "image/jpeg",
    ".jpeg": "image/jpeg",
    ".webp": "image/webp",
    ".woff2": "font/woff2",
    ".woff": "font/woff",
    ".txt": "text/plain; charset=utf-8",
    ".wav": "audio/wav",
    ".ogg": "audio/ogg",
    ".mp3": "audio/mpeg",
}


def guess_content_type(file_path: Path) -> str:
    ext = file_path.suffix.lower()
    if ext in EXPLICIT_MIME_TYPES:
        return EXPLICIT_MIME_TYPES[ext]
    guessed, _ = mimetypes.guess_type(str(file_path))
    return guessed or "application/octet-stream"


def resolve_site_target(raw_request_target: str) -> tuple[int, Path | None]:
    """
    Resolve a URL path against SITE_DIR.
    Returns (HTTP status code, Path to file or None).
    """
    parsed = urlsplit(raw_request_target)
    decoded_path = unquote(parsed.path, errors="replace")

    # Strip leading slash and normalize POSIX segments safely.
    rel_parts = [part for part in decoded_path.split("/") if part not in ("", ".")]

    # Reject any directory traversal attempts cleanly as 404.
    if any(part == ".." or "\\" in part or "\x00" in part for part in rel_parts):
        not_found = SITE_DIR / "404.html"
        return HTTPStatus.NOT_FOUND, (not_found if not_found.is_file() else None)

    candidate = SITE_DIR.joinpath(*rel_parts) if rel_parts else SITE_DIR
    try:
        resolved = candidate.resolve()
    except OSError:
        not_found = SITE_DIR / "404.html"
        return HTTPStatus.NOT_FOUND, (not_found if not_found.is_file() else None)

    if resolved != SITE_DIR and SITE_DIR not in resolved.parents:
        not_found = SITE_DIR / "404.html"
        return HTTPStatus.NOT_FOUND, (not_found if not_found.is_file() else None)

    if resolved.is_file():
        return HTTPStatus.OK, resolved

    if resolved.is_dir():
        index_file = resolved / "index.html"
        if index_file.is_file():
            return HTTPStatus.OK, index_file

    not_found = SITE_DIR / "404.html"
    return HTTPStatus.NOT_FOUND, (not_found if not_found.is_file() else None)


class Static404Handler(BaseHTTPRequestHandler):
    server_version = "Buddy404Preview/1.0"

    def log_message(self, format: str, *args: object) -> None:
        if os.environ.get("PREVIEW_QUIET") == "1":
            return
        super().log_message(format, *args)

    def _serve(self, send_body: bool) -> None:
        status, target = resolve_site_target(self.path)
        if target is None:
            body = b"404 Not Found\n"
            content_type = "text/plain; charset=utf-8"
        else:
            body = target.read_bytes()
            content_type = guess_content_type(target)

        try:
            self.send_response(int(status))
            self.send_header("Content-Type", content_type)
            self.send_header("Content-Length", str(len(body)))
            self.send_header("X-Content-Type-Options", "nosniff")
            self.send_header("Cache-Control", "no-store")
            self.end_headers()
            if send_body:
                self.wfile.write(body)
        except (BrokenPipeError, ConnectionResetError):
            pass

    def do_GET(self) -> None:
        self._serve(send_body=True)

    def do_HEAD(self) -> None:
        self._serve(send_body=False)


def main() -> int:
    parser = argparse.ArgumentParser(description="Local preview server for buddy-404")
    parser.add_argument("--host", default=os.environ.get("HOST", "127.0.0.1"))
    parser.add_argument("--port", type=int, default=int(os.environ.get("PORT", "4040")))
    args = parser.parse_args()

    if not SITE_DIR.is_dir():
        print(f"Error: publish directory not found at {SITE_DIR}", file=sys.stderr)
        return 1

    server = ThreadingHTTPServer((args.host, args.port), Static404Handler)
    print(f"Serving {SITE_DIR} at http://{args.host}:{args.port} (Ctrl+C to stop)")
    try:
        server.serve_forever()
    except KeyboardInterrupt:
        print("\nStopping preview server.")
    finally:
        server.server_close()
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
