import { sequelize } from "../config/db.js";
import { DataTypes } from "sequelize";

export const Usuario = sequelize.define(
    "Usuario",
    {
        id: {
            type: DataTypes.INTEGER,
            autoIncrement: true,
            primaryKey: true,
        },
        nombre: {
            type: DataTypes.STRING(100),
            allowNull: false,
        },
        pin_acceso: {
            type: DataTypes.STRING(6),
            allowNull: false,
            unique: true,
        },
        rol: {
            type: DataTypes.STRING(20),
            allowNull: false,
        },
        activo: {
            type: DataTypes.BOOLEAN,
            allowNull: false,
            defaultValue: true,
        },
        creado_en: {
            type: DataTypes.DATE,
            allowNull: false,
            defaultValue: DataTypes.NOW,
        },
    },
    {
        tableName: "usuarios",
        timestamps: false,
        freezeTableName: true,
    }
);
