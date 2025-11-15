import db from '../core/config/knex.js';

export const getAll = () => {
  return db('tb_relation')
    .leftJoin('tb_users', 'tb_users.IDUSER', 'tb_relation.IDUSER')
    .select(
      'tb_relation.*',
      'tb_users.USERNAME'
    );
};

export const getById = (id) =>
  db('tb_relation').where({ IDRELATION: id }).first();

export const create = (data) =>
  db('tb_relation').insert(data);

export const update = (id, data) =>
  db('tb_relation').where({ IDRELATION: id }).update(data);

export const remove = (id) =>
  db('tb_relation').where({ IDRELATION: id }).del();
