"""Disposable MUTH engine + OIDC enrollment consent smoke test. No real identity or provider calls."""
import threading,time,http.client,json,urllib.parse,base64,hashlib,secrets
from http.cookies import SimpleCookie
from unittest.mock import patch
import uvicorn
from muth.config import Settings
from muth.main import create_app
from muth.account_access import totp
from muth.auth.consola.armazem import Member
from muth.auth.consola.modelos import PartnerAppInput
s=Settings(produto="auth",engine_mode="biometric",biometric_manifest="/research/manifest.json",database_url="sqlite://",learning_enabled=False,capture_learning_enabled=False,capture_review_evidence_enabled=False,oidc_identity_proof_live_enabled=True,account_face_login_policy="calibrated",verify_decision_policy="calibrated",person_sms_backend="disabled",mail_backend="resend",mail_from="MUTH <auth@example.test>",resend_relay_enabled=True,oidc_issuer="https://muth.africa")
app=create_app(s)
app.state.console.webhooks=None
server=uvicorn.Server(uvicorn.Config(app,host="127.0.0.1",port=18080,log_level="warning",access_log=False,proxy_headers=True,forwarded_allow_ips="127.0.0.1"))
cookies={}
def req(method,path,payload=None,csrf=None):
    headers={"Host":"muth.africa","X-Forwarded-Proto":"https","Origin":"https://muth.africa","Referer":"https://muth.africa/entrar","Cookie":"; ".join(f"{k}={v}" for k,v in cookies.items())}
    if csrf:headers["X-CSRF-Token"]=csrf
    if payload is not None:headers["Content-Type"]="application/json"
    c=http.client.HTTPConnection("127.0.0.1",18080,timeout=15)
    c.request(method,path,body=json.dumps(payload).encode() if payload is not None else None,headers=headers)
    r=c.getresponse(); raw=r.read()
    for h,v in r.getheaders():
        if h.lower()=="set-cookie":
            jar=SimpleCookie();jar.load(v)
            for k,m in jar.items():cookies[k]=m.value
    c.close()
    try:body=json.loads(raw)
    except:body={}
    return r.status,body
with patch("muth.mailer.urllib.request.build_opener") as mail:
    mail.return_value.open.return_value.__enter__.return_value.status=200
    t=threading.Thread(target=server.run,daemon=True);t.start()
    try:
        for _ in range(150):
            if server.started:break
            time.sleep(.1)
        assert server.started
        reg={"name":"Synthetic Laboratory","company":"Laboratorio Exemplo","channel":"email","identifier":"lab-person@example.test","password":"LabSyntheticPassword123!","consent":True}
        status,body=req("POST","/account-api/register",reg); print("synthetic account registration",status,flush=True); assert status==201
        for _ in range(20):
            if mail.return_value.open.call_args:break
            time.sleep(.1)
        message=json.loads(mail.return_value.open.call_args.args[0].data)
        assert message["to"] # mock provider only
        otp=next(line.removeprefix("O seu código: ") for line in message["text"].splitlines() if line.startswith("O seu código: "))
        status,body=req("POST","/account-api/contact/confirm",{"codigo":otp},body["csrf_token"]);print("synthetic email confirmation",status,flush=True);assert status==200
        csrf=body["csrf_token"]
        status,mfa=req("POST","/account-api/mfa/setup",{},csrf);print("synthetic MFA setup",status,flush=True);assert status==200
        status,_=req("POST","/account-api/mfa/enable",{"code":totp(mfa["secret"],int(app.state.store.clock()//30))},csrf);print("synthetic MFA confirmation",status,flush=True);assert status==200
        status,body=req("GET","/account-api/session");assert status==200;csrf=body["csrf_token"]
        operator=Member(account_id="muth",org_id="synthetic-lab-org",role="proprietario",name="Synthetic lab only",unit="")
        cb="https://app.fedha.live/v1/auth/muth/callback"
        with app.state.store.db.transaction() as db:
            app.state.console._write_lock(db)
            result=app.state.console._create_partner_app(db,operator,PartnerAppInput(name="Synthetic Fedha Lab",domain="app.fedha.live",return_urls=[cb],scopes=["openid","muth.verified_identity"],environment="live"),reviewed=True,identity_minimal=True)
        verifier=secrets.token_urlsafe(48); challenge=base64.urlsafe_b64encode(hashlib.sha256(verifier.encode()).digest()).decode().rstrip("=")
        q=urllib.parse.urlencode({"response_type":"code","client_id":result["client_id"],"redirect_uri":cb,"scope":"openid muth.verified_identity","state":secrets.token_urlsafe(24),"nonce":secrets.token_urlsafe(24),"code_challenge":challenge,"code_challenge_method":"S256"})
        status,_=req("GET","/oauth/authorize?"+q); print("authorize",status,flush=True);assert status==200
        status,body=req("GET","/oauth-api/request?"+q);print("consent",status,flush=True); assert status==200
        facts=body["identity"];print("capture_gate",facts,flush=True);assert facts=={"required":True,"ready":False,"capture_available":True}
        csrf=body["csrf_token"]
        status,_=req("POST","/oauth-api/decision",{"query":q,"allow":True},csrf);print("unverified consent denied",status,flush=True);assert status==409
        status,cfg=req("GET","/capture-api/config");print("capture config",status,"inference",cfg.get("biometric_inference_ready"),"OCR",cfg.get("document_ocr_ready"),flush=True)
        assert status==200 and cfg["biometric_inference_ready"] and cfg["document_ocr_ready"]
        consent={"accepted":True,"purpose":"onboarding","policy_version":cfg["privacy_policy_version"],"identity_enrollment_opt_in":True,"identity_enrollment_policy_version":cfg["identity_enrollment_policy_version"],"camera_frames_opt_in":True,"camera_policy_version":cfg["live_camera_policy_version"],"learning_opt_in":False}
        status,_=req("POST","/account-api/biometric/sessions",{"consent":dict(consent,accepted=False),"device_group":"web"},csrf);print("declined consent",status,flush=True);assert status==422
        status,body=req("POST","/account-api/biometric/sessions",{"consent":consent,"device_group":"web"},csrf);print("capture session created",status,body.get("status"),flush=True)
        assert status==201 and body["status"]=="capture_pending" and body["capture"]["capture_token"]
        assert body["authenticated"] is False and body["authenticity_confirmed"] is False
        status,_=req("POST","/account-api/biometric/complete",{},csrf);print("no document / face completion refused",status,flush=True);assert status>=400
        status,_=req("POST","/oauth-api/decision",{"query":q,"allow":True},csrf);print("pending capture still denied",status,flush=True);assert status==409
        status,body=req("DELETE","/account-api/biometric",{},csrf);print("enrollment cancelled",status,body.get("status"),flush=True);assert status==200
        status,body=req("GET","/account-api/biometric/status");assert status==200 and body["status"]=="not_enrolled"
        print("PASS isolated MUTH engine, OIDC, consent, capture start, no proof without BI and face, and cancellation",flush=True)
    finally:
        server.should_exit=True;t.join(timeout=10)
