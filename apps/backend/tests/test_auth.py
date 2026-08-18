import sys
import os
sys.path.insert(0, os.path.abspath(os.path.join(os.path.dirname(__file__), "..")))

from app.core.security import hash_password, verify_password, create_access_token, decode_token

def test_password_hashing():
    raw = "SerenitySecurePass123!"
    hashed = hash_password(raw)
    assert hashed != raw
    assert verify_password(raw, hashed) is True
    assert verify_password("WrongPassword", hashed) is False

def test_jwt_token_flow():
    user_id = "123e4567-e89b-12d3-a456-426614174000"
    token = create_access_token({"sub": user_id})
    assert isinstance(token, str)
    
    decoded = decode_token(token)
    assert decoded["sub"] == user_id

if __name__ == "__main__":
    test_password_hashing()
    test_jwt_token_flow()
    print("All auth tests passed!")


