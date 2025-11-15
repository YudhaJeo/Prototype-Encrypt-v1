export const up = async function (knex) {
    await knex.schema.createTable("tb_relation", (table) => {
      table.increments("IDRELATION").primary();
  
      table
        .integer("IDUSER")
        .unsigned()
        .notNullable()
        .references("IDUSER")
        .inTable("tb_users")
        .onDelete("CASCADE")
        .onUpdate("CASCADE");
  
      table.string("RELATION_NAME", 150).notNullable();
      table.text("DESCRIPTION");
      table.timestamp("CREATED_AT").defaultTo(knex.fn.now());
      table.timestamp("UPDATED_AT").defaultTo(knex.fn.now());
    });
  };
  
  export const down = async function (knex) {
    await knex.schema.dropTable("tb_relation");
  };
  