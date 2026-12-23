import base64
import logging
import re
from html import escape, unescape
from urllib.parse import quote

import httpx
import resend

from kleelab.core.config import settings

logger = logging.getLogger(__name__)

MAILTRAP_SEND_URL = "https://send.api.mailtrap.io/api/send"
# The most attachment bytes one email may carry (before base64).
MAX_ATTACHMENT_BYTES = 5 * 1024 * 1024

# (filename, content, MIME type)
Attachment = tuple[str, bytes, str]


def mask_address(address: str) -> str:
    """'b***@example.com': enough to tell two addresses apart in a log, not enough to read one."""

    local, at, domain = (address or "").partition("@")
    if not at:
        return "***"
    return f"{local[:1]}***@{domain}"


def _send(
    to: str,
    subject: str,
    html: str,
    reply_to: str | None = None,
    attachments: list[Attachment] | None = None,
) -> bool:
    """Deliver an email, returning whether a provider actually accepted it.

    Callers need the real answer: the previous version returned None either way,
    so the API reported "verification email sent" while silently discarding the
    message and stranding the account unverified forever.
    """

    text = _plain_text(html)

    if attachments and sum(len(data) for _, data, _ in attachments) > MAX_ATTACHMENT_BYTES:
        # The subject names the document; the address is masked, never logged whole.
        logger.error("Email %r to %s was not sent: its attachments are over 5 MB", subject, mask_address(to))
        return False

    if settings.MAILTRAP_API_TOKEN:
        return _send_mailtrap(to, subject, html, text, reply_to, attachments)

    if not settings.RESEND_API_KEY:
        # Locally there is no provider, so print the message rather than lose it.
        # Only in development: the body contains single-use tokens.
        if settings.ENVIRONMENT == "development":
            extra = f" with {len(attachments)} attachment(s)" if attachments else ""
            logger.warning("Email to %s%s was NOT delivered (no email provider set). Body:\n%s", to, extra, text)
        else:
            logger.error("No email provider is configured; email to %s was dropped", to)
        return False

    resend.api_key = settings.RESEND_API_KEY
    message = {"from": settings.SENDGRID_FROM_EMAIL, "to": [to], "subject": subject, "html": html, "text": text}
    if reply_to:
        message["reply_to"] = reply_to
    if attachments:
        message["attachments"] = [
            {"filename": name, "content": base64.b64encode(data).decode()} for name, data, _ in attachments
        ]
    resend.Emails.send(message)
    return True


def _send_mailtrap(
    to: str,
    subject: str,
    html: str,
    text: str,
    reply_to: str | None = None,
    attachments: list[Attachment] | None = None,
) -> bool:
    message: dict = {
        "from": {"email": settings.SENDGRID_FROM_EMAIL, "name": "KleeLab"},
        "to": [{"email": to}],
        "subject": subject,
        "html": html,
        "text": text,
    }
    if reply_to:
        message["headers"] = {"Reply-To": reply_to}
    if attachments:
        message["attachments"] = [
            {"content": base64.b64encode(data).decode(), "filename": name, "type": mime, "disposition": "attachment"}
            for name, data, mime in attachments
        ]
    try:
        response = httpx.post(
            MAILTRAP_SEND_URL,
            headers={"Authorization": f"Bearer {settings.MAILTRAP_API_TOKEN}"},
            json=message,
            timeout=15.0,
        )
        response.raise_for_status()
    except httpx.HTTPError as exc:
        # Never log the body: it can hold single-use tokens.
        logger.error("Mailtrap did not accept email to %s: %s", to, exc)
        return False
    return True


def _link(path: str, token: str, base: str | None = None) -> str:
    return f"{(base or settings.FRONTEND_URL).rstrip('/')}/{path.lstrip('/')}?token={quote(token)}"


# --- Layout ------------------------------------------------------------------
# One look for every email, matching the site: a flat colour field with one
# curved corner, one thick line drawn across it, then the message on white.
# The colour says what kind of email it is before a word is read:
#   blue   good news, or news with nothing to do
#   sun    we need something from the reader
#   white  quiet account mail
#   navy   the KleeLab team only
# Email clients ignore stylesheets and most modern CSS, so it is tables,
# bgcolor attributes and inline styles; the <style> block only adds phone sizes
# and dark mode. Anything a client drops falls back to something plain that
# still reads well. The logo and the drawings are PNGs served by the public
# site at /email/<name>.png (kleelab-frontend/src/app/email).

PAPER = "#f3f6fc"
INK = "#0e1530"
SLATE = "#4a5578"
GRID = "#dfe6f6"
COBALT = "#2340e8"
SUN = "#ffd23f"
PRUSSIAN = "#0c2470"

DISPLAY = "'Familjen Grotesk','Instrument Sans',Helvetica,Arial,sans-serif"
SANS = "'Instrument Sans',Helvetica,Arial,sans-serif"
FONTS = (
    "https://fonts.googleapis.com/css2?family=Familjen+Grotesk:wght@600"
    "&amp;family=Instrument+Sans:wght@400;600&amp;display=swap"
)

# kind: (field, headline, line under the headline, logo file)
KINDS = {
    "blue": (COBALT, "#ffffff", "#dbe3ff", "logo-on-blue"),
    "sun": (SUN, INK, "#4a3f10", "logo-ink"),
    "white": ("#ffffff", INK, SLATE, "logo-on-light"),
    "navy": (PRUSSIAN, "#ffffff", "#c9d6ff", "logo-on-navy"),
}

_PHONE_CSS = (
    "@media (max-width:620px){.p{padding-left:24px!important;padding-right:24px!important}.k{padding:0!important}"
    ".h1{font-size:36px!important;line-height:38px!important}.h2{font-size:30px!important;line-height:33px!important}"
    ".h{border-top-left-radius:56px!important}.w,.w a{width:100%!important;box-sizing:border-box}}"
)
_DARK_CSS = (
    ".o{background-color:#080d20!important}.c{background-color:#131b3a!important}.t{color:#f3f6fc!important}"
    ".s,.f,.f a{color:#b3bfdf!important}.r{border-color:#2c386a!important}.l{color:#a9bbff!important}"
)


def _p(html: str) -> str:
    """One paragraph of body copy. `html` must already be escaped."""

    return f'<p class="t" style="margin:0 0 18px;font-family:{SANS};font-size:17px;line-height:1.55;color:{INK}">{html}</p>'


def _ps(lines: list[str]) -> str:
    """Plain lines of text, escaped, one paragraph each."""

    return "".join(_p(escape(line)) for line in lines if line)


def _small(html: str) -> str:
    """A quieter line under the button. `html` must already be escaped."""

    return f'<p class="s" style="margin:0 0 18px;font-family:{SANS};font-size:15px;line-height:1.5;color:{SLATE}">{html}</p>'


def _a(text: str, url: str) -> str:
    """A text link. Both values are escaped here."""

    return f'<a class="l" href="{escape(url, quote=True)}" style="color:{COBALT};text-decoration:underline">{escape(text)}</a>'


def _rows(rows: list[tuple[str, str]]) -> str:
    """Facts in two columns, one line each. Plain text, escaped here."""

    cell = f"padding:13px 0;border-top:1px solid {GRID};font-family:{SANS};font-size:15px;line-height:1.4;vertical-align:top"
    return (
        '<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="margin:6px 0 28px">'
        + "".join(
            f'<tr><td class="s r" style="{cell};padding-right:16px;color:{SLATE}">{escape(label)}</td>'
            f'<td class="t r" align="right" style="{cell};font-weight:600;color:{INK}">{escape(value)}</td></tr>'
            for label, value in rows
        )
        + "</table>"
    )


def _copy_link(url: str) -> str:
    """The address in full, for a private link that must work even when the button does not."""

    return _small(
        "If the button does not work, copy this link into your browser:<br>"
        f'<a class="l" href="{escape(url, quote=True)}" style="color:{COBALT};word-break:break-all">{escape(url)}</a>'
    )


def _stage_bar(done: int, total: int, current: str | None) -> str:
    """How far a project has come: one bar per stage, yellow once finished."""

    bars = ""
    for index in range(total):
        colour = SUN if index < done else "#ffffff" if index == done else "#5a72f0"
        gap = 0 if index == total - 1 else 6
        bars += (
            f'<td style="padding-right:{gap}px"><table role="presentation" width="100%" cellpadding="0" cellspacing="0" '
            f'border="0"><tr><td height="16" bgcolor="{colour}" style="height:16px;font-size:0;line-height:0;'
            f'border-radius:99px;background-color:{colour}">&nbsp;</td></tr></table></td>'
        )
    words = f"{current}, stage {done + 1} of {total}" if current else f"All {total} stages are finished"
    return (
        '<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="table-layout:fixed">'
        f"<tr>{bars}</tr></table>"
        f'<p style="margin:14px 0 0;font-family:{SANS};font-size:15px;line-height:1.4;color:#ffffff">{escape(words)}</p>'
    )


def _layout(
    *,
    kind: str,
    heading: str,
    body: str,
    sub: str = "",
    art: str = "",
    button: tuple[str, str] | None = None,
    after: str = "",
    preheader: str = "",
    stage_bar: str = "",
    letter: bool = False,
    footer: str = "You are getting this because you have a KleeLab account.",
    footer_link: tuple[str, str] | None = None,
) -> str:
    """Wrap an email's content in the house layout.

    `kind` picks the colour field and `art` the drawing on it ("tick" is
    /email/<kind>-tick.png). `heading`, `sub`, `preheader`, `footer` and
    `footer_link` are plain text and escaped here; `body`, `after` and
    `stage_bar` are HTML the caller has already escaped.
    """

    field, headline, under, logo = KINDS[kind]
    site = settings.FRONTEND_URL.rstrip("/")
    href = escape(site, quote=True)

    action = ""
    if button:
        text, url = button
        action = (
            '<table role="presentation" cellpadding="0" cellspacing="0" border="0" class="w" style="margin:8px 0 28px">'
            f'<tr><td align="center" bgcolor="{COBALT}" style="border-radius:99px;background-color:{COBALT}">'
            f'<a href="{escape(url, quote=True)}" target="_blank" style="display:block;padding:17px 32px;'
            f"font-family:{SANS};font-size:17px;line-height:20px;font-weight:600;color:#ffffff;text-decoration:none;"
            f'border-radius:99px">{escape(text)}</a></td></tr></table>'
        )

    # A short headline is set big. A long one, or a letter, steps down so it never fills the screen.
    small_head = letter or len(heading) > 44
    size, line, css_class = (34, 38, "h1 h2") if small_head else (52, 52, "h1")
    title = (
        f'<h1 class="{css_class}" style="margin:0;font-family:{DISPLAY};font-size:{size}px;line-height:{line}px;'
        f'font-weight:600;letter-spacing:-1.2px;color:{headline}">{escape(heading)}</h1>'
    )
    if sub:
        title += f'<p style="margin:16px 0 0;font-family:{SANS};font-size:18px;line-height:26px;color:{under}">{escape(sub)}</p>'
    if stage_bar:
        title += f'<div style="padding-top:36px">{stage_bar}</div>'
    drawing = ""
    if art:
        drawing = (
            f'<tr><td style="padding:0;font-size:0;line-height:0"><img src="{href}/email/{kind}-{art}.png" width="600" alt="" '
            'style="display:block;width:100%;max-width:600px;height:auto;border:0"></td></tr>'
            '<tr><td height="34" style="height:34px;font-size:0;line-height:0">&nbsp;</td></tr>'
        )
    dark = _DARK_CSS + (".h{background-color:#e8eeff!important}" if kind == "white" else "")
    edge = f";border-top:1px solid {GRID}" if kind == "white" else ""
    extra = ""
    if footer_link:
        extra = f' <a href="{escape(footer_link[1], quote=True)}" style="color:{SLATE}">{escape(footer_link[0])}</a>.'
    return f"""<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="color-scheme" content="light dark">
<meta name="supported-color-schemes" content="light dark">
<title>{escape(heading)}</title>
<link href="{FONTS}" rel="stylesheet">
<style>{_PHONE_CSS}@media (prefers-color-scheme:dark){{{dark}}}</style>
<!--[if mso]><style>*{{font-family:Arial,sans-serif!important}}</style><![endif]-->
</head>
<body class="o" style="margin:0;padding:0;background-color:{PAPER}">
<div style="display:none;max-height:0;overflow:hidden;opacity:0">{escape(preheader or heading)}</div>
<table role="presentation" class="o" width="100%" cellpadding="0" cellspacing="0" border="0" bgcolor="{PAPER}" style="background-color:{PAPER}">
<tr><td class="k" align="center" style="padding:32px 16px">
<!--[if mso]><table role="presentation" width="600" cellpadding="0" cellspacing="0" border="0"><tr><td><![endif]-->
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="max-width:600px">
<tr><td class="h" bgcolor="{field}" style="background-color:{field};border-top-left-radius:80px">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0">
<tr><td class="p" style="padding:36px 44px 0"><a href="{href}" style="text-decoration:none"><img src="{href}/email/{logo}.png" width="138" height="28" alt="KleeLab" style="display:block;border:0;font-family:{SANS};font-size:22px;font-weight:700;color:{headline}"></a></td></tr>
<tr><td class="p" style="padding:{36 if small_head else 52}px 44px {30 if art else 40}px">{title}</td></tr>
{drawing}
</table>
</td></tr>
<tr><td class="c p" bgcolor="#ffffff" style="background-color:#ffffff;padding:40px 44px 22px{edge}">
{body}
{action}
{after}
</td></tr>
<tr><td class="f p" style="padding:26px 44px 40px;font-family:{SANS};font-size:13px;line-height:1.6;color:{SLATE}">
{escape(footer)}{extra}<br>
KleeLab builds websites and systems. <a href="{href}" style="color:{SLATE}">kleelab.com</a>
</td></tr>
</table>
<!--[if mso]></td></tr></table><![endif]-->
</td></tr>
</table>
</body>
</html>"""


def _plain_text(html: str) -> str:
    """A plain-text version for clients that do not show HTML, and for spam filters."""

    body = re.sub(r"(?is)<(head|style|title)\b.*?</\1>", "", html)
    body = re.sub(r'(?is)<div style="display:none[^>]*>.*?</div>', "", body)
    body = re.sub(r"(?s)<!--.*?-->", "", body)
    body = re.sub(r'(?i)<img\b[^>]*alt="([^"]*)"[^>]*>', r"\1", body)
    # Two columns of facts read as "Label: value".
    body = re.sub(r'(?i)</td>\s*<td class="t r"', ': </td><td class="t r"', body)
    # Keep where a link goes: "Open your project (https://...)".
    body = re.sub(r'(?is)<a\b[^>]*href="([^"]+)"[^>]*>(.*?)</a>', lambda m: _link_text(m.group(2), m.group(1)), body)
    body = re.sub(r"(?i)<br\s*/?>", "\n", body)
    body = re.sub(r"(?i)</(p|h1|tr|table|div)>", "\n\n", body)
    body = unescape(re.sub(r"<[^>]+>", "", body))
    lines = [re.sub(r"[ \t]+", " ", line).strip() for line in body.splitlines()]
    return re.sub(r"\n{3,}", "\n\n", "\n".join(lines)).strip() + "\n"


def _link_text(inner: str, href: str) -> str:
    words = re.sub(r"<[^>]+>", "", inner).strip()
    url = unescape(href)
    return url if not words or unescape(words) == url else f"{words} ({url})"


# --- Accounts ----------------------------------------------------------------


def send_password_reset_email(email: str, token: str, staff: bool = False) -> bool:
    # Staff reset on the team dashboard, never on the public site.
    url = _link("reset-password", token, settings.ADMIN_URL if staff else None)
    return _send(
        email,
        "Reset your KleeLab password",
        _layout(
            kind="white",
            art="key",
            heading="Choose a new password",
            preheader="The link works once and expires in 15 minutes.",
            body=_p("Someone asked to reset the password for this account. If it was you, choose a new one here. "
                    "The link works once and expires in 15 minutes."),
            button=("Choose a new password", url),
            after=_p("<strong>Not you?</strong> Ignore this email. Your password stays as it is.") + _copy_link(url),
        ),
    )


def send_agency_lead_notification(lead_email: str, feature: str) -> None:
    # Both values come from a public form, so they are escaped before they reach
    # an inbox that renders HTML.
    _send(
        settings.TEAM_INBOX or settings.SENDGRID_FROM_EMAIL,
        "New KleeLab enquiry",
        _layout(
            kind="navy",
            letter=True,
            heading="Someone wants to work with us",
            body=_p(f"<strong>{escape(lead_email)}</strong>") + _p(escape(feature)),
            button=("Open the enquiries", _admin_link("leads")),
            footer="Sent to the KleeLab team.",
        ),
    )
    post_to_slack(f"New enquiry from {lead_email}: {feature}", _admin_link("leads"))

# --- Client projects ------------------------------------------------------
# Everything interpolated here can come from a client or a visitor, so it is
# escaped: these land in our own inbox and a client's, and an email client
# renders HTML.


def _dashboard_link(project_id: str) -> str:
    return f"{settings.FRONTEND_URL.rstrip('/')}/dashboard/projects/{project_id}"


def send_project_invite_email(email: str, name: str | None, project_title: str, token: str) -> bool:
    """Invite a client whose account we created when we set up their project."""

    url = _link("reset-password", token)
    return _send(
        email,
        f"Your KleeLab project: {project_title}",
        _layout(
            kind="blue",
            art="loops",
            heading="Your project has a home",
            sub=project_title,
            preheader="Choose a password to open your project page.",
            body=_p(f"Hi {escape(name or 'there')},")
            + _p("We have set up a page for your project. Everything happens there: you can follow each stage, "
                 "approve work, send us files and pay invoices.")
            + _p("Choose a password to open it."),
            button=("Choose a password", url),
            after=_small("This link works for 7 days. If it has run out, reply to this email and we will send a new one.")
            + _copy_link(url),
            footer="You are getting this because KleeLab set up a project for you.",
        ),
    )


# What a project email is about: the colour, the drawing, the line of help and the button.
NOTICES = {
    "update": ("blue", "", "The details are on your project page. Reply there and the whole team will see it.",
               "Open your project"),
    "started": ("blue", "loops", "You can follow each stage, approve work, send us files and pay invoices on your "
                "project page.", "Open your project"),
    "message": ("blue", "bubble", "Read it and reply on your project page.", "Open your project"),
    "paid": ("blue", "tick", "The invoice is marked as paid on your project page.", "Open your project"),
    "approval": ("sun", "tick", "If it is right, approve it. If something is off, tell us what to change.",
                 "Look and approve"),
    "invoice": ("sun", "paper", "You can see it and pay on your project page.", "Open the invoice"),
    "notice": ("white", "", "The details are on your project page. Reply there and the whole team will see it.",
               "Open your project"),
}


def send_client_project_notice(
    email: str,
    project_id: str,
    project_title: str,
    headline: str,
    about: str = "update",
    stages: tuple[int, int, str | None] | None = None,
) -> bool:
    """Tell a client something happened on their project.

    `about` is a key of NOTICES. `stages` is (finished, total, current stage's
    name), drawn as a bar on updates.
    """

    kind, art, help_line, button = NOTICES[about]
    # The first sentence is the headline; anything after it is read below.
    first, _, rest = headline.partition(". ")
    return _send(
        email,
        f"{project_title}: {headline}",
        _layout(
            kind=kind,
            art=art,
            heading=first.rstrip("."),
            sub=project_title,
            preheader=rest or help_line,
            stage_bar=_stage_bar(*stages) if stages and kind == "blue" and not art else "",
            body=_ps([rest, help_line]),
            button=(button, _dashboard_link(project_id)),
            footer="You are getting this because you have a project with KleeLab.",
            footer_link=("Choose which emails you get", f"{settings.FRONTEND_URL.rstrip('/')}/account#emails"),
        ),
    )


def send_invoice_reminder(
    email: str,
    name: str | None,
    project_id: str,
    project_title: str,
    number: str,
    title: str,
    amount: str,
    due: str,
    days_left: int,
) -> bool:
    """Remind a client about an unpaid invoice: before it is due, on the day, or after."""

    if days_left > 0:
        headline = f"{number} is due on {due}"
        title_line = f"{amount} is due on {due}"
        lead = f"A reminder that invoice {escape(number)} is due on {escape(due)}."
    elif days_left == 0:
        headline = f"{number} is due today"
        title_line = f"{amount} is due today"
        lead = f"Invoice {escape(number)} is due today."
    else:
        late = -days_left
        headline = f"{number} is {late} day{'s' if late != 1 else ''} overdue"
        title_line = f"{amount} is {late} day{'s' if late != 1 else ''} overdue"
        lead = f"Invoice {escape(number)} was due on {escape(due)} and has not been paid yet."
    return _send(
        email,
        f"{project_title}: {headline}",
        _layout(
            kind="sun",
            art="gap",
            heading=title_line,
            sub=project_title,
            preheader=f"{headline}. Pay by card on your project page.",
            body=_p(f"Hi {escape(name or 'there')},")
            + _p(lead)
            + _p("You can pay it by card on your project page.")
            + _rows([("Invoice", number), ("For", title), ("Due", due), ("To pay", amount)]),
            button=("Pay invoice", _dashboard_link(project_id)),
            after=_small("Already paid, or paying by bank transfer? Reply to this email and we will mark it paid."),
            footer="You are getting this because you have an unpaid invoice with KleeLab.",
        ),
        reply_to=settings.REPLY_TO_EMAIL or settings.TEAM_INBOX,
    )


def _admin_link(path: str) -> str:
    return f"{(settings.ADMIN_URL or settings.FRONTEND_URL).rstrip('/')}/{path.lstrip('/')}"


def post_to_slack(text: str, link: str | None = None) -> bool:
    """Post a line to the team's Slack channel, when SLACK_WEBHOOK_URL is set."""

    if not settings.SLACK_WEBHOOK_URL:
        return False
    # Slack reads <...> as links and mentions, so a client's words are escaped.
    message = text.replace("&", "&amp;").replace("<", "&lt;").replace(">", "&gt;")
    if link:
        message += f"\n<{link}|Open it in the team dashboard>"
    try:
        httpx.post(settings.SLACK_WEBHOOK_URL, json={"text": message}, timeout=5).raise_for_status()
    except httpx.HTTPError as exc:
        logger.error("Slack did not accept a team notice: %s", exc)
        return False
    return True


def send_team_notice(
    subject: str,
    lines: list[str],
    project_id: str | None = None,
    also_to: list[str] | None = None,
    path: str | None = None,
) -> bool:
    """Tell the KleeLab team something happened that needs a person.

    Goes to the team inbox, to `also_to` (the person in charge of the project),
    and to Slack when it is set up, with a link straight to the project, or to
    `path` in the team dashboard for anything that is not a project.
    """

    link = _admin_link(f"projects/{project_id}") if project_id else _admin_link(path) if path else None
    body = _layout(
        kind="navy",
        letter=True,
        heading=subject,
        body=_ps(lines),
        button=("Open in the team dashboard", link) if link else None,
        footer="Sent to the KleeLab team.",
    )
    inbox = settings.TEAM_INBOX or settings.SENDGRID_FROM_EMAIL
    sent = _send(inbox, subject, body)
    for email in sorted({e.lower() for e in also_to or []} - {inbox.lower()}):
        _send(email, subject, body)
    post_to_slack(subject, link)
    return sent


def send_staff_invite_email(email: str, name: str | None, inviter: str | None, token: str) -> bool:
    """Welcome a new teammate: choose a password on the team dashboard."""

    url = _link("reset-password", token, settings.ADMIN_URL)
    who = escape(inviter) if inviter else "The KleeLab team"
    return _send(
        email,
        "You have been added to the KleeLab team",
        _layout(
            kind="navy",
            art="loop",
            heading="Welcome to the team",
            preheader="Choose a password to sign in.",
            body=_p(f"Hi {escape(name or 'there')},")
            + _p(f"{who} gave you an account on the team dashboard, where we run client projects. "
                 "Choose a password to sign in."),
            button=("Choose a password", url),
            after=_p("When you are in, turn on two-step sign-in from your Account page. "
                     "The dashboard holds client data and payments.")
            + _small("This link works once, for 7 days.")
            + _copy_link(url),
            footer="You are getting this because someone added you to the KleeLab team.",
        ),
    )


def send_security_notice(email: str, subject: str, lines: list[str], button: tuple[str, str] | None = None) -> bool:
    """A heads-up about a change to someone's own sign-in, with a (text, link) button when there is one thing to do."""

    return _send(
        email,
        subject,
        _layout(
            kind="white",
            art="lock",
            heading=subject,
            preheader=lines[0] if lines else "",
            body=_ps(lines),
            button=button,
            footer="We send this whenever the sign-in details on your KleeLab account change.",
        ),
    )


def send_lead_reply(email: str, subject: str, body: str, sender_name: str | None) -> bool:
    """A personal reply to an enquiry, written in the team dashboard.

    Plain text from the team, so it is escaped and its line breaks kept. Replies
    to it go to the shared inbox, not the no-reply sending address.
    """

    paragraphs = [p.strip() for p in body.replace("\r\n", "\n").split("\n\n") if p.strip()]
    html = "".join(_p(escape(p).replace(chr(10), "<br>")) for p in paragraphs)
    signature = f"{escape(sender_name)}<br>KleeLab" if sender_name else "The KleeLab team"
    return _send(
        email,
        subject,
        _layout(
            kind="white",
            letter=True,
            heading=subject,
            body=html + _p(f"<strong>{signature}</strong>"),
            after=_small("Reply to this email to answer us directly."),
            footer="You are getting this because you got in touch with KleeLab.",
        ),
        reply_to=settings.REPLY_TO_EMAIL or settings.TEAM_INBOX,
    )


def send_proposal_email(
    email: str,
    name: str | None,
    title: str,
    reference: str,
    url: str,
    total: str,
    valid_until: str | None,
    sender_name: str | None,
) -> bool:
    """Send an enquirer the private link to their proposal."""

    who = escape(sender_name) if sender_name else "The KleeLab team"
    return _send(
        email,
        f"Your proposal from KleeLab: {title}",
        _layout(
            kind="sun",
            art="paper",
            heading="Your proposal is ready",
            sub=title,
            preheader=f"{total} in total. Read it and accept online.",
            body=_p(f"Hi {escape(name or 'there')},")
            + _p(f"{who} has written up what we would build for you, how long it takes and what it costs.")
            + _rows([("Proposal", reference), ("Total", total)] + ([("Open until", valid_until)] if valid_until else [])),
            button=("Read your proposal", url),
            after=_p("If it is right, accept it on the page. That opens your project, and the deposit invoice is "
                     "ready to pay.")
            + _small("Questions or changes? Reply to this email and we will update it.")
            + _copy_link(url),
            footer="You are getting this because you asked KleeLab for a proposal.",
        ),
        reply_to=settings.REPLY_TO_EMAIL or settings.TEAM_INBOX,
    )


# --- Calls ---------------------------------------------------------------------


def send_call_confirmation(
    email: str,
    name: str,
    when: str,
    minutes: int,
    manage_url: str,
    calendar_url: str,
    meeting_url: str | None,
    moved: bool = False,
) -> bool:
    """Confirm a booked (or moved) call, with the joining link and a way to change it."""

    day, _, time = when.partition(", ")
    return _send(
        email,
        f"{'Moved' if moved else 'Booked'}: your call with KleeLab, {when}",
        _layout(
            kind="blue",
            art="bubble",
            heading=f"{'We will now talk' if moved else 'We will talk'} on {day}",
            sub=f"{time}, {minutes} minutes" if time else f"{minutes} minutes",
            preheader=f"Your {minutes}-minute call with KleeLab is {'now ' if moved else ''}on {when}.",
            body=_p(f"Hi {escape(name)}, your free call is {'moved' if moved else 'booked'}.")
            + _p("Bring whatever helps: a site you like, a rough idea, a budget. "
                 "We will listen first, then tell you honestly what we would build and roughly what it costs.")
            + ("" if meeting_url else _p("We will email you the video link before the call.")),
            button=("Join the call", meeting_url) if meeting_url else ("Move or cancel the call", manage_url),
            after=_p(_a("Add it to Google Calendar", calendar_url)
                     + (f"<br>{_a('Move or cancel the call', manage_url)}" if meeting_url else "")),
            footer="You are getting this because you booked a call with KleeLab.",
        ),
        reply_to=settings.REPLY_TO_EMAIL or settings.TEAM_INBOX,
    )


def send_call_cancelled(
    email: str, name: str, when: str, book_url: str, by_team: bool, reason: str | None = None
) -> bool:
    """Confirm a cancelled call, or tell the booker we had to cancel it."""

    if by_team:
        lead = _p(f"We are sorry: we have had to cancel your call on {escape(when)}.")
        if reason:
            lead += _p(escape(reason))
        again = _p("Please pick another time that suits you. It only takes a minute.")
    else:
        lead = _p(f"Your call on {escape(when)} is cancelled. Nothing else to do.")
        again = _p("If you would like to talk another time, book again whenever suits you.")
    return _send(
        email,
        f"Cancelled: your call with KleeLab, {when}",
        _layout(
            kind="white",
            art="broken",
            heading="Your call is cancelled",
            sub=when,
            preheader="Please pick another time that suits you." if by_team else "There is nothing else to do.",
            body=_p(f"Hi {escape(name)},") + lead + again,
            button=("Book another time", book_url),
            footer="You are getting this because you booked a call with KleeLab.",
        ),
        reply_to=settings.REPLY_TO_EMAIL or settings.TEAM_INBOX,
    )


# --- Offline invoices and receipts (people without an account) ---------------------

OFFLINE_FOOTER = "You are getting this because you did business with KleeLab."


def _staff_message(message: str | None) -> str:
    """A note typed by the team: escaped, with its paragraphs and line breaks kept."""

    if not message:
        return ""
    paragraphs = [p.strip() for p in message.replace("\r\n", "\n").split("\n\n") if p.strip()]
    return "".join(_p(escape(p).replace(chr(10), "<br>")) for p in paragraphs)


def send_offline_invoice_email(
    to: str,
    name: str | None,
    number: str,
    total: str,
    balance: str | None,
    due: str | None,
    message: str | None,
    pdf: bytes,
) -> bool:
    """An offline invoice, with its PDF attached. `balance` is None once nothing is owed."""

    from kleelab.services.invoice_pdf import offline_pdf_filename

    heading = f"{balance or total} due" if balance else f"Invoice {number}"
    lines = [f"Hi {escape(name or 'there')},"]
    if balance and balance != total:
        lead = (f"Invoice {escape(number)} for {escape(total)} is attached. "
                f"{escape(balance)} is still to pay")
    elif balance:
        lead = f"Invoice {escape(number)} for {escape(total)} is attached"
    else:
        lead = f"Invoice {escape(number)} for {escape(total)} is attached, and it is fully paid"
    lead += f", by {escape(due)}." if balance and due else "."
    body = _p(lines[0]) + _staff_message(message) + _p(lead)
    rows = [("Invoice", number), ("Total", total)]
    if balance and balance != total:
        rows.append(("Still to pay", balance))
    if balance and due:
        rows.append(("Due", due))
    body += _rows(rows)
    if balance:
        body += _p(f"The PDF has our bank details. Please use <strong>{escape(number)}</strong> as the payment reference.")
    return _send(
        to,
        f"KleeLab invoice {number}",
        _layout(
            kind="sun" if balance else "blue",
            art="paper" if balance else "tick",
            heading=heading,
            sub=f"By {due}" if balance and due else "",
            preheader=f"Invoice {number} is attached as a PDF.",
            body=body,
            after=_small("Questions? Reply to this email."),
            footer=OFFLINE_FOOTER,
        ),
        reply_to=settings.REPLY_TO_EMAIL or settings.TEAM_INBOX,
        attachments=[(offline_pdf_filename(number), pdf, "application/pdf")],
    )


def send_offline_receipt_email(
    to: str,
    name: str | None,
    number: str,
    amount: str,
    invoice_number: str | None,
    balance: str | None,
    message: str | None,
    pdf: bytes,
) -> bool:
    """A receipt, with its PDF attached.

    `balance` is what is still owed on the invoice now, if anything: the caller
    passes the invoice's current balance, which can differ from the figure
    printed on the PDF when later payments were recorded or voided.
    """

    from kleelab.services.invoice_pdf import offline_pdf_filename

    lead = f"Receipt {escape(number)} for {escape(amount)} is attached"
    lead += f", against invoice {escape(invoice_number)}." if invoice_number else "."
    body = _p(f"Hi {escape(name or 'there')},") + _staff_message(message) + _p(lead)
    body += _rows([("Receipt", number)] + ([("For invoice", invoice_number)] if invoice_number else [])
                  + [("Amount received", amount)])
    if invoice_number:
        body += _p(f"{escape(balance)} is still to pay on {escape(invoice_number)}." if balance
                   else f"{escape(invoice_number)} is now fully paid.")
    return _send(
        to,
        f"KleeLab receipt {number}",
        _layout(
            kind="blue",
            art="tick",
            heading=f"Thank you: we received {amount}",
            preheader=f"Receipt {number}: {amount}",
            body=body,
            after=_small("Questions? Reply to this email."),
            footer=OFFLINE_FOOTER,
        ),
        reply_to=settings.REPLY_TO_EMAIL or settings.TEAM_INBOX,
        attachments=[(offline_pdf_filename(number), pdf, "application/pdf")],
    )
