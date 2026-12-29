import os
import stat
import tempfile
import unittest
from pathlib import Path
from import_secret import CALLBACK, TEST_CLIENT, store

BASE = dict(environment="live",approved=True,client_id="app-"+("a"*16),
            client_secret="mcs_"+("x"*43),redirect_uri=CALLBACK,
            scopes=["openid","muth.verified_identity"])

class SecretImportTest(unittest.TestCase):
    def test_private_atomic_write_no_overwrite_or_sandbox(self):
        with tempfile.TemporaryDirectory() as temp:
            root=Path(temp);dest=root/"secrets"/"muth-live"
            for bad in (dict(environment="sandbox"),dict(approved=False),dict(client_id=TEST_CLIENT),
                        dict(redirect_uri="https://wrong.example"),dict(scopes=["openid"]),
                        dict(client_secret="short"),dict(raw_bi="synthetic")):
                with self.assertRaises(ValueError):store(BASE|bad,dest,False)
            self.assertFalse(dest.exists())
            store(BASE,dest,False)
            self.assertEqual(stat.S_IMODE(dest.stat().st_mode),0o700)
            self.assertEqual(stat.S_IMODE((dest/"muth_oidc_client_secret").stat().st_mode),0o600)
            self.assertEqual((dest/"muth_oidc_client_secret").read_text().strip(),BASE["client_secret"])
            with self.assertRaises(FileExistsError):store(BASE|dict(client_secret="mcs_"+("y"*43)),dest,False)
            self.assertEqual((dest/"muth_oidc_client_secret").read_text().strip(),BASE["client_secret"])

if __name__=="__main__":unittest.main()
