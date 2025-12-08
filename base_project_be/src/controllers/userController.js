// controllers/userController.js
import * as User from "../models/userModel.js";
import { encryptLayers, decryptLayers } from "../utils/cryptoLayer.js";
import { getStegoKey } from "../utils/getStegoKey.js";


function safeDecrypt(value, key) {
  try {
    if (!value) return value;
    return decryptLayers(value, key);
  } catch (err) {
    console.error("❌ Decrypt error pada value:", value.slice(0, 30), "...", err.message);
    return "**DECRYPT_FAILED**";
  }
}

function safeEncrypt(value, key) {
  if (!value || value.trim() === "") return null;
  return encryptLayers(value, key);
}

export async function getAllUser(req, res) {
  try {
    const key = await getStegoKey();

    const data = await User.getAll();

    const decrypted = data.map(row => ({
      ...row,
      USERNAME: safeDecrypt(row.USERNAME, key),
      EMAIL: safeDecrypt(row.EMAIL, key),
      PASSWORD: safeDecrypt(row.PASSWORD, key),
    }));
    
    // console.log({ data: decrypted });
    return res.json({ data: decrypted });
  } catch (err) {
    console.error("❌ Gagal get user:", err);
    return res.status(500).json({ error: err.message });
  }
}

export async function createUser(req, res) {
  try {
    const { USERNAME, EMAIL, PASSWORD } = req.body;
    const key = await getStegoKey();

    const encryptedUsername = safeEncrypt(USERNAME, key);
    const encryptedEmail = safeEncrypt(EMAIL, key);
    const encryptedPassword = safeEncrypt(PASSWORD, key);

    await User.create({
      USERNAME: encryptedUsername,
      EMAIL: encryptedEmail,
      PASSWORD: encryptedPassword,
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

    const key = await getStegoKey();

    const existing = await User.getById(id);
    if (!existing) {
      return res.status(404).json({ error: "User tidak ditemukan" });
    }

    await User.update(id, {
      USERNAME: safeEncrypt(USERNAME, key),
      EMAIL: safeEncrypt(EMAIL, key),
      PASSWORD: safeEncrypt(PASSWORD, key),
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