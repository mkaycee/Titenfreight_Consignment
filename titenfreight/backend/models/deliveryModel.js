

module.exports = (sequelize, DataTypes) => {
    return sequelize.define("Delivery", {
        id: {
            type: DataTypes.UUID,
            defaultValue: DataTypes.UUIDV4,
            primaryKey: true,
            allowNull: false
        },
        parcelID: {
            type: DataTypes.UUID,
            references: {
                model: "Parcels",
                key: 'id'
            },
            onUpdate: "CASCADE",
            onDelete: "CASCADE",
        },
        status: DataTypes.STRING,
        progress: DataTypes.STRING,
        type: DataTypes.STRING, // shipping, air, road, train 
        paymentMode: DataTypes.STRING,
        clearanceCost: DataTypes.FLOAT,
        shippingCost: DataTypes.FLOAT,
        deliveryCost: DataTypes.FLOAT,
        tracker: DataTypes.STRING,
        carrier: DataTypes.STRING,
        stampDate: DataTypes.STRING,
        stampTime: DataTypes.STRING,
        stampImage: DataTypes.STRING,
        signatureImage: DataTypes.STRING,
        timeline: DataTypes.JSON, // origin, destination, departure date/time, arrival date/time, comment
        sender: DataTypes.JSON, // name, email address
        customer: DataTypes.JSON, // name, email, phone, address
    })
}