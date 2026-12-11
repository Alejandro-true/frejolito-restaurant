import { sequelize } from "../config/db.js";
import { DataTypes } from "sequelize";

export const Pedido = sequelize.define(
    "Pedido",
    {
        id: {
            type: DataTypes.INTEGER,
            autoIncrement: true,
            primaryKey: true,
        },
        estado: {
            type: DataTypes.STRING(20),
            allowNull: false,
            defaultValue: "ABIERTO",
        },
        total: {
            type: DataTypes.DECIMAL(10, 2),
            allowNull: false,
            defaultValue: 0,
        },
        mesa_id: {
            type: DataTypes.INTEGER,
            allowNull: false,
        },
        mesero_id: {
            type: DataTypes.INTEGER,
            allowNull: false,
        },
        creado_en: {
            type: DataTypes.DATE,
            allowNull: false,
            defaultValue: DataTypes.NOW,
        },
        cerrado_en: {
            type: DataTypes.DATE,
            allowNull: true
        }
    },
    {
        tableName: "pedidos",
        timestamps: false,
        freezeTableName: true,
    }
);
