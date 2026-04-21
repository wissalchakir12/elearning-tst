#!/bin/bash
# Security hardening script for TalentPerformer production server
# Run as root: sudo bash install-security.sh

set -e

echo "=== Installing security tools ==="
apt-get update -qq
apt-get install -y fail2ban ufw unattended-upgrades aide rkhunter

echo "=== Configuring fail2ban ==="
cp fail2ban-jail.conf /etc/fail2ban/jail.d/talentperformer.conf
cp fail2ban-nginx-api-abuse.conf /etc/fail2ban/filter.d/nginx-api-abuse.conf
cp fail2ban-docker-abuse.conf /etc/fail2ban/filter.d/docker-abuse.conf
systemctl enable fail2ban
systemctl restart fail2ban

echo "=== Configuring firewall (UFW) ==="
# Allow SSH, HTTP, HTTPS
ufw --force reset
ufw default deny incoming
ufw default allow outgoing
ufw allow 22/tcp comment 'SSH'
ufw allow 80/tcp comment 'HTTP'
ufw allow 443/tcp comment 'HTTPS'
# Rate limit SSH
ufw limit 22/tcp
ufw --force enable

echo "=== Setting up automatic security updates ==="
cat > /etc/apt/apt.conf.d/50unattended-upgrades <<'EOF'
Unattended-Upgrade::Allowed-Origins {
    "${distro_id}:${distro_codename}-security";
    "${distro_id}ESMApps:${distro_codename}-apps-security";
    "${distro_id}ESM:${distro_codename}-infra-security";
};
Unattended-Upgrade::AutoFixInterruptedDpkg "true";
Unattended-Upgrade::MinimalSteps "true";
Unattended-Upgrade::Mail "yassine.mestari@gmail.com";
Unattended-Upgrade::Remove-Unused-Dependencies "true";
Unattended-Upgrade::Automatic-Reboot "false";
EOF

echo "=== Configuring sysctl for security ==="
cat >> /etc/sysctl.conf <<'EOF'

# Security hardening
# Prevent SYN flood attacks
net.ipv4.tcp_syncookies = 1
net.ipv4.tcp_max_syn_backlog = 2048
net.ipv4.tcp_synack_retries = 2

# Disable IP forwarding (if not needed for Docker)
# net.ipv4.ip_forward = 0

# Ignore ICMP redirects
net.ipv4.conf.all.accept_redirects = 0
net.ipv6.conf.all.accept_redirects = 0

# Ignore source packet routing
net.ipv4.conf.all.accept_source_route = 0
net.ipv6.conf.all.accept_source_route = 0

# Log martians (packets with impossible addresses)
net.ipv4.conf.all.log_martians = 1

# Ignore ICMP ping
net.ipv4.icmp_echo_ignore_all = 0
net.ipv4.icmp_echo_ignore_broadcasts = 1

# Increase conntrack max to prevent exhaustion
net.netfilter.nf_conntrack_max = 2097152

# Reduce conntrack timeout for SYN_SENT (was exploited by scanner)
net.netfilter.nf_conntrack_tcp_timeout_syn_sent = 30
EOF

sysctl -p

echo "=== Installing rootkit hunter ==="
rkhunter --update
rkhunter --propupd

echo "=== Setting up AIDE (file integrity monitoring) ==="
aideinit
mv /var/lib/aide/aide.db.new /var/lib/aide/aide.db

echo "=== Create cron job for security scans ==="
cat > /etc/cron.daily/security-scan <<'EOF'
#!/bin/bash
# Daily security scan
rkhunter --check --skip-keypress --report-warnings-only
aide --check | mail -s "AIDE Report $(hostname)" yassine.mestari@gmail.com
EOF
chmod +x /etc/cron.daily/security-scan

echo "=== Restrict Docker socket permissions ==="
chmod 660 /var/run/docker.sock
# Only ubuntu user and docker group can access
chown root:docker /var/run/docker.sock

echo "=== Create monitoring script for suspicious processes ==="
cat > /usr/local/bin/monitor-suspicious-processes.sh <<'EOF'
#!/bin/bash
# Monitor for suspicious processes and mass connections

# Check for processes with >100 open sockets
ps aux | awk '{print $2, $11}' | while read pid cmd; do
    if [ ! -z "$pid" ] && [ "$pid" != "PID" ]; then
        sock_count=$(lsof -p $pid 2>/dev/null | grep -c ESTABLISHED || echo 0)
        if [ "$sock_count" -gt 100 ]; then
            echo "ALERT: Process $pid ($cmd) has $sock_count open connections"
            # Kill suspicious process
            kill -9 $pid
            # Log to syslog
            logger -t security "Killed suspicious process $pid ($cmd) with $sock_count connections"
        fi
    fi
done

# Check for known malware names
ps aux | grep -iE 'scanner|miner|cryptominer|masscan|exploit' | grep -v grep | while read line; do
    pid=$(echo $line | awk '{print $2}')
    cmd=$(echo $line | awk '{print $11}')
    echo "ALERT: Suspicious process detected: $cmd (PID: $pid)"
    kill -9 $pid
    logger -t security "Killed malware process $pid ($cmd)"
done
EOF
chmod +x /usr/local/bin/monitor-suspicious-processes.sh

# Run every 5 minutes
cat > /etc/cron.d/monitor-suspicious <<'EOF'
*/5 * * * * root /usr/local/bin/monitor-suspicious-processes.sh >> /var/log/security-monitor.log 2>&1
EOF

echo "=== Disable bash history for security ==="
# Already disabled for ubuntu user (no .bash_history)

echo "=== Docker security settings ==="
cat > /etc/docker/daemon.json <<'EOF'
{
  "features": {
    "buildkit": false
  },
  "log-driver": "json-file",
  "log-opts": {
    "max-size": "10m",
    "max-file": "3"
  },
  "userland-proxy": false,
  "live-restore": true,
  "no-new-privileges": true
}
EOF

systemctl restart docker

echo "=== Security hardening complete ==="
echo "Summary:"
echo "  ✓ Fail2ban installed and configured"
echo "  ✓ UFW firewall enabled"
echo "  ✓ Automatic security updates enabled"
echo "  ✓ Sysctl hardened (SYN flood protection)"
echo "  ✓ Rootkit hunter installed"
echo "  ✓ AIDE file integrity monitoring enabled"
echo "  ✓ Process monitoring cron job created"
echo "  ✓ Docker security settings applied"
echo ""
echo "Next steps:"
echo "  1. Update nginx config: cp nginx-site-secure.conf /etc/nginx/sites-available/default"
echo "  2. Test nginx: nginx -t"
echo "  3. Reload nginx: systemctl reload nginx"
echo "  4. Check fail2ban: fail2ban-client status"
echo "  5. Run security scan: rkhunter --check"
