"""Accept an approved LIVE credential via root-local stdin. Never display secret."""
import json
import os
import re
import shutil
import stat
import sys
import tempfile
from pathlib import Path

ROOT = Path("/srv/fedha-app-production")
DEST = ROOT / "secrets" / "muth-live"
CALLBACK = "https://app.fedha.live/v1/auth/muth/callback"
TEST_CLIENT = "app-16dc38e4cdbda328"
EXPECTED_KEYS = {"environment", "approved", "client_id", "client_secret", "redirect_uri", "scopes"}


def validate(bundle):
    if type(bundle) is not dict or set(bundle) != EXPECTED_KEYS:
        raise ValueError("invalid bundle")
    if bundle["environment"] != "live" or bundle["approved"] is not True:
        raise ValueError("not approved live")
    cid, secret = bundle["client_id"], bundle["client_secret"]
    if not isinstance(cid, str) or not re.fullmatch(r"app-[a-f0-9]{16}", cid) or cid == TEST_CLIENT:
        raise ValueError("invalid client")
    if not isinstance(secret, str) or not re.fullmatch(r"mcs_[A-Za-z0-9_-]{32,128}", secret):
        raise ValueError("invalid secret")
    if bundle["redirect_uri"] != CALLBACK:
        raise ValueError("invalid callback")
    scopes = bundle["scopes"]
    if not isinstance(scopes, list) or not all(isinstance(x, str) for x in scopes) or not {"openid", "muth.verified_identity"} <= set(scopes):
        raise ValueError("missing scopes")
    return cid, secret


def preflight(dest: Path, require_root=True):
    if require_root and os.geteuid() != 0:
        raise PermissionError("root required")
    root = dest.parent.parent
    if not root.is_dir() or root.is_symlink():
        raise PermissionError("invalid root")
    if require_root and (root.stat().st_uid != 0 or stat.S_IMODE(root.stat().st_mode) & 0o077):
        raise PermissionError("private root required")
    if dest.parent.exists() and (dest.parent.is_symlink() or not dest.parent.is_dir() or
                               (require_root and (dest.parent.stat().st_uid != 0 or stat.S_IMODE(dest.parent.stat().st_mode) & 0o077))):
        raise PermissionError("private destination required")
    if require_root:
        # Inspect only the nonsecret feature flags. No credential contents are used.
        required = {"PUBLIC_PRELAUNCH":"true","PUBLIC_SIGNUP_ENABLED":"false","MUTH_OIDC_ENABLED":"false","FREE_LAUNCH":"true"}
        actual = {}
        with (root / "api.env").open() as f:
            for line in f:
                name, sep, value = line.strip().partition("=")
                if sep and name in required:
                    actual[name] = value
        if actual != required:
            raise PermissionError("safe prelaunch flags required")
    if os.path.lexists(dest):
        raise FileExistsError("destination already exists")


def store(bundle, dest: Path, require_root=True):
    cid, secret = validate(bundle)
    preflight(dest, require_root)
    dest.parent.mkdir(mode=0o700, exist_ok=True)
    # Temporary directory and both files are private before any write.
    tmp = Path(tempfile.mkdtemp(prefix=".muth-live-", dir=dest.parent))
    try:
        for name, value in (("muth_oidc_client_id", cid), ("muth_oidc_client_secret", secret)):
            fd = os.open(tmp / name, os.O_WRONLY | os.O_CREAT | os.O_EXCL | os.O_NOFOLLOW, 0o600)
            with os.fdopen(fd, "w") as file:
                file.write(value + "\n")
                file.flush()
                os.fsync(file.fileno())
        fd = os.open(tmp, os.O_RDONLY | os.O_DIRECTORY)
        try:
            os.fsync(fd)
        finally:
            os.close(fd)
        # POSIX rename refuses to replace a populated directory, never overwrite credentials.
        preflight(dest, require_root)
        os.rename(tmp, dest)
        parent = os.open(dest.parent, os.O_RDONLY | os.O_DIRECTORY)
        try:
            os.fsync(parent)
        finally:
            os.close(parent)
    finally:
        if tmp.exists():
            shutil.rmtree(tmp)


def main():
    os.umask(0o077)
    try:
        if sys.argv[1:] == ["--preflight"]:
            preflight(DEST)
            print("READY: private credential destination unused")
            return
        if sys.argv[1:]:
            raise ValueError("unexpected arguments")
        raw = sys.stdin.buffer.read(4097)
        if not raw or len(raw) > 4096:
            raise ValueError("invalid size")
        store(json.loads(raw), DEST)
        print("STORED: approved LIVE credential; no service configuration changed")
    except Exception:
        # No tracebacks, input echo, credentials, IDs, or source data in logs.
        print("REFUSED: credential import not completed", file=sys.stderr)
        sys.exit(1)


if __name__ == "__main__":
    main()
