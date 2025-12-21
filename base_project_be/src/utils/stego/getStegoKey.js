// D:\Tugas Akhir\Prototype_v1\base_project_be\src\utils\stego\getStegoKey.js
import fs from "fs";
import crypto from "crypto";
import { PNG } from "pngjs";

/**
 * Ekstrak key plaintext dari LSB PNG
 * @param {string} imagePath
 * @param {number} keyLength panjang key (karakter)
 * @returns {string}
 */
function extractKeyFromPng(imagePath, keyLength) {
  const data = fs.readFileSync(imagePath);
  const png = PNG.sync.read(data);

  const pixels = png.data;
  const totalBits = keyLength * 8; // total bit yang dibutuhkan untuk key

  let key = "";
  let charCode = 0;
  let bitCount = 0;

  // loop hanya sampai totalBits → tidak perlu cek seluruh pixel
  // setiap i merepresentasikan satu channel (R/G/B/A) dari pixel
  for (let i = 0; bitCount < totalBits; i++) {
    const bit = pixels[i] & 1; // ambil LSB channel
    charCode = (charCode << 1) | bit;

    // setiap 8 bit → jadi 1 karakter
    if ((bitCount + 1) % 8 === 0) {
      key += String.fromCharCode(charCode);
      charCode = 0;
    }
    bitCount++;
  }

  // console.log(`🔹 Ekstraksi selesai! Hanya ${totalBits} channel dicek dari total ${pixels.length} channel`);

  return key;
}

/**
 * Ambil key dari gambar stego lalu derivasi SHA-256
 * @returns {Buffer} 32 byte key AES-256
 */
export function getStegoKey() {
  const stegoPath = process.env.STEGO_PATH;
  const keyLength = parseInt(process.env.STEGO_KEY_LENGTH, 10);

  if (!stegoPath) {
    throw new Error("❌ STEGO_PATH not set");
  }

  if (!keyLength || isNaN(keyLength)) {
    throw new Error("❌ STEGO_KEY_LENGTH not set or invalid");
  }

  const rawKey = extractKeyFromPng(stegoPath, keyLength);

  // Derivasi key → 32 byte (256 bit)
  const aesKey = crypto
    .createHash("sha256")
    .update(rawKey)
    .digest(); // Buffer 32 byte

  return aesKey;
}
