// controllers/userController.js
import * as User from "../models/userModel.js";
import { encryptLayers, decryptLayers } from "../utils/cryptoLayer.js";
import { getStegoKey } from "../utils/stego/getStegoKey.js";

// Safe decrypt, fallback kalau gagal
function safeDecrypt(value, key) {
  try {
    if (!value) return value;
    return decryptLayers(value, key);
  } catch (err) {
    // console.error(
    //   "❌ Decrypt error pada value:",
    //   value?.slice?.(0, 30),
    //   "...",
    //   err.message
    // );
    return "**DECRYPT_FAILED**";
  }
}

//  Safe encrypt, return null kalau input kosong
function safeEncrypt(value, key) {
  if (!value || value.trim() === "") return null;
  return encryptLayers(value, key);
}

export async function getAllUser(req, res) {
  try {
    const key = getStegoKey(); // Buffer 32 byte

    const data = await User.getAll();

    const decrypted = data.map((row) => ({
      ...row,
      USERNAME: safeDecrypt(row.USERNAME, key),
      EMAIL: safeDecrypt(row.EMAIL, key),
      PASSWORD: safeDecrypt(row.PASSWORD, key),
    }));

    return res.json({ data: decrypted });
  } catch (err) {
    console.error("❌ Gagal get user:", err);
    return res.status(500).json({ error: err.message });
  }
}

export async function createUser(req, res) {
  try {
    const { USERNAME, EMAIL, PASSWORD } = req.body;
    const key = getStegoKey(); // Buffer 32 byte

    await User.create({
      USERNAME: safeEncrypt(USERNAME, key),
      EMAIL: safeEncrypt(EMAIL, key),
      PASSWORD: safeEncrypt(PASSWORD, key),
      IS_ENCRYPTED: true,
    });

    return res.json({ message: "User berhasil ditambahkan" });
  } catch (err) {
    console.error("❌ ERROR di createUser:", err);
    return res.status(500).json({ error: err.message });
  }
}

export async function updateUser(req, res) {
  try {
    const id = req.params.id;
    const { USERNAME, EMAIL, PASSWORD } = req.body;
    const key = getStegoKey(); // Buffer 32 byte

    const existing = await User.getById(id);
    if (!existing) {
      return res.status(404).json({ error: "User tidak ditemukan" });
    }

    await User.update(id, {
      USERNAME: safeEncrypt(USERNAME, key),
      EMAIL: safeEncrypt(EMAIL, key),
      PASSWORD: safeEncrypt(PASSWORD, key),
      IS_ENCRYPTED: true,
    });

    return res.json({ message: "User berhasil diperbarui" });
  } catch (err) {
    console.error("❌ ERROR updateUser:", err);
    return res.status(500).json({ error: err.message });
  }
}

export async function deleteUser(req, res) {
  try {
    const id = req.params.id;

    const existing = await User.getById(id);
    if (!existing) {
      return res.status(404).json({ error: "User tidak ditemukan" });
    }

    await User.remove(id);

    return res.json({ message: "User berhasil dihapus" });
  } catch (err) {
    console.error("❌ ERROR deleteUser:", err);
    return res.status(500).json({ error: err.message });
  }
}