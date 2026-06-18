const { CreateParcel, UpdateParcel, GetSingleParcel, GetAllParcels, DeleteParcel } = require("../controllers/parcelController")
const { paramsValidator, parcelValidator } = require("../validators/validator")

const route = require("express").Router()


route.get("/:id", paramsValidator(), GetSingleParcel)
route.get("", GetAllParcels)



route.post("/create", parcelValidator(), CreateParcel)
route.put("/update/:id", paramsValidator(), UpdateParcel)
route.delete("/delete/:id", paramsValidator(), DeleteParcel)

module.exports = route