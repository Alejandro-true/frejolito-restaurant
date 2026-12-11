import { sequelize } from "../config/db.js";
import { DataTypes } from "sequelize";

export const DetallePedido = sequelize.define(
    "DetallePedido",
    {
        id: {
            type: DataTypes.INTEGER,
            autoIncrement: true,
            primaryKey: true,
        },
        cantidad: {
            type: DataTypes.INTEGER,
            allowNull: false,
        },
        precio_unitario: {
            type: DataTypes.DECIMAL(10, 2),
            allowNull: false,
        },
        notas: {
            type: DataTypes.STRING(255),
            allowNull: true,
            defaultValue: "",
        },
        estado_cocina: {
            type: DataTypes.STRING(20),
            allowNull: false,
            defaultValue: "PENDIENTE",
        },
        pedido_id: {
            type: DataTypes.INTEGER,
            allowNull: false,
        },
        producto_id: {
            type: DataTypes.INTEGER,
            allowNull: false,
        },
        creado_en: {
            type: DataTypes.DATE,
            allowNull: false,
            defaultValue: DataTypes.NOW,
        }
    },
    {
        tableName: "detalle_pedidos",
        timestamps: false,
        freezeTableName: true,
    }
);
