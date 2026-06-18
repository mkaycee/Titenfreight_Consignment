
module.exports = (sequelize, DataTypes) => {
    return sequelize.define("Parcel", {
        id: {
            type: DataTypes.UUID,
            defaultValue: DataTypes.UUIDV4,
            primaryKey: true,
            allowNull: false
        },
        title: DataTypes.STRING,
        image: DataTypes.STRING,
        amount: DataTypes.FLOAT,
        description: DataTypes.TEXT,
        quantity: DataTypes.STRING,
        weight: DataTypes.STRING,
        width: DataTypes.STRING,
        height: DataTypes.STRING,
        isFragile: DataTypes.STRING,
        status: DataTypes.STRING,
    })
}