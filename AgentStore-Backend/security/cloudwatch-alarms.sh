#!/bin/bash
# Create CloudWatch alarms for security monitoring
# Run with AWS credentials configured

INSTANCE_ID="i-0237b9431316c25c6"
REGION="eu-north-1"
SNS_TOPIC="arn:aws:sns:${REGION}:797795454712:security-alerts"

# Create SNS topic for alerts (if doesn't exist)
echo "=== Creating SNS topic for alerts ==="
aws sns create-topic --region $REGION --name security-alerts --output json

# Subscribe email to SNS topic
aws sns subscribe --region $REGION \
  --topic-arn $SNS_TOPIC \
  --protocol email \
  --notification-endpoint yassine.mestari@gmail.com

echo "=== Creating CloudWatch alarms ==="

# 1. High network out (DDoS detection)
aws cloudwatch put-metric-alarm --region $REGION \
  --alarm-name talentperformer-high-network-out \
  --alarm-description "Alert when network out exceeds 100MB in 5 minutes" \
  --metric-name NetworkOut \
  --namespace AWS/EC2 \
  --statistic Sum \
  --period 300 \
  --threshold 104857600 \
  --comparison-operator GreaterThanThreshold \
  --evaluation-periods 1 \
  --dimensions Name=InstanceId,Value=$INSTANCE_ID \
  --alarm-actions $SNS_TOPIC

# 2. High network packets out (scanning detection)
aws cloudwatch put-metric-alarm --region $REGION \
  --alarm-name talentperformer-high-packets-out \
  --alarm-description "Alert when packets out exceeds 100k in 5 minutes" \
  --metric-name NetworkPacketsOut \
  --namespace AWS/EC2 \
  --statistic Sum \
  --period 300 \
  --threshold 100000 \
  --comparison-operator GreaterThanThreshold \
  --evaluation-periods 1 \
  --dimensions Name=InstanceId,Value=$INSTANCE_ID \
  --alarm-actions $SNS_TOPIC

# 3. High CPU usage (crypto mining detection)
aws cloudwatch put-metric-alarm --region $REGION \
  --alarm-name talentperformer-high-cpu \
  --alarm-description "Alert when CPU exceeds 80% for 10 minutes" \
  --metric-name CPUUtilization \
  --namespace AWS/EC2 \
  --statistic Average \
  --period 600 \
  --threshold 80 \
  --comparison-operator GreaterThanThreshold \
  --evaluation-periods 1 \
  --dimensions Name=InstanceId,Value=$INSTANCE_ID \
  --alarm-actions $SNS_TOPIC

# 4. Status check failures
aws cloudwatch put-metric-alarm --region $REGION \
  --alarm-name talentperformer-status-check-failed \
  --alarm-description "Alert on instance status check failures" \
  --metric-name StatusCheckFailed \
  --namespace AWS/EC2 \
  --statistic Maximum \
  --period 60 \
  --threshold 0 \
  --comparison-operator GreaterThanThreshold \
  --evaluation-periods 2 \
  --dimensions Name=InstanceId,Value=$INSTANCE_ID \
  --alarm-actions $SNS_TOPIC

# 5. Create custom metric for connection tracking
cat > /usr/local/bin/publish-conntrack-metric.sh <<'EOF'
#!/bin/bash
REGION="eu-north-1"
INSTANCE_ID=$(curl -s http://169.254.169.254/latest/meta-data/instance-id)
CONNTRACK_COUNT=$(sysctl -n net.netfilter.nf_conntrack_count 2>/dev/null || echo 0)

aws cloudwatch put-metric-data --region $REGION \
  --namespace TalentPerformer/Security \
  --metric-name ConnectionTrackingCount \
  --value $CONNTRACK_COUNT \
  --dimensions InstanceId=$INSTANCE_ID
EOF

chmod +x /usr/local/bin/publish-conntrack-metric.sh

# Add to crontab
(crontab -l 2>/dev/null; echo "*/5 * * * * /usr/local/bin/publish-conntrack-metric.sh") | crontab -

# 6. Alarm for conntrack exhaustion
aws cloudwatch put-metric-alarm --region $REGION \
  --alarm-name talentperformer-conntrack-exhaustion \
  --alarm-description "Alert when connection tracking exceeds 50k (scanner detection)" \
  --metric-name ConnectionTrackingCount \
  --namespace TalentPerformer/Security \
  --statistic Maximum \
  --period 300 \
  --threshold 50000 \
  --comparison-operator GreaterThanThreshold \
  --evaluation-periods 1 \
  --dimensions Name=InstanceId,Value=$INSTANCE_ID \
  --alarm-actions $SNS_TOPIC \
  --treat-missing-data notBreaching

echo "=== Alarms created successfully ==="
aws cloudwatch describe-alarms --region $REGION \
  --alarm-name-prefix talentperformer \
  --query 'MetricAlarms[*].{Name:AlarmName,Metric:MetricName,Threshold:Threshold}' \
  --output table
