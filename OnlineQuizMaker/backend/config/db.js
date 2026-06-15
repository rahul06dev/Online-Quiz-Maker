const { Pool } = require("pg");

const pool = new Pool({
    user: "sanjeevani",
    host: "localhost",
    database: "onlinequiz",
    port: 5432
});

module.exports = pool;