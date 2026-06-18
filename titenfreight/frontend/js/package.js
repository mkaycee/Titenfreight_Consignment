import { Alert, Apis, Get } from "./api.js"


const mainContainerBody = document.querySelector(".main-container-body")
const trackingNumber = window.location.search?.split("tracker=")[1]


function CheckTrackingNumber() {
    if (!trackingNumber) return window.location = "/track.html"
}



async function FetchParcel() {
    CheckTrackingNumber()
    try {
        const response = await Get(`${Apis.delivery.track}/${trackingNumber}`)


        DisplayParcel(response)

    } catch (error) {
        Alert(error.message, 'error')
    }
}

FetchParcel()


document.querySelector("#trackParcelForm").addEventListener("submit", async (e) => {
    e.preventDefault()
    try {
        const numberValue = e.target.trackingNumber.value

        if (!numberValue) return Alert("Kindly enter a tracking code number", "error")

        const response = await Get(`${Apis.delivery.track}/${numberValue}`)

        DisplayParcel(response)

        window.location = `/package.html?tracker=${numberValue}`
        window.scrollTo({
            top: 0,
            behavior: "smooth"
        })

    } catch (error) {
        Alert(error.message, 'error')
    }
})

function DisplayParcel(data) {
    const currentLocation = data.timeline[data.timeline.length - 2]
    const origin = data.timeline[0]
    const parcel = data.Parcel
    const customer = data.customer
    const sender = data.sender
    let timelines = ""
    data.timeline.map((ele, index) => {
        const isHeight = (data.timeline.length - 1) === index ? 'bg-gray-300' : 'bg-horizon-500'
        const Icon = (data.timeline.length - 1) === index ? `<i class="fas fa-flag fa-sm fa-fw"></i>` : index === 0 ? `<i class="fas fa-warehouse fa-sm fa-fw"></i>` : `<i class="fas fa-truck fa-sm fa-fw"></i>`
        timelines += `
        <div class="flex gap-3 mt-6 mb-3 relative">
                <div class="absolute top-0 left-4 w-1 -z-10 rounded-full h-[120%] ${isHeight}"></div>
                <div class="">
                    <div
                        class="rounded-full bg-white self-start size-9 flex items-center justify-center border-2 border-horizon-500 text-horizon-500">
                        ${Icon}
                    </div>
                </div>
                <div class="p-3 rounded-xl border border-gray-200 bg-horizon-100">
                    <div class=""> <span class="font-bold">${ele.title}</span> <span class="${ele.date ? '' : 'hidden'}">${new Date(ele.date).toDateString()}, ${ele.time}</span> </div>
                    <div class="">${ele.location}</div>
                    <div class="bg-white rounded-md p-3 mt-3 ${ele.comment ? '' : 'hidden'}">
                        ${ele.comment}
                    </div>
                </div>
            </div>
        `
    })
    const outcome = `
        <div class="bg-horizon-800 p-4 rounded-xl">
            <div class="grid grid-cols-1 md:grid-cols-2 gap-3">
                <div class="bg-horizon-600/60 px-3 py-6 h-[10rem] rounded-xl">
                    <div class="">
                        <div class="text-white text-xl mb-6"> <i class="fas fa-gift fa-sm fa-fw"></i> Tracking No.
                            ${data.tracker}</div>
                        <div class=""> <span class="text-horizon-200">Delivery ID</span> <span
                                class="text-gold-400">${data.id}</span> </div>
                    </div>
                </div>
                <div class="bg-horizon-600/60 px-3 py-6 h-[10rem] rounded-xl">
                    <div class="">
                        <div class="text-3xl text-gold-400 font-bold cursor-pointer underline"> <i class="fa fa-print" aria-hidden="true"></i>
                            Print Shipping Invoice</div>
                    </div>
                </div>
                <div class="bg-horizon-600/60 md:col-span-2 px-3 py-6 h-[10rem] rounded-xl">
                    <div class="text-horizon-100">Estimated Deliver</div>
                    <div class="text-3xl text-gold-400 font-bold">${new Date(currentLocation.date).toDateString()}, ${currentLocation.time}</div>
                </div>
            </div>
            <div class="my-5">
                <div class="flex items-center flex-wrap justify-between p-3">
                    <div class="p-3 rounded-full text-gold-400 bg-gold-600/10 text-sm">Shipping Progress</div>
                    <div class="text-gold-500 font-bold">${data.progress}%</div>
                </div>
                <div class="w-full h-4 bg-horizon-500/60 rounded-full relative mt-6">
                    <div class="absolute top-0 left-0 bg-gold-500 rounded-tl-full rounded-bl-full h-4" style="width: ${data.progress}%;"></div>
                </div>
            </div>
            <div class="">
                <div class="grid grid-cols-1 md:grid-cols-2 gap-5">
                    <div class="bg-horizon-600/60 px-3 py-6 h-[7rem] rounded-xl">
                        <div class="text-horizon-100">Origin</div>
                        <div class="text-xl text-white"> <i
                                class="fas fa-map-marker-alt fa-sm  fa-fw text-gold-500"></i> ${origin.location}</div>
                    </div>
                    <div class="bg-horizon-600/60 px-3 py-6 h-[7rem] rounded-xl">
                        <div class="text-horizon-100">Current Location</div>
                        <div class="text-xl text-white"> <i
                                class="fas fa-map-marker-alt fa-sm  fa-fw text-gold-500"></i> ${currentLocation.location}</div>
                    </div>
                    <div class="bg-horizon-600/60 px-3 py-6 h-[7rem] rounded-xl">
                        <div class="text-horizon-100">Destination</div>
                        <div class="text-xl text-white"> <i class="fas fa-flag fa-sm  fa-fw text-gold-500"></i> ${data.customer?.address}
                        </div>
                    </div>
                    <div class="bg-horizon-600/60 px-3 py-6 h-[7rem] rounded-xl">
                        <div class="text-horizon-100">Total Freight Cost</div>
                        <div class="text-xl text-white"> <span class="text-gold-500">$</span> ${data.totalCost}</div>
                    </div>
                </div>
            </div>
        </div>
        <div class="mt-10">
            <div class="bg-horizon-200/60 p-4 rounded-t-xl"> <i class="fas fa-map fa-2xl fa-fw text-gold-500"></i>
                Shippment Route</div>
            <div class='max-w-full overflow-hidden mt-10 w-full h-[500px]'>
                <div class='size-full max-w-full bg-none'>
                    <iframe
                        src="https://www.google.com/maps/embed/v1/place?q=${currentLocation.location}&key=AIzaSyBFw0Qbyq9zTFTd-tUY6dZWTgaQzuU17R8"
            id = "map-frame" class='size-full border-0' frameBorder = "0" >
                    </iframe >
                </div >
            </div >
        </div >
        <div class="mt-10">
            <div class="bg-horizon-200/60 p-4 rounded-t-xl border-b"> <i
                    class="fas fa-clock fa-2xl fa-fw text-gold-500"></i> Shippment Timeline</div>
            ${timelines}
        </div>
        <div class="mt-10 space-y-5">
            <div class="bg-horizon-200/60 p-4 rounded-t-xl border-b"> <i
                    class="fas fa-gift fa-2xl fa-fw text-gold-500"></i> Package Details</div>
            <div class="">
                <img src="${parcel.image}" alt=""
                    class="w-full h-[16rem] md:h-[24rem] lg:h-[30rem] object-contain rounded-xl block" loading="lazy">
            </div>
            <div class="">
                <div class="">Name</div>
                <div class="text-horizon-600 font-semibold">${parcel.title}</div>
            </div>
            <div class="">
                <div class="">Description</div>
                <div class="text-horizon-600 font-semibold">${parcel.description}</div>
            </div>
            <div class="">
                <div class="">Shipping Mode</div>
                <div class="text-horizon-600 font-semibold">${data.type}</div>
            </div>
            <div class="">
                <div class="">Weight</div>
                <div class="text-horizon-600 font-semibold">${parcel.weight}</div>
            </div>
            <div class="">
                <div class="">Quantity</div>
                <div class="text-horizon-600 font-semibold">${parcel.quantity}</div>
            </div>
            <div class="">
                <div class="">Carrier</div>
                <div class="text-horizon-600 font-semibold">${data.carrier}</div>
            </div>
            <div class="">
                <div class="">Payment Mode</div>
                <div class="text-horizon-600 font-semibold">${data.paymentMode}</div>
            </div>
        </div>
        <div class="mt-10 space-y-5">
            <div class="bg-horizon-200/60 p-4 rounded-t-xl border-b"> <i
                    class="fas fa-user fa-2xl fa-fw text-gold-500"></i> Receiver Information</div>
            <div class="">
                <div class="">Name</div>
                <div class="text-horizon-600 font-semibold">${customer.name}</div>
            </div>
            <div class="">
                <div class="">Email</div>
                <div class="text-horizon-600 font-semibold">${customer.email}</div>
            </div>
            <div class="">
                <div class="">Contact</div>
                <div class="text-horizon-600 font-semibold">${customer.phone}</div>
            </div>
            <div class="">
                <div class="">Delivery Address</div>
                <div class="text-horizon-600 font-semibold">${customer.address}</div>
            </div>
        </div>
        <div class="mt-10 space-y-5">
            <div class="bg-horizon-200/60 p-4 rounded-t-xl border-b"> <i
                    class="fas fa-user fa-2xl fa-fw text-gold-500"></i> Sender Information</div>
            <div class="">
                <div class="">Name</div>
                <div class="text-horizon-600 font-semibold">${sender.name}</div>
            </div>
            <div class="">
                <div class="">Email</div>
                <div class="text-horizon-600 font-semibold">${sender.email}</div>
            </div>
            <div class="">
                <div class="">Delivery Address</div>
                <div class="text-horizon-600 font-semibold">${sender.address}</div>
            </div>
        </div>
    `

    mainContainerBody.innerHTML = outcome
}