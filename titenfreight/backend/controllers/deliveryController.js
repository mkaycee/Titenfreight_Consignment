const { UploadImage, DeleteImage } = require("../config/fileUpload")
const SendMail = require("../emails/emailConfig")
const { ServerError, JsonResponse, generateCryptoId, Folders, PageOffset, ServerPagination } = require("../server-util")

const Delivery = require("../models").Deliveries
const Parcel = require("../models").Parcels

exports.AddDelivery = async (req, res) => {
    try {
        const parcel = await Parcel.findOne({ where: { id: req.body?.parcelID } })
        if (!parcel) return JsonResponse(res, 404, { message: 'Invalid connection to parcel, Parcel not found' })

        let stampImage, signatureImage;
        if (req?.files?.stampImage) {
            const upload = await UploadImage(req.files?.stampImage, Folders.delivery)
            if (upload.status !== 200) return JsonResponse(res, upload.status, { message: upload.message })

            stampImage = upload.media
        }
        if (req?.files?.signatureImage) {
            const upload = await UploadImage(req.files?.signatureImage, Folders.delivery)
            if (upload.status !== 200) return JsonResponse(res, upload.status, { message: upload.message })

            signatureImage = upload.media
        }
        const item = await Delivery.create({
            ...req.body,
            customer: JSON.parse(req.body.customer),
            sender: JSON.parse(req.body.sender),
            timeline: JSON.parse(req.body.timeline),
            tracker: `TRK-${generateCryptoId(16)}`,
            status: "ACTIVE",
            stampImage,
            signatureImage
        })

        return JsonResponse(res, 201, { message: 'Delivery added successfully', data: item })
    } catch (error) {
        ServerError(res, error)
    }
}

exports.UpdateDeliveryInfo = async (req, res) => {
    try {
        const item = await Delivery.findOne({ where: { id: req.params.id } })
        if (!item) return JsonResponse(res, 404, { message: 'No delivery information found' })


        let stampImage = item.stampImage, signatureImage = item.signatureImage;
        if (req?.files?.stampImage) {
            if (item.stampImage) {
                await DeleteImage(item.stampImage)
            }
            const upload = await UploadImage(req.files?.stampImage, Folders.delivery)
            if (upload.status !== 200) return JsonResponse(res, upload.status, { message: upload.message })

            stampImage = upload.media
        }
        if (req?.files?.signatureImage) {
            if (item.signatureImage) {
                await DeleteImage(item.signatureImage)
            }
            const upload = await UploadImage(req.files?.signatureImage, Folders.delivery)
            if (upload.status !== 200) return JsonResponse(res, upload.status, { message: upload.message })

            signatureImage = upload.media
        }

        await item.update({
            ...req.body,
            customer: req.body.customer ? JSON.parse(req.body.customer) : item.customer,
            sender: req.body.sender ? JSON.parse(req.body.sender) : item.sender,
            timeline: req.body.timeline ? JSON.parse(req.body.timeline) : item.timeline,
            stampImage,
            signatureImage
        })

        return JsonResponse(res, 200, { message: 'Delivery info updated successfully', data: item })
    } catch (error) {
        ServerError(res, error)
    }
}

exports.GetSingleDeliveryInfo = async (req, res) => {
    try {
        const item = await Delivery.findOne({
            where: { id: req.params.id },
            include: [
                { model: Parcel, attributes: { exclude: ['id', 'createdAt', 'updatedAt'] } }
            ]
        })
        if (!item) return JsonResponse(res, 404, { message: 'No Delivery matches this record' })

        const details = {
            ...item.toJSON(),
            timeline: JSON.parse(item.timeline),
            sender: JSON.parse(item.sender),
            customer: JSON.parse(item.customer),
        }
        return JsonResponse(res, 200, details)
    } catch (error) {
        ServerError(res, error)
    }
}


exports.GetAllDeliveries = async (req, res) => {
    try {
        const { p, page_size, search } = req.query

        let where = {}

        if (search !== undefined) where = {
            ...where,
            [Op.or]: [
                { type: { [Op.like]: `%${search}%` } },
                { status: { [Op.like]: `%${search}%` } },
            ]
        }

        const { page, offset, perPage } = PageOffset({ page_size, p })
        const { rows, count } = await Delivery.findAndCountAll({
            where,
            order: [['createdAt', 'DESC']],
            include: [
                { model: Parcel, attributes: { exclude: ['id', 'createdAt', 'updatedAt'] } }
            ],
            limit: perPage,
            offset
        })

        const details = []
        rows.map(ele => {
            return details.push({
                ...ele.toJSON(),
                timeline: JSON.parse(ele.timeline),
                sender: JSON.parse(ele.sender),
                customer: JSON.parse(ele.customer),
            })
        })

        const pagination = ServerPagination({ page, perPage, count })
        return JsonResponse(res, 200, { ...pagination, message: `deliveries fetched successfully`, data: details })
    } catch (error) {
        ServerError(res, error)
    }
}


exports.DeleteDeliveryInfo = async (req, res) => {
    try {
        const item = await Delivery.findOne({ where: { id: req.params.id } })
        if (!item) return JsonResponse(res, 404, { message: 'Delivery not found' })

        if (item.stampImage) {
            await DeleteImage(item.stampImage)
        }

        if (item.signatureImage) {
            await DeleteImage(item.signatureImage)
        }

        await item.destroy()

        return JsonResponse(res, 200, { message: 'Delivery info deleted successfully' })
    } catch (error) {
        ServerError(res, error)
    }
}


exports.TrackDelivery = async (req, res) => {
    try {
        const item = await Delivery.findOne({
            where: { tracker: req.params.id },
            include: [
                { model: Parcel, attributes: { exclude: ['id', 'createdAt', 'updatedAt'] } }
            ]
        })
        if (!item) return JsonResponse(res, 404, { message: 'No Delivery matches this track record' })

        const totalCost = item.clearanceCost + item.deliveryCost + item.shippingCost
        const details = {
            ...item.toJSON(),
            timeline: JSON.parse(item.timeline),
            sender: JSON.parse(item.sender),
            customer: JSON.parse(item.customer),
            totalCost: totalCost.toLocaleString()
        }
        const finaleDetails = {
            ...details,
            timeline: [
                ...details.timeline,
                {
                    title: 'Delivery at Destination',
                    date: null,
                    time: null,
                    location: details.customer.address,
                    comment: null
                }
            ]
        }
        return JsonResponse(res, 200, finaleDetails)
    } catch (error) {
        ServerError(res, error)
    }
}


exports.SendDeliveryEmail = async (req, res) => {
    try {
        const data = await Delivery.findOne({ where: { id: req.params.id } })
        if (!data) return JsonResponse(res, 404, { message: 'Delivery not found' })

        const item = {
            ...data.toJSON(),
            timeline: JSON.parse(data.timeline),
            sender: JSON.parse(data.sender),
            customer: JSON.parse(data.customer),
        }

        let timelines = ''

        item.timeline.map(ele => {
            timelines += `
                    <div style="display: flex; flex-direction: row; justify-content: space-between;padding: 0.5rem;">
                        <div style="text-align: left;">${ele.title} (${new Date(ele.date).toDateString()}, ${ele.time})</div>
                        <div style="width: fit-content; margin-left: auto;">${ele.location}</div>
                    </div>
                `
        })

        const contentHtml = `
            <div style="display: flex; flex-direction: row; justify-content: space-between;padding: 0.5rem;">
                <div style="text-align: left;">Tracking Number</div>
                <div style="width: fit-content; margin-left: auto;">${item.tracker}</div>
            </div>
            <div style="display: flex; flex-direction: row; justify-content: space-between;padding: 0.5rem;">
                <div style="text-align: left;">From</div>
                <div style="width: fit-content; margin-left: auto;">${item.sender.name}</div>
            </div>
            <div style="display: flex; flex-direction: row; justify-content: space-between;padding: 0.5rem;">
                <div style="text-align: left;">Sender's Email</div>
                <div style="width: fit-content; margin-left: auto;">${item.sender.email}</div>
            </div>
            <div style="display: flex; flex-direction: row; justify-content: space-between;padding: 0.5rem;">
                <div style="text-align: left;">Recepient's Name</div>
                <div style="width: fit-content; margin-left: auto;">${item.customer.name}</div>
            </div>
            <div style="display: flex; flex-direction: row; justify-content: space-between;padding: 0.5rem;">
                <div style="text-align: left;">Recepient's Email</div>
                <div style="width: fit-content; margin-left: auto;">${item.customer.email}</div>
            </div>
            <div style="font-weight: bold;text-align: center;">Delivery Timeline</div>
            ${timelines}
            <div style="display: flex; flex-direction: row; justify-content: space-between;padding: 0.5rem;">
                <div style="text-align: left;">Destination</div>
                <div style="width: fit-content; margin-left: auto;">${item.customer.address}</div>
            </div>
            <div style="font-weight: bold;text-align: center; margin-top: 20px;"> <a style="background-color: blue; color: white; padding: 10px 16px; border-radius: 10px;" href="https://titenfreight.com/package.html?tracker=${item.tracker}">Track your Shippment</a> </div>
        `
        await SendMail({
            fullname: `${item.customer.name}`,
            mailTo: item.customer.email,
            subject: `Your Shippment has been created`,
            template: "delivery",
            message: "A Shippment has been created for you",
            content: contentHtml
        })

        return JsonResponse(res, 200, { message: 'Email successfully sent!..' })
    } catch (error) {
        console.log(error)
        ServerError(res, error)
    }
}