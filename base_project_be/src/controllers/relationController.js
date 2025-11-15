import * as Relation from '../models/relationModel.js';

export async function getAllRelation(req, res) {
  try {
    const data = await Relation.getAll();
    res.json({ data });
  } catch (err) {
    console.error('Gagal get relation:', err);
    res.status(500).json({ error: err.message });
  }
}

export async function createRelation(req, res) {
  try {
    const { IDUSER, RELATION_NAME, DESCRIPTION } = req.body;

    if (!IDUSER) {
      return res.status(400).json({ error: 'User wajib dipilih' });
    }
    if (!RELATION_NAME) {
      return res.status(400).json({ error: 'Nama relation wajib diisi' });
    }
    if (!DESCRIPTION) {
      return res.status(400).json({ error: 'Deskripsi relation wajib diisi' });
    }

    await Relation.create({ IDUSER, RELATION_NAME, DESCRIPTION });

    res.json({ message: 'Relation berhasil ditambahkan' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
}

export async function updateRelation(req, res) {
  try {
    const id = req.params.id;
    const { IDUSER, RELATION_NAME, DESCRIPTION } = req.body;

    if (!IDUSER) {
      return res.status(400).json({ error: 'User wajib dipilih' });
    }
    if (!RELATION_NAME) {
      return res.status(400).json({ error: 'Nama relation wajib diisi' });
    }
    if (!DESCRIPTION) {
      return res.status(400).json({ error: 'Deskripsi relation wajib diisi' });
    }

    const existing = await Relation.getById(id);
    if (!existing) {
      return res.status(404).json({ error: 'Data relation tidak ditemukan' });
    }

    await Relation.update(id, {
      IDUSER,
      RELATION_NAME,
      DESCRIPTION,
    });

    res.json({ message: 'Relation berhasil diperbarui' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
}


export async function deleteRelation(req, res) {
  try {
    const id = req.params.id;

    const existing = await Relation.getById(id);
    if (!existing) {
      return res.status(404).json({ error: 'Data relation tidak ditemukan' });
    }

    await Relation.remove(id);
    res.json({ message: 'Relation berhasil dihapus' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
}
