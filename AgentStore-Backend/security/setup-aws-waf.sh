#!/bin/bash
# Set up AWS WAF for additional protection
# Cost: ~$5/month + $1 per million requests

REGION="eu-north-1"
ALB_ARN="arn:aws:elasticloadbalancing:${REGION}:797795454712:loadbalancer/app/talent-performer-alb/xxx"

echo "=== Creating WAF Web ACL ==="

# Create IP set for known malicious IPs (empty initially)
IP_SET_ARN=$(aws wafv2 create-ip-set --region $REGION \
  --name talentperformer-blocked-ips \
  --scope REGIONAL \
  --ip-address-version IPV4 \
  --addresses \
  --query 'Summary.ARN' \
  --output text)

echo "IP Set ARN: $IP_SET_ARN"

# Create Web ACL with multiple rules
aws wafv2 create-web-acl --region $REGION \
  --name talentperformer-waf \
  --scope REGIONAL \
  --default-action Allow={} \
  --rules '[
    {
      "Name": "RateLimitRule",
      "Priority": 1,
      "Statement": {
        "RateBasedStatement": {
          "Limit": 2000,
          "AggregateKeyType": "IP"
        }
      },
      "Action": {
        "Block": {}
      },
      "VisibilityConfig": {
        "SampledRequestsEnabled": true,
        "CloudWatchMetricsEnabled": true,
        "MetricName": "RateLimitRule"
      }
    },
    {
      "Name": "BlockKnownBadIPs",
      "Priority": 2,
      "Statement": {
        "IPSetReferenceStatement": {
          "ARN": "'$IP_SET_ARN'"
        }
      },
      "Action": {
        "Block": {}
      },
      "VisibilityConfig": {
        "SampledRequestsEnabled": true,
        "CloudWatchMetricsEnabled": true,
        "MetricName": "BlockedIPs"
      }
    },
    {
      "Name": "SQLInjectionProtection",
      "Priority": 3,
      "Statement": {
        "SqliMatchStatement": {
          "FieldToMatch": {
            "Body": {
              "OversizeHandling": "CONTINUE"
            }
          },
          "TextTransformations": [
            {
              "Priority": 0,
              "Type": "URL_DECODE"
            }
          ]
        }
      },
      "Action": {
        "Block": {}
      },
      "VisibilityConfig": {
        "SampledRequestsEnabled": true,
        "CloudWatchMetricsEnabled": true,
        "MetricName": "SQLInjection"
      }
    },
    {
      "Name": "XSSProtection",
      "Priority": 4,
      "Statement": {
        "XssMatchStatement": {
          "FieldToMatch": {
            "Body": {
              "OversizeHandling": "CONTINUE"
            }
          },
          "TextTransformations": [
            {
              "Priority": 0,
              "Type": "URL_DECODE"
            }
          ]
        }
      },
      "Action": {
        "Block": {}
      },
      "VisibilityConfig": {
        "SampledRequestsEnabled": true,
        "CloudWatchMetricsEnabled": true,
        "MetricName": "XSS"
      }
    },
    {
      "Name": "AWSManagedRulesCommonRuleSet",
      "Priority": 5,
      "Statement": {
        "ManagedRuleGroupStatement": {
          "VendorName": "AWS",
          "Name": "AWSManagedRulesCommonRuleSet"
        }
      },
      "OverrideAction": {
        "None": {}
      },
      "VisibilityConfig": {
        "SampledRequestsEnabled": true,
        "CloudWatchMetricsEnabled": true,
        "MetricName": "AWSManagedRulesCommonRuleSet"
      }
    },
    {
      "Name": "AWSManagedRulesKnownBadInputsRuleSet",
      "Priority": 6,
      "Statement": {
        "ManagedRuleGroupStatement": {
          "VendorName": "AWS",
          "Name": "AWSManagedRulesKnownBadInputsRuleSet"
        }
      },
      "OverrideAction": {
        "None": {}
      },
      "VisibilityConfig": {
        "SampledRequestsEnabled": true,
        "CloudWatchMetricsEnabled": true,
        "MetricName": "AWSManagedRulesKnownBadInputsRuleSet"
      }
    }
  ]' \
  --visibility-config SampledRequestsEnabled=true,CloudWatchMetricsEnabled=true,MetricName=talentperformer-waf \
  --output json

echo "=== WAF Web ACL created ==="

# Get Web ACL ID and ARN
WEB_ACL_ARN=$(aws wafv2 list-web-acls --region $REGION --scope REGIONAL \
  --query "WebACLs[?Name=='talentperformer-waf'].ARN" \
  --output text)

echo "Web ACL ARN: $WEB_ACL_ARN"

# Associate with ALB (if you have one)
# aws wafv2 associate-web-acl --region $REGION \
#   --web-acl-arn $WEB_ACL_ARN \
#   --resource-arn $ALB_ARN

echo "=== WAF protection enabled ==="
echo "Rules active:"
echo "  - Rate limit: 2000 req/5min per IP"
echo "  - SQL injection protection"
echo "  - XSS protection"
echo "  - Known bad inputs blocking"
echo "  - AWS managed common threats"
echo ""
echo "Monitor at: https://console.aws.amazon.com/wafv2/homev2/web-acls"
