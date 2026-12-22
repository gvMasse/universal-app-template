# Production setup

Nothing is deployed yet. This folder holds what a release would run on a single Linux server
(Ubuntu 24.04 LTS or Debian 13), so the security work is planned before there is a server to
protect. Start it locally with a self-signed certificate first to check the redirects, headers
and database roles.

```
internet ─▶ ufw (22, 80, 443) ─▶ nginx (TLS, rate limits) ─▶ web (Next.js + tRPC)
                                                               └─▶ postgres (internal network)
```

## Layers

| Layer           | File                             | What it does                                                                          |
| --------------- | -------------------------------- | ------------------------------------------------------------------------------------- |
| Firewall        | `host/firewall.sh`               | ufw: only SSH (rate limited), 80 and 443 come in.                                     |
| SSH             | `host/ssh/10-hardening.conf`     | Key-only login, no root, 3 tries.                                                     |
| Ban repeat hits | `host/fail2ban/jail.local`       | Bans IPs that brute-force SSH or keep hitting nginx's rate limits.                    |
| TLS + proxy     | `nginx/app.conf.template`        | TLS 1.2/1.3, HSTS, per-IP limits on auth and admin login, 4 MB body cap, no dotfiles. |
| Admin access    | `nginx/admin-allowlist.conf`     | Optional IP allowlist in front of `/admin`.                                           |
| App container   | `web.Dockerfile`                 | Non-root user, read-only filesystem, no Linux capabilities, no privilege gain.        |
| Image contents  | `web.Dockerfile`                 | Debian security updates applied; production packages only, no build tools.            |
| Database        | `postgres/init-roles.sh`         | The app logs in as `app_rw` (rows only); migrations run as `app_owner`.               |
| Backups         | `host/backup.sh`, `host/crontab` | Nightly `pg_dump`, GPG-encrypted, 14 days kept.                                       |
| Daily purge     | `host/crontab`                   | Deletes expired sessions, codes and rate-limit rows a day after they expire.          |
| Health          | `docker-compose.yml` → `web`     | Healthcheck on `/api/health` (database included); nginx starts once it passes.        |

The app also defends itself, whatever is in front of it:

- admin accounts with revocable sessions, two-factor login and an audit journal;
- login and register limits per account and per IP;
- same-origin checks on admin requests;
- a Content-Security-Policy and other security headers;
- strict input validation (zod) on every procedure.

Nginx overwrites `X-Forwarded-For` because the app trusts its first entry as the client IP.
Keep it that way if you put another proxy or a CDN in front: set the header from the real
client address there instead.

## First deploy

```bash
# On the server, as a sudo user with an SSH key installed
sudo apt install -y docker.io docker-compose-v2 ufw fail2ban unattended-upgrades gnupg
sudo dpkg-reconfigure -plow unattended-upgrades
sudo git clone <repo> /opt/app && cd /opt/app
sudo cp config/production/host/ssh/10-hardening.conf /etc/ssh/sshd_config.d/
sudo sshd -t && sudo systemctl reload ssh
sudo sh config/production/host/firewall.sh
sudo mkdir -p /var/log/app/nginx
sudo cp config/production/host/fail2ban/jail.local /etc/fail2ban/ && sudo systemctl restart fail2ban

cp config/production/.env.example config/production/.env && chmod 600 config/production/.env
# fill DOMAIN and both passwords (openssl rand -base64 32)

# First certificate (port 80 must be free)
sudo docker run --rm -p 80:80 -v /etc/letsencrypt:/etc/letsencrypt certbot/certbot:v5.1.0 \
  certonly --standalone -d "$DOMAIN" --agree-tos -m ops@example.com --no-eff-email

cd config/production
sudo docker compose build
sudo docker compose --profile tls up -d
sudo docker compose run --rm web bun /app/packages/db/scripts/create-admin.ts you@example.com "Your Name"
```

Every later deploy is `git pull && docker compose build && docker compose --profile tls up -d`.
Migrations run first, and the app waits for them.

## Before a real release

- [ ] Secrets only in `config/production/.env` (mode 600) or a secret manager, never in git.
- [ ] `config/production/host/crontab` installed, a restore tested once, and backups copied off-site.
- [ ] `nginx/admin-allowlist.conf` filled in, or `/admin` put behind a VPN.
- [ ] Two admin accounts at most, each for a named person (`bun run admin:create`), both with
      two-factor login on and their recovery codes stored offline.
- [ ] An error tracker of your choice, with alerts on new issues and audit `login` spikes.
- [ ] Dependabot PRs, the `bun audit` CI step and the Security workflow (Trivy) kept green.
- [ ] An uptime checker outside the server calling `https://<domain>/api/health`.
- [ ] Check the TLS grade with an external scanner, and submit the domain to the HSTS preload
      list once the subdomains are settled.
- [ ] GDPR: a processing register and a privacy policy that matches what you store and for how
      long. Data export and account deletion are already in the app.
- [ ] Penetration test or at least an OWASP ZAP baseline scan against staging.
