import { createPool } from 'mysql2/promise';

const pool = createPool({
    host: process.env.DB_HOST || 'db', // 'db' é o nome do serviço no docker-compose
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_DATABASE,
    port: process.env.DB_PORT || 3306,
    waitForConnections: true,
    connectionLimit: 10,
    queueLimit: 0
});

export default pool;