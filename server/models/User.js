// models/User.js
import { DataTypes } from "sequelize";
import { sequelize } from "../db.js";

export const User = sequelize.define("User", {
  username: { type: DataTypes.STRING, unique: true, allowNull: false },
  password: { type: DataTypes.STRING, allowNull: false }, // 👈 new
});

export const Ingredient = sequelize.define("Ingredient", {
  name: { type: DataTypes.STRING, allowNull: false },
});

User.hasMany(Ingredient);
Ingredient.belongsTo(User);
