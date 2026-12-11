import { sequelize } from "../config/db.js";
import { DataTypes } from "sequelize";

export const Categoria = sequelize.define(
    "Categoria",
    {
        id: {
            type: DataTypes.INTEGER,
            autoIncrement: true,
            primaryKey: true,
        },
        nombre: {
            type: DataTypes.STRING(50),
            allowNull: false,
        },
        area_preparacion: {
            type: DataTypes.STRING(20),
            allowNull: false,
            defaultValue: "COCINA"
        },
    },
    {
        tableName: "categorias",
        timestamps: false,
        freezeTableName: true,
    }
);
