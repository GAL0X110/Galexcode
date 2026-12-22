from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
import os
os.chdir('public')
class Handler(SimpleHTTPRequestHandler):
    def end_headers(self):
        if self.path.startswith('/bin/'):
            self.send_header('Cache-Control','private, max-age=604800')
        super().end_headers()
ThreadingHTTPServer(('0.0.0.0',3000),Handler).serve_forever()
