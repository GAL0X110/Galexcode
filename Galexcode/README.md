# Galexcode

Run `python3 server.py` from this folder and visit http://localhost:3000 with a modern browser. The server serves the bundled public directory on all interfaces. It receives no code. For hosting, serve public/ as static files, with .gz files served as raw binary without Content-Encoding.

The first build downloads about 28 MB. Compilation runs in a browser worker with Clang 22 targeting wasm32-wasi and GNU C++17. Press Enter in the console when the program requests input. Engines without JSPI replay previous input on each new read, so random or clock-based programs may differ. Execution is limited to five seconds between reads and output to about 100 KB. Platform-specific libraries and some native C++ features are unavailable. Drafts stay in local storage for this origin. Save downloads a plain .cpp source file.

The built app is included. To edit the JavaScript, use npm ci and npm run build. The smoke test needs Playwright and /usr/bin/chromium. See licenses/ for bundled dependencies.
