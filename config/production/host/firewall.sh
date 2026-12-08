#!/bin/sh
# Host firewall (Ubuntu/Debian, run as root once). Only SSH, HTTP and HTTPS reach the server.
# Docker writes its own iptables rules and skips ufw for published ports, so the compose file
# publishes nothing but nginx; Postgres and the app stay on internal Docker networks.
set -eu

ufw --force reset
ufw default deny incoming
ufw default allow outgoing
ufw limit 22/tcp comment 'ssh, max 6 new connections per 30 s per ip'
ufw allow 80/tcp comment 'http, redirects to https and serves acme challenges'
ufw allow 443/tcp comment 'https'
ufw --force enable
ufw status verbose
