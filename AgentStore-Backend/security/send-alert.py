#!/usr/bin/env python3
"""
Simple SMTP email sender for malware-check alerts.
Usage: send-alert.py <smtp_user> <smtp_pass> <to_email> <subject> <body>
"""
import sys
import smtplib
from email.mime.text import MIMEText
from email.mime.multipart import MIMEMultipart

if len(sys.argv) < 6:
    print("Usage: send-alert.py <smtp_user> <smtp_pass> <to_email> <subject> <body>")
    sys.exit(1)

smtp_user = sys.argv[1]
smtp_pass = sys.argv[2]
to_email  = sys.argv[3]
subject   = sys.argv[4]
body      = sys.argv[5]

msg = MIMEMultipart("alternative")
msg["Subject"] = subject
msg["From"]    = smtp_user
msg["To"]      = to_email
msg.attach(MIMEText(body, "plain"))

try:
    with smtplib.SMTP_SSL("smtp.gmail.com", 465) as server:
        server.login(smtp_user, smtp_pass)
        server.sendmail(smtp_user, to_email, msg.as_string())
    print("Alert email sent successfully")
except Exception as e:
    print(f"Failed to send email: {e}")
    sys.exit(1)
