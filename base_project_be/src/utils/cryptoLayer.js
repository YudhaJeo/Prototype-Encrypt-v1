// src/utils/cryptoLayer.js
import crypto from "crypto";

// ============================
// Utilities
// ============================
/**
 * normalizeKey(key)
 * - returns { key32: Buffer(32), key16: Buffer(16) }
 */
export function normalizeKey(key) {
  const hash = crypto.createHash("sha256").update(String(key)).digest();
  return { 
    key32: hash, 
    key16: hash.slice(0, 16) 
  };
}

/** derive Caesar shift deterministically from key */
export function caesarShiftFromKey(key) {
  const hash = crypto.createHash("sha256").update(String(key)).digest();
  return hash[0] % 26;
}

// ============================
// 1) Caesar cipher
// ============================
export function caesarEncrypt(text, shift) {
  if (typeof text !== "string") text = String(text ?? "");
  if (typeof shift !== "number") shift = 5;
  return text.replace(/[a-zA-Z]/g, (c) => {
    const base = c === c.toUpperCase() ? 65 : 97;
    return String.fromCharCode(((c.charCodeAt(0) - base + shift) % 26) + base);
  });
}

export function caesarDecrypt(text, shift) {
  if (typeof text !== "string") text = String(text ?? "");
  if (typeof shift !== "number") shift = 5;
  return text.replace(/[a-zA-Z]/g, (c) => {
    const base = c === c.toUpperCase() ? 65 : 97;
    return String.fromCharCode(((c.charCodeAt(0) - base - shift + 26) % 26) + base);
  });
}

// ============================
// 2) AES-128-CBC
//    store: base64(iv(16) || ciphertext)
// ============================
export function aes128cbcEncrypt(plaintext, key16) {
  if (!plaintext) plaintext = "";
  const iv = crypto.randomBytes(16);
  const cipher = crypto.createCipheriv("aes-128-cbc", key16, iv);
  const enc1 = cipher.update(String(plaintext), "utf8");
  const enc2 = cipher.final();
  const raw = Buffer.concat([iv, enc1, enc2]);
  return raw.toString("base64");
}

export function aes128cbcDecrypt(b64, key16) {
  if (!b64) return "";
  const raw = Buffer.from(b64, "base64");
  const iv = raw.slice(0, 16);
  const ciphertext = raw.slice(16);
  const dec = crypto.createDecipheriv("aes-128-cbc", key16, iv);
  const p1 = dec.update(ciphertext);
  const p2 = dec.final();
  return Buffer.concat([p1, p2]).toString("utf8");
}

// ============================
// 3) AES-256-GCM
//    We store: base64(iv(12) || authTag(16) || ciphertext)
// ============================
export function aes256gcmEncrypt(plaintext, key32) {
  if (!plaintext) plaintext = "";
  const iv = crypto.randomBytes(12); // GCM standard 12 bytes
  const cipher = crypto.createCipheriv("aes-256-gcm", key32, iv);
  
  const enc1 = cipher.update(String(plaintext), "utf8");
  const enc2 = cipher.final();
  const authTag = cipher.getAuthTag(); // 16 bytes
  
  // Store: iv + authTag + ciphertext
  const raw = Buffer.concat([iv, authTag, enc1, enc2]);
  return raw.toString("base64");
}

export function aes256gcmDecrypt(b64, key32) {
  if (!b64) return "";
  const raw = Buffer.from(b64, "base64");
  const iv = raw.slice(0, 12);
  const authTag = raw.slice(12, 28);
  const ciphertext = raw.slice(28);
  
  const decipher = crypto.createDecipheriv("aes-256-gcm", key32, iv);
  decipher.setAuthTag(authTag);
  
  const p1 = decipher.update(ciphertext);
  const p2 = decipher.final();
  return Buffer.concat([p1, p2]).toString("utf8");
}

// ============================
// 4) ChaCha20-Poly1305 (AEAD)
//    We store: base64(iv(12) || authTag(16) || ciphertext)
// ============================
export function chacha20poly1305Encrypt(plaintext, key32) {
  if (!plaintext) plaintext = "";
  const iv = crypto.randomBytes(12); // ChaCha20-Poly1305 uses 12 bytes nonce
  const cipher = crypto.createCipheriv("chacha20-poly1305", key32, iv, {
    authTagLength: 16
  });
  
  const enc1 = cipher.update(String(plaintext), "utf8");
  const enc2 = cipher.final();
  const authTag = cipher.getAuthTag(); // 16 bytes
  
  // Store: iv + authTag + ciphertext
  const raw = Buffer.concat([iv, authTag, enc1, enc2]);
  return raw.toString("base64");
}

export function chacha20poly1305Decrypt(b64, key32) {
  if (!b64) return "";
  const raw = Buffer.from(b64, "base64");
  const iv = raw.slice(0, 12);
  const authTag = raw.slice(12, 28);
  const ciphertext = raw.slice(28);
  
  const decipher = crypto.createDecipheriv("chacha20-poly1305", key32, iv, {
    authTagLength: 16
  });
  decipher.setAuthTag(authTag);
  
  const p1 = decipher.update(ciphertext);
  const p2 = decipher.final();
  return Buffer.concat([p1, p2]).toString("utf8");
}

// ============================
// 5) Multi-layer wrappers
//    Order: Caesar -> AES-128-CBC -> AES-256-GCM -> ChaCha20-Poly1305 -> Base64
// ============================
export function encryptLayers(plainText, stegoKey) {
  const { key32, key16 } = normalizeKey(stegoKey);
  const shift = caesarShiftFromKey(stegoKey);

  // 1) Caesar
  const s1 = caesarEncrypt(plainText, shift);

  // 2) AES-128-CBC
  const s2 = aes128cbcEncrypt(s1, key16);

  // 3) AES-256-GCM
  const s3 = aes256gcmEncrypt(s2, key32);

  // 4) ChaCha20-Poly1305 (final layer)
  const s4 = chacha20poly1305Encrypt(s3, key32);

  // 5) wrap in base64 to store in DB safely
  return Buffer.from(s4, "utf8").toString("base64");
}

export function decryptLayers(cipherTextBase64, stegoKey) {
  if (!cipherTextBase64) return "";
  const { key32, key16 } = normalizeKey(stegoKey);
  const shift = caesarShiftFromKey(stegoKey);

  // unwrap base64 wrapper
  const s4 = Buffer.from(String(cipherTextBase64), "base64").toString("utf8");

  // ChaCha20-Poly1305 -> yields s3
  const s3 = chacha20poly1305Decrypt(s4, key32);

  // AES-256-GCM -> yields s2
  const s2 = aes256gcmDecrypt(s3, key32);

  // AES-128-CBC -> yields s1
  const s1 = aes128cbcDecrypt(s2, key16);

  // Caesar decrypt -> original plaintext
  return caesarDecrypt(s1, shift);
}