module.exports = (sequelize, DataTypes) => {
  const User = sequelize.define("User", {
    fullName: { type: DataTypes.STRING(100), allowNull: false },
    dateOfBirth: { type: DataTypes.DATEONLY, allowNull: false },
    gender: { type: DataTypes.ENUM("male","female","other"), allowNull: false },
    fatherName: { type: DataTypes.STRING(100), allowNull: false },
    motherName: { type: DataTypes.STRING(100), allowNull: false },
    phone: { type: DataTypes.STRING(15), allowNull: false, unique: true },
    email: { type: DataTypes.STRING(100), allowNull: false, unique: true },
    password: { type: DataTypes.STRING(255), allowNull: false },
    city: { type: DataTypes.STRING(50), allowNull: true },
    state: { type: DataTypes.STRING(50), allowNull: true },
    pincode: { type: DataTypes.STRING(10), allowNull: true },
    profileImage: { type: DataTypes.STRING(255), allowNull: true },
    username: { type: DataTypes.STRING(50), allowNull: true, unique: true },
    bio: { type: DataTypes.STRING(255), allowNull: true },
    role: {
      type: DataTypes.ENUM("user","admin","moderator"),
      defaultValue: "user"
    },
    otp: { type: DataTypes.STRING(6), allowNull: true },
    otpExpires: { type: DataTypes.DATE, allowNull: true },
    status: {
      type: DataTypes.ENUM("pending","active","blocked"),
      defaultValue: "pending"
    },
    lastLogin: { type: DataTypes.DATE, allowNull: true },

    // ✅ Soft delete field
    deletedAt: { type: DataTypes.DATE, allowNull: true }

  }, {
    timestamps: true,
    tableName: "users"
  });

  return User;
};
