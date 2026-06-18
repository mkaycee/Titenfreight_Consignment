const { UploadImage, DeleteImage } = require("../config/fileUpload")
const { ServerError, JsonResponse, PageOffset, ServerPagination, Folders } = require("../server-util")

const Parcel = require("../models").Parcels


exports.CreateParcel = async (req, res) => {
    try {
        const image = req.files?.image
        if (!image) return JsonResponse(res, 404, { message: 'Kindly provide parcel image' })
        const file = await UploadImage(image, Folders.parcel)
        if (file.status !== 200) return JsonResponse(res, file.status, { message: file.message })

        const item = await Parcel.create({ ...req.body, status: 'ACTIVE', image: file.media })

        return JsonResponse(res, 201, { message: 'Parcel created successfully', data: item })
    } catch (error) {
        ServerError(res, error)
    }
}

exports.UpdateParcel = async (req, res) => {
    try {
        const item = await Parcel.findOne({ where: { id: req.params.id } })
        if (!item) return JsonResponse(res, 404, { message: 'Parcel not found' })

        const image = req?.files?.image
        let file = item.image
        if (image) {
            await DeleteImage(item.image)
            const uploads = await UploadImage(image, Folders.parcel)
            if (uploads.status !== 200) return JsonResponse(res, uploads.status, { message: uploads.message })

            file = uploads.media
        }

        await item.update({
            title: req.body.title ?? item.title,
            image: file,
            amount: req.body.amount ?? item.amount,
            description: req.body.description ?? item.description,
            quantity: req.body.quantity ?? item.quantity,
            weight: req.body.weight ?? item.weight,
            width: req.body.width ?? item.width,
            height: req.body.height ?? item.height,
            isFragile: req.body.isFragile ?? item.isFragile,
            status: req.body.status ?? item.status,
        })

        return JsonResponse(res, 200, { message: 'Parcel updated successfully', data: item })
    } catch (error) {
        ServerError(res, error)
    }
}

exports.GetSingleParcel = async (req, res) => {
    try {
        const item = await Parcel.findOne({ where: { id: req.params.id } })
        if (!item) return JsonResponse(res, 404, { message: 'No parcel found' })

        return JsonResponse(res, 200, item)
    } catch (error) {
        ServerError(res, error)
    }
}


exports.GetAllParcels = async (req, res) => {
    try {
        const { p, page_size, search } = req.query

        let where = {}

        if (search !== undefined) where = {
            ...where,
            [Op.or]: [
                { title: { [Op.like]: `%${search}%` } },
                { description: { [Op.like]: `%${search}%` } },
                { weight: { [Op.like]: `%${search}%` } },
                { height: { [Op.like]: `%${search}%` } },
                { width: { [Op.like]: `%${search}%` } },
                { amount: { [Op.like]: `%${search}%` } },
                { quantity: { [Op.like]: `%${search}%` } },
                { isFragile: { [Op.like]: `%${search}%` } },
                { status: { [Op.like]: `%${search}%` } },
            ]
        }

        const { page, offset, perPage } = PageOffset({ page_size, p })
        const { rows, count } = await Parcel.findAndCountAll({
            where,
            order: [['createdAt', 'DESC']],
            limit: perPage,
            offset
        })

        const pagination = ServerPagination({ page, perPage, count })
        return JsonResponse(res, 200, { ...pagination, message: `parcels fetched successfully`, data: rows })
    } catch (error) {
        ServerError(res, error)
    }
}

exports.DeleteParcel = async (req, res) => {
    try {
        const item = await Parcel.findOne({ where: { id: req.params.id } })
        if (!item) return JsonResponse(res, 404, { message: 'Parcel not found' })

        await DeleteImage(item.image)
        await item.destroy()

        return JsonResponse(res, 200, { message: 'Parcel successfully removed' })
    } catch (error) {
        ServerError(res, error)
    }
}