require('dotenv').config()

const fs = require('fs')
const sharp = require("sharp")


exports.UploadImage = async (image, folder) => {
    try {
        const imageUrl = process.env.IMAGEURL
        if(!folder) return { status: 500, message: "Folder not provided" }
        if (!imageUrl) return { status: 500, message: "Image URL not set in environment variables" }
        if (!image) return res.json({ status: 404, message: `Upload a valid image` })
        const date = new Date()

        const filePath = `./public/${folder}/`
        if (!fs.existsSync(filePath)) {
            fs.mkdirSync(filePath)
        }

        let fileType = image.mimetype.split('/')[1];
        const imgName = `${date.getTime()}_img.${fileType}`
        const moved = `${filePath}/${imgName}`
        // await image.mv(moved)
        await sharp(image.data)
            .resize(1220, 1040)
            .toFile(moved);
        const uri = `${imageUrl}/${folder}/${imgName}`

        return { status: 200, media: uri }
    } catch (error) {
        console.log(error, 'inside')
        return { status: 500, message: error }
    }
}


exports.DeleteImage = async (name) => {
    try {
        const splitImage = name.split('/')
        const getLastItem = splitImage[splitImage.length - 1]
        const folder = splitImage[splitImage.length - 2]
        fs.unlinkSync(`./public/${folder}/${getLastItem}`)
        return { status: 200, message: "Deleted" }
    } catch (error) {
        return { status: 500, message: error }
    }
}