// D:\Tugas Akhir\Prototype_v1\base_project_be\src\models\userModel.js
import db from '../core/config/knex.js';

// Ambil batch user yang belum terenkripsi
export async function getBatchUnencrypted(offset = 0, limit = 100) {
  return db('tb_users')
    .where({ IS_ENCRYPTED: false })
    .orderBy('IDUSER', 'asc')
    .limit(limit)
    .offset(offset);
}

export const getAll = () => db('tb_users').select();

export const getById = (id) =>
  db('tb_users').where({ IDUSER: id }).first();

export const create = (data) =>
  db('tb_users').insert(data);

export const update = (id, data) =>
  db('tb_users').where({ IDUSER: id }).update(data);

export const remove = (id) =>
  db('tb_users').where({ IDUSER: id }).del();