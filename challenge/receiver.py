#!/usr/bin/env python3
from http.server import HTTPServer, BaseHTTPRequestHandler
import json, os, threading

class Handler(BaseHTTPRequestHandler):
    def do_POST(self):
        length = int(self.headers['Content-Length'])
        body = self.rfile.read(length)
        path = self.path.strip('/')
        fname = f'/Users/shaharhorovitz/Desktop/ESL-app/challenge/{path}.json'
        with open(fname, 'w') as f:
            f.write(body.decode('utf-8'))
        self.send_response(200)
        self.send_header('Access-Control-Allow-Origin', '*')
        self.end_headers()
        self.wfile.write(b'OK')
        print(f'Saved {len(body)} bytes to {fname}')
    def do_OPTIONS(self):
        self.send_response(200)
        self.send_header('Access-Control-Allow-Origin','*')
        self.send_header('Access-Control-Allow-Methods','POST')
        self.send_header('Access-Control-Allow-Headers','Content-Type')
        self.end_headers()
    def log_message(self, *a): pass

server = HTTPServer(('localhost', 7771), Handler)
print('Receiver running on http://localhost:7771')
server.serve_forever()
