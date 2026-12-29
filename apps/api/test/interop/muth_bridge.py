"""Local ASGI bridge for interop tests only; no public socket or real records."""
import json
import os
import secrets
import sys
from unittest.mock import patch
from fastapi.testclient import TestClient
from muth.main import create_app
from muth.account_access import totp
from tests.test_sessions import settings
from tests.test_accounts import REGISTER
from tests.test_account_access import ORGANIZATION

issuer = "https://muth.africa"  # ASGI virtual URL: TestClient never connects to this host.
origin = "https://app.fedha.live"
client_id = os.environ["LAB_PINNED_CLIENT_ID"]
app = create_app(settings(produto="auth", document_ocr_enabled=False, mail_backend="resend",
                          mail_from="MUTH <auth@example.test>", resend_relay_enabled=True))
now = 1_800_000_000.0
app.state.store.clock = lambda: now
app.state.console.webhooks = None
with patch("muth.mailer.urllib.request.build_opener") as opener, TestClient(app, base_url=issuer, follow_redirects=False) as client:
    reg = client.post("/account-api/register", json=REGISTER | {"organization": ORGANIZATION})
    assert reg.status_code == 201
    headers = {"X-CSRF-Token": reg.json()["csrf_token"]}
    message = json.loads(opener.return_value.open.call_args.args[0].data)
    otp = next(line.removeprefix("O seu código: ") for line in message["text"].splitlines() if line.startswith("O seu código: "))
    confirmed = client.post("/account-api/contact/confirm", json={"codigo": otp}, headers=headers)
    assert confirmed.status_code == 200
    headers = {"X-CSRF-Token": confirmed.json()["csrf_token"]}
    setup = client.post("/account-api/mfa/setup", json={}, headers=headers)
    assert setup.status_code == 200
    enabled = client.post("/account-api/mfa/enable", json={"code": totp(setup.json()["secret"], int(now // 30))}, headers=headers)
    assert enabled.status_code == 200
    csrf = client.get("/account-api/session").json()["csrf_token"]
    # Only the synthetic identifier is pinned to the RP guard. The client
    # record, signing keys and client secret are newly generated in memory.
    original = secrets.token_hex
    def fixture_hex(nbytes=None):
        return client_id.removeprefix("app-") if nbytes == 8 else original(nbytes)
    with patch("muth.auth.consola.armazem.secrets.token_hex", side_effect=fixture_hex):
        create = client.post("/console-api/apps", json={
            "name": "Fedha Laboratory", "domain": "app.fedha.live",
            "return_urls": [origin + "/v1/auth/muth/callback"],
            "scopes": ["openid", "muth.verified_identity"], "environment": "sandbox",
        }, headers={"X-CSRF-Token": csrf})
    assert create.status_code == 201, (create.status_code, create.json().get("error", {}).get("code"), create.json().get("error", {}).get("message"))
    assert create.json()["client_id"] == client_id
    assert create.json()["environment"] == "sandbox"
    print(json.dumps({"ready": True, "client": client_id, "secret": create.json()["client_secret"]}), flush=True)
    for line in sys.stdin:
        q = json.loads(line)
        try:
            # A strict relative-path allowlist ensures no real MUTH/network access.
            path = q["path"]
            assert path.startswith(("/oauth/", "/oauth-api/"))
            assert not path.startswith("//")
            kwargs = {"headers": q.get("headers", {})}
            if q.get("json") is not None:
                kwargs["json"] = q["json"]
            elif q.get("body") is not None:
                kwargs["content"] = q["body"]
            response = client.request(q["method"], path, **kwargs)
            print(json.dumps({"status": response.status_code,
                              "location": response.headers.get("location"),
                              "body": response.text}), flush=True)
        except Exception as exc:
            print(json.dumps({"error": type(exc).__name__}), flush=True)
