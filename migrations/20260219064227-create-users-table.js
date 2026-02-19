"use strict";

module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable("users", {
      id: {
        allowNull: false,
        autoIncrement: true,
        primaryKey: true,
        type: Sequelize.INTEGER
      },
      fullName: { type: Sequelize.STRING(100), allowNull: false },
      dateOfBirth: { type: Sequelize.DATEONLY, allowNull: false },
      gender: { type: Sequelize.ENUM("male","female","other"), allowNull: false },
      fatherName: { type: Sequelize.STRING(100), allowNull: false },
      motherName: { type: Sequelize.STRING(100), allowNull: false },
      phone: { type: Sequelize.STRING(15), allowNull: false, unique: true },
      email: { type: Sequelize.STRING(100), allowNull: false, unique: true },
      password: { type: Sequelize.STRING(255), allowNull: false },
      profileImage: { type: Sequelize.STRING(255), allowNull: true },
      status: { type: Sequelize.ENUM("pending","active","blocked"), defaultValue: "active" },
      createdAt: { allowNull: false, type: Sequelize.DATE, defaultValue: Sequelize.fn('NOW') },
      updatedAt: { allowNull: false, type: Sequelize.DATE, defaultValue: Sequelize.fn('NOW') }
    });
  },

  async down(queryInterface, Sequelize) {
    await queryInterface.dropTable("users");
  }
};
