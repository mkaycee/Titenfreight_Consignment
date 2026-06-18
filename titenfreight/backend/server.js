
require("dotenv").config()

const express = require("express")
const http = require("http")
const fileUpload = require("express-fileupload")
const cors = require("cors")
const { unhandledRoutes } = require("./middleware/custom-error")
const { JsonResponse, SiteName } = require("./server-util")

const app = express()
const server = http.createServer(app)
const port = process.env.PORT

app.use(cors({
    origin: ['http://localhost:8080', 'http://127.0.0.1:5500', "https://titenfreight.com", "https://www.titenfreight.com"],
    credentials: true,
    allowedHeaders: ['POST', 'GET', 'PUT', 'PATCH', 'DELETE', 'Content-Type', 'Authorization'],
}))
app.use(express.json())
app.use(express.static("public"))
app.use(fileUpload())
app.use(express.json({ verify: (req, res, buf) => { req.rawBody = buf; } }));

app.get('/', (req, res) => {
    return JsonResponse(res, 200, { message: `Welcome to ${SiteName}😍😎 Api Server` })
})

app.use('/api/parcel', require("./routes/parcelRoute"))
app.use('/api/delivery', require("./routes/deliveryRoute"))

app.use(unhandledRoutes)

server.listen(port, () => console.log(`http://localhost:${port} running ✅`))