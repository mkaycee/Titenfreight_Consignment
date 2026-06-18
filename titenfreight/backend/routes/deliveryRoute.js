const { AddDelivery, UpdateDeliveryInfo, GetSingleDeliveryInfo, GetAllDeliveries, DeleteDeliveryInfo, TrackDelivery, SendDeliveryEmail } = require("../controllers/deliveryController")
const { paramsValidator, deliveryValidator } = require("../validators/validator")

const route = require("express").Router()

route.post("/create", deliveryValidator(), AddDelivery)
route.put("/update/:id", paramsValidator(), UpdateDeliveryInfo)
route.get("/:id", paramsValidator(), GetSingleDeliveryInfo)
route.get("/track/:id", paramsValidator(), TrackDelivery)
route.post("/mail/:id", paramsValidator(), SendDeliveryEmail)
route.get("", GetAllDeliveries)
route.delete("/delete/:id", paramsValidator(), DeleteDeliveryInfo)

module.exports = route