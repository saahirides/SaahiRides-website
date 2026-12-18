import os, smtplib
from email.mime.text import MIMEText
from email.mime.multipart import MIMEMultipart
TEMPLATE = "<h2>SaahiRides</h2><p>{BODY}</p>"
to = os.getenv("TO_EMAIL")
subject = os.getenv("SUBJECT")
body = os.getenv("BODY")
msg = MIMEMultipart()
msg["To"] = to
msg["Subject"] = subject
msg.attach(MIMEText(TEMPLATE.replace("{BODY}", body), "html"))
with smtplib.SMTP("smtp.gmail.com", 587) as s:
    s.starttls()
    s.login(os.getenv("EMAIL_USER"), os.getenv("EMAIL_PASS"))
    s.send_message(msg)
print("Ho gaya")
