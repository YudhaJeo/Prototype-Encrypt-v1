// D:\Tugas Akhir\Prototype_v1\base_project_be\src\utils\cryptoLayer.js
import crypto from "crypto";

//  Normalisasi key → SHA-256 → 32 byte
export function normalizeKey(key) {
  const hash = crypto.createHash("sha256").update(String(key)).digest();
  return { key32: hash }; // Buffer 32 byte
}

// Caesar shift dari key → 0..25
export function caesarShiftFromKey(key) {
  const hash = crypto.createHash("sha256").update(String(key)).digest();
  return hash[0] % 26;
}

// 1) Caesar Cipher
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

// 2) AES-256-GCM
export function aes256gcmEncrypt(plaintext, key32) {
  if (!plaintext) plaintext = "";
  const iv = crypto.randomBytes(12);
  const cipher = crypto.createCipheriv("aes-256-gcm", key32, iv);

  const enc = Buffer.concat([cipher.update(String(plaintext), "utf8"), cipher.final()]);
  const authTag = cipher.getAuthTag();

  // Layout: [IV (12)] + [AuthTag (16)] + [Ciphertext]
  return Buffer.concat([iv, authTag, enc]).toString("base64"); // langsung Base64
}

export function aes256gcmDecrypt(b64, key32) {
  if (!b64) return "";
  const raw = Buffer.from(b64, "base64");

  const iv = raw.slice(0, 12);
  const authTag = raw.slice(12, 28);
  const ciphertext = raw.slice(28);

  const decipher = crypto.createDecipheriv("aes-256-gcm", key32, iv);
  decipher.setAuthTag(authTag);

  const decrypted = Buffer.concat([decipher.update(ciphertext), decipher.final()]);
  return decrypted.toString("utf8");
}

// 3) Multi-layer: Caesar → AES-256-GCM → Base64 wrapper
export function encryptLayers(plainText, stegoKey) {
  const { key32 } = normalizeKey(stegoKey);
  const shift = caesarShiftFromKey(stegoKey);

  // 1) Caesar
  const s1 = caesarEncrypt(plainText, shift);

  // 2) AES-256-GCM → sudah Base64
  const s2 = aes256gcmEncrypt(s1, key32);

  // 3) Base64 wrapper tambahan (opsional, bisa dihapus kalau tidak perlu)
  return Buffer.from(s2, "utf8").toString("base64");
}

export function decryptLayers(cipherTextBase64, stegoKey) {
  if (!cipherTextBase64) return "";

  const { key32 } = normalizeKey(stegoKey);
  const shift = caesarShiftFromKey(stegoKey);

  // 1) unwrap Base64 wrapper
  const s2 = Buffer.from(cipherTextBase64, "base64").toString("utf8");

  // 2) AES-256-GCM
  const s1 = aes256gcmDecrypt(s2, key32);

  // 3) Caesar decrypt
  return caesarDecrypt(s1, shift);
}