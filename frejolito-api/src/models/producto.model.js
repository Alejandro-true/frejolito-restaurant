import { sequelize } from "../config/db.js";
import { DataTypes } from "sequelize";

export const Producto = sequelize.define(
    "Producto",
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
        descripcion: {
            type: DataTypes.TEXT,
            allowNull: true,
        },
        precio: {
            type: DataTypes.DECIMAL(10, 2),
            allowNull: false,
        },
        disponible: {
            type: DataTypes.BOOLEAN,
            allowNull: false,
            defaultValue: true,
        },
        categoria_id: {
            type: DataTypes.INTEGER,
            allowNull: false
        }
    },
    {
        tableName: "productos",
        timestamps: false,
        freezeTableName: true,
    }
);
