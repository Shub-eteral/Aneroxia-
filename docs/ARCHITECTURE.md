# Serenity System Architecture & Security Specification

## 1. Security & Encryption Standard

### Zero-Knowledge Data Protection
- **Cipher**: AES-256-GCM (Galois/Counter Mode) with 96-bit unique cryptographic nonces generated via `os.urandom(12)`.
- **Sensitive Fields**: Journal content, journal titles, mood notes, AI memory fragments, and voice transcript URLs are encrypted prior to persistence.
- **Identity Hashing**: User email addresses are hashed with SHA-256 using salt before lookup, preventing email exposure in plaintext database queries.

---

## 2. Real-Time WebSocket Infrastructure

```text
Next.js Client WebSocket
       │
       ▼
ws://localhost:8000/ws/{token}
       │
       ├─► JWT Token Verification
       ├─► ConnectionManager registry
       └─► Streaming response (typing state -> text chunks -> done event)
```

---

## 3. Crisis Detection & Safety Protocol Workflow

1. User sends input or journal entry.
2. `SafetyService.evaluate_text_risk()` scans text against crisis triggers.
3. If high/critical risk is detected:
   - System logs hashed safety event in `safety_events` table for compliance.
   - Instantly returns global 24/7 helpline emergency resources (*988 Lifeline*, *Crisis Text Line*, *Befrienders Worldwide*, *IASP*).
   - Enforces grounding mode for immediate user safety.
