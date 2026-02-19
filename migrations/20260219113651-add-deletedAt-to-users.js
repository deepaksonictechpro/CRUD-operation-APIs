'use strict';

module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.addColumn('users', 'deletedAt', {
      type: Sequelize.DATE,
      allowNull: true,
      after: 'status' // optional, column placement
    });
  },

  async down(queryInterface, Sequelize) {
    await queryInterface.removeColumn('users', 'deletedAt');
  }
};
