"""
M4HDeepGuard - Email service.
Sends branded transactional emails (verification, password reset,
job-complete notifications) via SMTP.
"""
import smtplib
import ssl
from email.message import EmailMessage
from flask import current_app


BRAND_FOOTER = """
--
M4HDeepGuard
AI-Powered Deepfake Voice & Video Detection for Social Engineering Defense
This is an automated message, please do not reply.
"""


def _send(to_email, subject, html_body, text_body):
    cfg = current_app.config
    msg = EmailMessage()
    msg["Subject"] = f"[M4HDeepGuard] {subject}"
    msg["From"] = cfg["MAIL_DEFAULT_SENDER"]
    msg["To"] = to_email
    msg.set_content(text_body)
    msg.add_alternative(html_body, subtype="html")

    if not cfg.get("MAIL_USERNAME"):
        # Local/dev fallback: log instead of sending, so the flow is testable
        # without real SMTP credentials configured.
        current_app.logger.info(
            "email_not_sent_dev_mode",
            extra={"extra_fields": {"to": to_email, "subject": subject}},
        )
        return

    context = ssl.create_default_context()
    with smtplib.SMTP(cfg["MAIL_SERVER"], cfg["MAIL_PORT"]) as server:
        if cfg.get("MAIL_USE_TLS"):
            server.starttls(context=context)
        server.login(cfg["MAIL_USERNAME"], cfg["MAIL_PASSWORD"])
        server.send_message(msg)


def _wrap_html(title, body_html, cta_label=None, cta_url=None):
    cta_html = ""
    if cta_url:
        cta_html = f"""
        <tr><td style="padding:24px 0;">
          <a href="{cta_url}" style="background:#43637E;color:#ffffff;padding:12px 28px;
             border-radius:10px;text-decoration:none;font-weight:600;font-family:Inter,Arial,sans-serif;">
             {cta_label}
          </a>
        </td></tr>"""
    return f"""
    <html><body style="margin:0;background:#0d0a14;font-family:Inter,Arial,sans-serif;">
      <table width="100%" cellpadding="0" cellspacing="0" style="max-width:560px;margin:40px auto;
        background:#1b1330;border-radius:16px;padding:32px;color:#e8e6f0;">
        <tr><td>
          <div style="font-size:20px;font-weight:700;color:#ffffff;margin-bottom:4px;">
            🛡️ M4HDeepGuard
          </div>
          <div style="font-size:12px;color:#9d97b5;margin-bottom:24px;">
            Deepfake &amp; Voice Clone Detection
          </div>
          <h2 style="color:#ffffff;font-size:18px;">{title}</h2>
          <div style="font-size:14px;line-height:1.6;color:#c7c2dc;">{body_html}</div>
        </td></tr>
        {cta_html}
        <tr><td style="font-size:11px;color:#655f7d;padding-top:24px;border-top:1px solid #2a2140;">
          {BRAND_FOOTER.replace(chr(10), '<br/>')}
        </td></tr>
      </table>
    </body></html>
    """


def send_verification_email(to_email, full_name, verification_url):
    html = _wrap_html(
        "Confirm your email address",
        f"Hi {full_name}, please confirm your email to activate your M4HDeepGuard account. "
        f"This link expires in 24 hours.",
        cta_label="Verify Email",
        cta_url=verification_url,
    )
    text = f"Hi {full_name}, confirm your email: {verification_url} (expires in 24 hours)"
    _send(to_email, "Verify your email", html, text)


def send_password_reset_email(to_email, full_name, reset_url):
    html = _wrap_html(
        "Reset your password",
        f"Hi {full_name}, we received a request to reset your password. "
        f"This link expires in 30 minutes. If you didn't request this, you can ignore this email.",
        cta_label="Reset Password",
        cta_url=reset_url,
    )
    text = f"Hi {full_name}, reset your password: {reset_url} (expires in 30 minutes)"
    _send(to_email, "Reset your password", html, text)
