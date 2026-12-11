import { Sequelize, QueryTypes } from 'sequelize';
import { env } from './env.js';

export const sequelize = new Sequelize(env.db.database, env.db.user, env.db.password, {
    host: env.db.host,
    port: env.db.port,
    dialect: 'postgres', // En Sequelize se acepta 'postgres' o 'postgresql'
    dialectOptions: env.db.ssl ? { ssl: { require: true, rejectUnauthorized: false } } : {},
    logging: env.db.logging ? (sql) => console.log(`[SQL] ${sql}`) : false,
    pool: { max: env.db.connectionLimit, min: 0, acquire: 30000, idle: 10000 },
    define: {
        freezeTableName: true, //
        timestamps: false      // sin createdAt / updatedAt
    }
});

export async function probarConexion() {
    await sequelize.authenticate();
    const [info] = await sequelize.query(
        'SELECT current_database() AS bd, current_user AS usuario, version() AS version',
        { type: QueryTypes.SELECT }
    );
    return info;
}

export const cerrarConexion = () => sequelize.close();
