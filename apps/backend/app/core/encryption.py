import base64
import hashlib
import os
from cryptography.hazmat.primitives.ciphers.aead import AESGCM
from app.config import settings

class EncryptionService:
    def __init__(self):
        # Fallback to key derivation if key is not base64 encoded 32 bytes
        try:
            self.key = base64.b64decode(settings.ENCRYPTION_KEY)
            if len(self.key) != 32:
                raise ValueError()
        except Exception:
            # Simple derivation for fallback/dev purposes
            self.key = hashlib.sha256(settings.ENCRYPTION_KEY.encode()).digest()
            
        self.aesgcm = AESGCM(self.key)

    def encrypt(self, plaintext: str) -> str:
        if not plaintext:
            return ""
        nonce = os.urandom(12)  # 96-bit nonce for AES-GCM
        ciphertext = self.aesgcm.encrypt(nonce, plaintext.encode(), None)
        return base64.b64encode(nonce + ciphertext).decode('utf-8')

    def decrypt(self, ciphertext_b64: str) -> str:
        if not ciphertext_b64:
            return ""
        data = base64.b64decode(ciphertext_b64.encode('utf-8'))
        nonce = data[:12]
        ciphertext = data[12:]
        decrypted = self.aesgcm.decrypt(nonce, ciphertext, None)
        return decrypted.decode('utf-8')

    def hash_sensitive(self, val: str) -> str:
        if not val:
            return ""
        return hashlib.sha256((val + settings.ENCRYPTION_SALT).encode()).hexdigest()

encryption_service = EncryptionService()