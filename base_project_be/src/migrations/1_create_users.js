export const up = async function (knex) {
  await knex.schema.createTable('tb_users', (table) => {
    table.increments('IDUSER').primary();
    table.text('USERNAME').notNullable();
    table.text('EMAIL').notNullable();     
    table.text('PASSWORD').notNullable();          
    table.timestamp('CREATED_AT').defaultTo(knex.fn.now());
    table.timestamp('UPDATED_AT').defaultTo(knex.fn.now());
    table.boolean('IS_ENCRYPTED').notNullable().defaultTo(false);
  });
};

export const down = async function (knex) {
  await knex.schema.dropTable("tb_users");
};