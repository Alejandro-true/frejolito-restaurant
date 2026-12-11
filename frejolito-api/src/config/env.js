import 'dotenv/config';

export const env = {
    port: Number(process.env.PORT ?? 3000),
    db: {
        host: process.env.DB_HOST ?? 'localhost',
        port: Number(process.env.DB_PORT ?? 5432),
        user: process.env.DB_USER ?? 'postgres',
        password: process.env.DB_PASSWORD ?? '',
        database: process.env.DB_NAME ?? 'frejolito_bd',
        connectionLimit: Number(process.env.DB_CONNECTION_LIMIT ?? 10),
        logging: process.env.DB_LOGGING === 'true',
        ssl: process.env.DB_SSL === 'true'
    },
    admin: {
        user: process.env.DB_ROOT_USER ?? 'postgres',
        password: process.env.DB_ROOT_PASSWORD ?? '',
        database: process.env.DB_ADMIN_DATABASE ?? 'postgres'
    }
};