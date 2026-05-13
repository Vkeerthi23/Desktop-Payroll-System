import keyring
from cryptography.fernet import Fernet

SERVICE_NAME = "PayrollSystem"
KEY_NAME = "EncryptionKey"

def get_or_create_key() -> bytes:
    key = keyring.get_password(SERVICE_NAME, KEY_NAME)
    if not key:
        key = Fernet.generate_key().decode('utf-8')
        keyring.set_password(SERVICE_NAME, KEY_NAME, key)
    return key.encode('utf-8')

fernet = Fernet(get_or_create_key())

def encrypt_data(data: str) -> str:
    return fernet.encrypt(data.encode('utf-8')).decode('utf-8')

def decrypt_data(token: str) -> str:
    return fernet.decrypt(token.encode('utf-8')).decode('utf-8')

def encrypt_float(data: float) -> str:
    return encrypt_data(str(data))

def decrypt_float(token: str) -> float:
    return float(decrypt_data(token))
