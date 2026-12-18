import os
from datetime import datetime, timedelta
from supabase import create_client
import smtplib
from email.mime.text import MIMEText

SUPABASE_URL = os.getenv("SUPABASE_URL")
SUPABASE_KEY = os.getenv("SUPABASE_KEY")
SMTP_USER = os.getenv("SMTP_USER")
SMTP_PASS = os.getenv("SMTP_PASS")

supabase = create_client(SUPABASE_URL, SUPABASE_KEY)

CATEGORIES = ["Govt", "PUC-PSU", "PUC-Pollution", "Common", "School", "Drivers"]

TEMPLATES = {
    "Govt": {"subject": "Govt Body ke liye - SaahiPUC", "body": "Govt template yahan"},
    "PUC-PSU": {"subject": "PSU ke liye - SaahiPUC", "body": "PSU template yahan"},
    "PUC-Pollution": {"subject": "PUC Centre ke liye - SaahiPUC", "body": "Pollution template yahan"},
    "Common": {"subject": "Aapke liye - SaahiPUC", "body": "Common template yahan"},
    "School": {"subject": "School / College ke liye - SaahiPUC", "body": "School template yahan"},
    "Drivers": {"subject": "Fleet Owners ke liye - SaahiPUC", "body": "Drivers template yahan"},
}

FUP_TEMPLATES = {
    1: {"days": 2, "subject": "Follow-up: Baat hui thi - SaahiPUC", "body": "FUP1 body yahan"},
    2: {"days": 4, "subject": "2nd Follow-up: Chhota sa reminder - SaahiPUC", "body": "FUP2 body yahan"},
    3: {"days": 7, "subject": "PENDING - Tu dega", "body": "PENDING - FUP3 Tu dega, abhi khaali hai"},
}

def send_mail(to_email, subject, body):
    msg = MIMEText(body)
    msg["Subject"] = subject
    msg["From"] = SMTP_USER
    msg["To"] = to_email
    with smtplib.SMTP_SSL("smtp.gmail.com", 465) as s:
        s.login(SMTP_USER, SMTP_PASS)
        s.send_message(msg)
    print(f"Sent -> {to_email} | {subject}")

def log_mail(lead_id, template_type, category, subject):
    supabase.table("mail_logs").insert({
        "lead_id": lead_id,
        "template_type": template_type,
        "category": category,
        "subject": subject,
        "status": "sent"
    }).execute()

def run_mailer(category):
    leads = supabase.table("leads").select("*").eq("category", category).eq("status", "new").limit(50).execute().data
    print(f"{category}: {len(leads)} leads")
    for lead in leads:
        t = TEMPLATES[category]
        send_mail(lead["email"], t["subject"], t["body"])
        log_mail(lead["id"], "mailer1", category, t["subject"])
        supabase.table("leads").update({"status": "mailed", "followup_count": 0}).eq("id", lead["id"]).execute()

def run_fups():
    leads = supabase.table("leads").select("*").eq("status", "mailed").execute().data
    print(f"Mailed leads: {len(leads)}")
    for lead in leads:
        logs = supabase.table("mail_logs").select("*").eq("lead_id", lead["id"]).execute().data
        if not logs:
            continue
        fup_done = len([l for l in logs if l["template_type"].startswith("fup")])
        next_fup = fup_done + 1
        if next_fup > 3:
            continue
        if next_fup == 3:
            print(f"SKIP FUP3 -> {lead['email']} | Reason: FUP3 Pending, tu dega")
            continue
        last_sent = max([l["sent_at"] for l in logs])
        last_dt = datetime.fromisoformat(last_sent.replace("Z", "+00:00"))
        need_days = FUP_TEMPLATES[next_fup]["days"]
        if datetime.now(last_dt.tzinfo) - last_dt < timedelta(days=need_days):
            continue
        t = FUP_TEMPLATES[next_fup]
        send_mail(lead["email"], t["subject"], t["body"])
        log_mail(lead["id"], f"fup{next_fup}", lead["category"], t["subject"])
        supabase.table("leads").update({"followup_count": next_fup}).eq("id", lead["id"]).execute()

if _name_ == "_main_":
    import sys
    mode = sys.argv[1] if len(sys.argv) > 1 else "mailer"
    if mode == "fup":
        run_fups()
    else:
        cat = sys.argv[2] if len(sys.argv) > 2 else "Govt"
        run_mailer(cat)
