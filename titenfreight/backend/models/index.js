const { Sequelize, DataTypes } = require("sequelize");
const sequelize = require("../config/dbConfig");

sequelize.authenticate()
    .then(() => console.log('✅ Connection has been established successfully.'))
    .catch((error) => console.error('❌ Unable to connect to the database:', error))

const db = {
    sequelize,
    Sequelize,
    Parcels: require("./parcelModel")(sequelize, DataTypes),
    Deliveries: require("./deliveryModel")(sequelize, DataTypes),
}


db.Parcels.hasMany(db.Deliveries, {foreignKey: 'parcelID'})

db.Deliveries.belongsTo(db.Parcels, {foreignKey: 'parcelID'})

db.sequelize.sync({ force: false, alter: true})
// db.sequelize.sync({ force: false, alter: true })
    .then(() => console.log('Table Synced ✅ ✅'))
    .catch((error) => console.log("Unable to sync table ❌❌", error))


module.exports = db