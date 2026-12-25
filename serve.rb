#!/usr/bin/env ruby
# Reliable Zero-Dependency HTTP/1.1 Server + Reverse Proxy for Tainan Confucius Temple 55" Transparent OLED Kiosk
# - Fixes macOS Ruby 2.6 WEBrick ERR_CONTENT_LENGTH_MISMATCH on external drives & non-ASCII paths.
# - Full HTTP Accept-Ranges / 206 Partial Content support so Chrome & Safari stream .m4a/.mp3 smoothly with zero stutter.
# - Binds 0.0.0.0 for LAN & Cloudflare Tunnel team sharing, and proxies /api/* to local M4 Pro Edge AI server (127.0.0.1:8767).

require 'socket'
require 'uri'
require 'net/http'

PORT = (ARGV[0] || 8766).to_i
AI_HOST = ENV['LIHO_AI_HOST'] || '127.0.0.1'
AI_PORT = (ENV['LIHO_AI_PORT'] || 8767).to_i
ROOT = File.expand_path(__dir__)

MIME_TYPES = {
  '.html' => 'text/html; charset=utf-8',
  '.css'  => 'text/css; charset=utf-8',
  '.js'   => 'application/javascript; charset=utf-8',
  '.json' => 'application/json; charset=utf-8',
  '.svg'  => 'image/svg+xml',
  '.png'  => 'image/png',
  '.jpg'  => 'image/jpeg',
  '.jpeg' => 'image/jpeg',
  '.otf'  => 'font/otf',
  '.ttf'  => 'font/ttf',
  '.mp3'  => 'audio/mpeg',
  '.m4a'  => 'audio/mp4',
  '.wav'  => 'audio/wav',
  '.mp4'  => 'video/mp4',
  '.gif'  => 'image/gif',
  '.ico'  => 'image/x-icon',
}.freeze

def lan_ipv4_addresses
  Socket.ip_address_list
        .select { |a| a.ipv4? && !a.ipv4_loopback? && !a.ipv4_multicast? && !a.ip_address.start_with?('169.254.') }
        .map(&:ip_address)
        .uniq
rescue StandardError
  []
end

def write_http_response(sock, status_line, content_type, body, extra_headers = [], head_only = false)
  bytes = body || ''.b
  headers = [
    "HTTP/1.1 #{status_line}",
    "Content-Type: #{content_type}",
    "Content-Length: #{bytes.bytesize}",
    'Cache-Control: no-cache',
    'Connection: close',
  ] + extra_headers + ['', '']
  sock.write(headers.join("\r\n"))
  sock.write(bytes) unless head_only
end

def proxy_to_ai(sock, method, raw_path, req_headers, req_body)
  cors = [
    'Access-Control-Allow-Origin: *',
    'Access-Control-Allow-Methods: GET, POST, OPTIONS',
    'Access-Control-Allow-Headers: Content-Type',
  ]
  if method == 'OPTIONS'
    write_http_response(sock, '204 No Content', 'text/plain; charset=utf-8', '', cors, true)
    return
  end

  http = Net::HTTP.new(AI_HOST, AI_PORT)
  http.open_timeout = 3
  http.read_timeout = 120

  req_class = case method
              when 'POST' then Net::HTTP::Post
              when 'HEAD' then Net::HTTP::Head
              else Net::HTTP::Get
              end
  up_req = req_class.new(raw_path)
  up_req['Content-Type'] = req_headers['content-type'] if req_headers['content-type']
  up_req.body = req_body if method == 'POST' && req_body

  up_res = http.request(up_req)
  status_line = "#{up_res.code} #{up_res.message}"
  ctype = up_res['content-type'] || 'application/octet-stream'
  body = (up_res.body || '').b
  write_http_response(sock, status_line, ctype, body, cors, method == 'HEAD')
rescue Errno::ECONNREFUSED, Errno::EHOSTUNREACH, Net::OpenTimeout, Net::ReadTimeout, SocketError => e
  err_json = %({"ready":false,"error":"Edge AI server offline (#{e.class})"})
  write_http_response(sock, '503 Service Unavailable', 'application/json; charset=utf-8', err_json, cors, method == 'HEAD')
end

server = TCPServer.new('0.0.0.0', PORT)
$stdout.sync = true
puts "=================================================================="
puts " Tainan Confucius Temple Kiosk Server (Single-Port + AI Proxy)"
puts " Local URL : http://localhost:#{PORT}"
lan_ipv4_addresses.each do |ip|
  puts " LAN Share : http://#{ip}:#{PORT}"
end
puts " AI Proxy  : /api/* -> http://#{AI_HOST}:#{AI_PORT}"
puts " Doc Root  : #{ROOT}"
puts "=================================================================="

loop do
  client = server.accept
  Thread.new(client) do |sock|
    begin
      request_line = sock.gets
      next unless request_line

      method, raw_path = request_line.split(' ', 3)
      req_headers = {}
      while (line = sock.gets)
        line_clean = line.strip
        break if line_clean.empty?
        k, v = line_clean.split(':', 2)
        req_headers[k.downcase] = v.strip if k && v
      end

      content_length = (req_headers['content-length'] || '0').to_i
      req_body = content_length > 0 ? sock.read(content_length) : nil

      # Reverse proxy /api/* to local Apple Silicon MLX Edge AI Server (127.0.0.1:8767)
      if raw_path && raw_path.start_with?('/api/')
        proxy_to_ai(sock, method, raw_path, req_headers, req_body)
        next
      end

      path_only = URI.decode_www_form_component((raw_path || '/').split('?').first)
      path_only = '/index.html' if path_only == '/'
      rel_path = path_only.sub(%r{^/+}, '')
      full_path = File.expand_path(rel_path, ROOT)

      if full_path.start_with?(ROOT) && File.file?(full_path)
        body = File.binread(full_path)
        total_len = body.bytesize
        ext = File.extname(full_path).downcase
        mime = MIME_TYPES[ext] || 'application/octet-stream'

        range_hdr = req_headers['range']
        if range_hdr && range_hdr =~ /^bytes=(\d*)-(\d*)$/i
          start_b = $1.empty? ? 0 : $1.to_i
          end_b = $2.empty? ? (total_len - 1) : [$2.to_i, total_len - 1].min
          if start_b <= end_b && start_b < total_len
            chunk = body.byteslice(start_b, end_b - start_b + 1)
            headers = [
              'HTTP/1.1 206 Partial Content',
              "Content-Type: #{mime}",
              'Accept-Ranges: bytes',
              "Content-Range: bytes #{start_b}-#{end_b}/#{total_len}",
              "Content-Length: #{chunk.bytesize}",
              'Cache-Control: no-cache',
              'Connection: close',
              '',
              '',
            ].join("\r\n")
            sock.write(headers)
            sock.write(chunk) unless method == 'HEAD'
          else
            headers = [
              'HTTP/1.1 416 Range Not Satisfiable',
              "Content-Range: bytes */#{total_len}",
              'Content-Length: 0',
              'Connection: close',
              '',
              '',
            ].join("\r\n")
            sock.write(headers)
          end
        else
          headers = [
            'HTTP/1.1 200 OK',
            "Content-Type: #{mime}",
            'Accept-Ranges: bytes',
            "Content-Length: #{total_len}",
            'Cache-Control: no-cache',
            'Connection: close',
            '',
            '',
          ].join("\r\n")
          sock.write(headers)
          sock.write(body) unless method == 'HEAD'
        end
      else
        msg = '404 Not Found'
        write_http_response(sock, '404 Not Found', 'text/plain; charset=utf-8', msg, [], method == 'HEAD')
      end
    rescue Errno::EPIPE, Errno::ECONNRESET
      # Client aborted media range request early; normal browser behavior
    rescue StandardError => e
      warn "HTTP error: #{e.message}"
    ensure
      sock.close rescue nil
    end
  end
end
