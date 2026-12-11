import { sequelize } from "../config/db.js";
import { DataTypes } from "sequelize";

export const Mesa = sequelize.define(
    "Mesa",
    {
        id: {
            type: DataTypes.INTEGER,
            autoIncrement: true,
            primaryKey: true,
        },
        numero: {
            type: DataTypes.STRING(10),
            allowNull: false,
        },
        capacidad: {
            type: DataTypes.INTEGER,
            allowNull: false,
            defaultValue: 4,
        },
        estado: {
            type: DataTypes.STRING(20),
            allowNull: false,
            defaultValue: "LIBRE",
        },
        mesero_asignado_id: {
            type: DataTypes.INTEGER,
            allowNull: true,
        },
    },
    {
        tableName: "mesas",
        timestamps: false,
        freezeTableName: true,
    }
);
