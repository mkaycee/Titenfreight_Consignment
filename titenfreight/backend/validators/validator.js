const { param, validationResult, body } = require("express-validator")
const { formatValidatorError, DeliveryTypes } = require("../server-util")



exports.paramsValidator = () => {
    return [
        param("id")
            .notEmpty().withMessage("ID is required"),
        (req, res, next) => {
            const errors = validationResult(req)
            if (!errors.isEmpty()) return formatValidatorError(res, errors.array())
            next()
        }
    ]
}


exports.parcelValidator = () => {
    return [
        body("title")
            .notEmpty().isString().withMessage("Title field is required"),
        body("amount")
            .notEmpty().withMessage("Amount field is required"),
        body("description")
            .notEmpty().withMessage("Description field is required"),
        body("quantity")
            .notEmpty().withMessage("Quantity is required"),
        body("weight")
            .notEmpty().withMessage("Weight field is required"),
        body("width")
            .notEmpty().withMessage("Width field is required"),
        body("height")
            .notEmpty().withMessage("Height is required"),
        body("isFragile")
            .notEmpty().withMessage("Confirm is parcel is fragile or not"),
        (req, res, next) => {
            const errors = validationResult(req)
            if (!errors.isEmpty()) return formatValidatorError(res, errors.array())
            next()
        }
    ]
}

exports.deliveryValidator = () => {
    return [
        body("progress")
            .notEmpty().withMessage("Delivery progress is required"),
        body("parcelID")
            .notEmpty().withMessage("Parcel ID is required"),
        body("type")
            .notEmpty().withMessage("Delivery type is required")
            .custom(value => DeliveryTypes.includes(value)).withMessage(`Delivery type must either be ${DeliveryTypes.join(", ")}`),
        body("paymentMode")
            .notEmpty().withMessage("Payment mode is required"),
        body("clearanceCost")
            .notEmpty().withMessage("Clearance cost is required"),
        body("shippingCost")
            .notEmpty().withMessage("Shipping cost is required"),
        body("deliveryCost")
            .notEmpty().withMessage("Delivery cost is required"),
        body("stampDate")
            .notEmpty().withMessage("Stamp date is required"),
        body("stampTime")
            .notEmpty().withMessage("Stamp time is required"),
        body("carrier")
            .notEmpty().withMessage("Carrier company name is required"),
        // body("timeline")
        //     .notEmpty().withMessage("Timeline is required")
        //     .isArray({ min: 1 }).withMessage('Upload at least one time line')
        //     .custom((value) => {
        //         if (!Array.isArray(value)) return false; // ensure it's really an array
        //         for (const item of value) {
        //             if (!item.location || item.location.trim() === '') {
        //                 throw new Error('location is required for each timeline entry');
        //             }
        //             if (!item.title || item.title.trim() === '') {
        //                 throw new Error('Title is required for each timeline entry');
        //             }
        //             if (!item.date || item.date.trim() === '') {
        //                 throw new Error('Date is required for each timeline entry');
        //             }
        //             if (!item.time || item.time.trim() === '') {
        //                 throw new Error('Time is required for each timeline entry');
        //             }
        //         }
        //         return true;
        //     }),
        // body("sender")
        //     .notEmpty().withMessage("Sending information is required")
        //     .custom(value => {
        //         if (!value.name || value.name.trim() == '') throw new Error("Sender's name is required")
        //         if (!value.email || value.email.trim() == '') throw new Error("Sender's email is required")
        //         if (!value.address || value.address.trim() == '') throw new Error("Sender's address is required")
        //         return true;
        //     }),
        // body("customer")
        //     .notEmpty().withMessage("Customer information is required")
        //     .custom(value => {
        //         if (!value.name || value.name.trim() == '') throw new Error("Customer's name is required")
        //         if (!value.email || value.email.trim() == '') throw new Error("Customer's email is required")
        //         if (!value.phone || value.phone.trim() == '') throw new Error("Customer's phone is required")
        //         if (!value.address || value.address.trim() == '') throw new Error("Customer's address is required")
        //         return true;
        //     }),
        (req, res, next) => {
            const errors = validationResult(req)
            if (!errors.isEmpty()) return formatValidatorError(res, errors.array())
            next()
        }
    ]
}
