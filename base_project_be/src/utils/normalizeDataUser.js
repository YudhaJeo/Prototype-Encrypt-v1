// src/utils/normalizeDataUser.js
import * as User from "../models/userModel.js";
import { encryptLayers } from "./cryptoLayer.js";
import { getStegoKey } from "./stego/getStegoKey.js";

/**
 * Normalisasi seluruh data user dengan batch
 * Hanya memproses data yang belum terenkripsi (IS_ENCRYPTED = 0)
 * @param {number} batchSize Jumlah row per batch (default 100)
 */
export async function normalizeUsers(batchSize = 100) {
  try {
    const key = getStegoKey(); // Buffer 32 byte
    console.time("⏱️ Normalisasi Users");

    let offset = 0;
    let usersBatch;

    do {
      // Ambil batch user yang belum terenkripsi
      usersBatch = await User.getBatchUnencrypted(offset, batchSize);
      if (!usersBatch || usersBatch.length === 0) break;

      const updatePromises = usersBatch.map((user) => {
        const updates = {
          USERNAME: encryptLayers(user.USERNAME, key),
          EMAIL: encryptLayers(user.EMAIL, key),
          PASSWORD: encryptLayers(user.PASSWORD, key),
          IS_ENCRYPTED: true, // tandai sudah terenkripsi
        };

        return User.update(user.IDUSER, updates);
      });

      // Tunggu semua update batch selesai
      await Promise.all(updatePromises);

      offset += batchSize;
    } while (usersBatch.length === batchSize);

    console.timeEnd("⏱️ Normalisasi Users");
    console.log("✅ Semua data user sudah terenkripsi (batch)");
  } catch (err) {
    console.error("❌ ERROR normalisasi:", err);
    throw err;
  }
}
