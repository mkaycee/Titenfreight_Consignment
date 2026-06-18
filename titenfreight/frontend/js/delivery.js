
import { Alert, Apis, Deleteurl, Get, Post, Posturl, Puturl } from "../js/api.js"

const deliveryForm = document.querySelector("#deliveryForm")
const timelineForm = document.querySelector("#timelineForm")

const Headers = [
    "Parcel",
    "Delivery Type",
    "Tracking ID",
    "Progress",
    "Date Created",
    "",
    "",
    "",
]

let totalTimelines = []
let dataFields = []
// =============================================  Display all deliveries
async function DisplayDeliveries() {
    const body = document.querySelector(".DeliverymainBody");
    try {
        if (body) {
            const response = await Get(Apis.delivery.all);
            const data = response.data;

            // ===================================== Headers
            let headers = "";
            Headers.map((ele) => {
                headers += `<td class="p-3 font-semibold truncate">${ele}</td>`;
            });

            // ======================================== Body
            let outcome = "";
            data.map((item) => {
                outcome += `
          <tr class="border-b border-gray-300 border-x">
            <td class="p-3 truncate">${item.Parcel?.title || "N/A"}</td>
            <td class="p-3 truncate">${item.type}</td>
            <td class="p-3 truncate">${item.tracker}</td>
            <td class="p-3 truncate">${item.progress}%</td>
            <td class="p-3 truncate">${new Date(item.createdAt).toDateString()}</td>
            <td class="p-3 truncate text-blue-600 cursor-pointer">
              <a href="/admin/manage-delivery.html?delivery=${item.id}">
                <i class="fas fa-edit fa-lg fa-fw"></i>
              </a>
            </td>
            <td class="p-3 truncate text-red-600 cursor-pointer delete-btn" data-id="${item.id}">
              <i class="fas fa-trash-alt fa-lg fa-fw"></i>
            </td>
            <td class="p-3 truncate text-green-600 cursor-pointer mail-btn" data-id="${item.id}">
              <i class="fas fa-envelope fa-lg fa-fw"></i>
            </td>
          </tr>
        `;
            });

            const view = `
        <div class="flex items-center justify-between flex-wrap my-5">
          <div class="font-bold text-2xl">Deliveries (${response.total})</div>
          <div>
            <a href="/admin/manage-delivery.html" class="bg-horizon-500 text-white py-3 px-5 rounded-xl">
              Add Delivery
            </a>
          </div>
        </div>

        <div class="overflow-x-auto w-full">
          <div class="w-fit">
            <table class="table w-full">
              <thead>
                <tr class="border-y border-gray-300 border-x bg-slate-200">
                  ${headers}
                </tr>
              </thead>
              <tbody>
                ${outcome}
              </tbody>
            </table>
          </div>
        </div>
      `;

            body.innerHTML = view;

            // ✅ Attach delete event listeners after rendering
            document.querySelectorAll(".delete-btn").forEach((btn) => {
                btn.addEventListener("click", async (e) => {
                    const id = e.currentTarget.dataset.id;
                    await DeleteDelivery(id);
                });
            });

            // ✅ Attach mail event listeners after rendering
            document.querySelectorAll(".mail-btn").forEach((btn) => {
                btn.addEventListener("click", async (e) => {
                    const id = e.currentTarget.dataset.id;
                    await SendDeliveryMail(id);
                });
            });
        }
    } catch (error) {
        Alert(error.message, "error");
    }
}

DisplayDeliveries();


// ============================== fetch single delivery for updating
const searchParams = window.location.search?.split("delivery=")[1]
let single = {}


async function HandleSingleDelivery() {
    if (searchParams) {
        try {
            document.querySelector(".overallLoader").classList.remove("hidden")
            const response = await Get(`${Apis.delivery.single}/${searchParams}`)
            const form = document.querySelector("#deliveryForm")
            document.querySelector(".overallLoader").classList.add("hidden")

            form.progress.value = response.progress
            form.parcelID.value = response.parcelID
            form.type.value = response.type
            form.paymentMode.value = response.paymentMode
            form.clearanceCost.value = response.clearanceCost
            form.deliveryCost.value = response.deliveryCost
            form.shippingCost.value = response.shippingCost
            form.stampDate.value = response.stampDate
            form.stampTime.value = response.stampTime
            form.carrier.value = response.carrier
            form.customerName.value = response.customer.name
            form.customerEmail.value = response.customer.email
            form.customerPhone.value = response.customer.phone
            form.customerAddress.value = response.customer.address
            form.senderName.value = response.sender.name
            form.senderEmail.value = response.sender.email
            form.senderAddress.value = response.sender.address
            single = response
            totalTimelines = response.timeline

            DisplayTimelines(response.timeline)

        } catch (error) {
            Alert(error.message, "error")
        }
    }
}
HandleSingleDelivery()


// =========================================================  submit delivery

let stampImage = "", signatureImage = ""

document.addEventListener("DOMContentLoaded", () => {
    document.querySelector("#form-stampImage")?.addEventListener('change', (e) => {
        try {
            if (e.target.files[0].size > 2500000) throw new Error("File Cannot exceed 2.5MB")
            if (!e.target.files[0].type.startsWith("image/")) throw new Error("File must be a valid image format")
            stampImage = e.target.files[0]
        } catch (error) {
            e.target.value = null
            Alert(error.message, "error")
        }
    })
    document.querySelector("#form-signatureImage")?.addEventListener('change', (e) => {
        try {
            if (e.target.files[0].size > 2500000) throw new Error("File Cannot exceed 2.5MB")
            if (!e.target.files[0].type.startsWith("image/")) throw new Error("File must be a valid image format")
            signatureImage = e.target.files[0]
        } catch (error) {
            e.target.value = null
            Alert(error.message, "error")
        }
    })

    document.querySelector("#deliveryForm")?.addEventListener("submit", async (e) => {
        try {
            e.preventDefault()
            const parcelID = e.target.parcelID.value
            const progress = e.target.progress.value
            const type = e.target.type.value
            const paymentMode = e.target.paymentMode.value
            const clearanceCost = e.target.clearanceCost.value
            const deliveryCost = e.target.deliveryCost.value
            const shippingCost = e.target.shippingCost.value
            const stampDate = e.target.stampDate.value
            const stampTime = e.target.stampTime.value
            const carrier = e.target.carrier.value
            const customerName = e.target.customerName.value
            const customerEmail = e.target.customerEmail.value
            const customerPhone = e.target.customerPhone.value
            const customerAddress = e.target.customerAddress.value
            const senderName = e.target.senderName.value
            const senderEmail = e.target.senderEmail.value
            const senderAddress = e.target.senderAddress.value

            if (!parcelID) throw new Error("ID if parcel is required")
            if (!progress) throw new Error("progress is required")
            if (!type) throw new Error("type is required")
            if (!paymentMode) throw new Error("payment Method is required")
            if (!clearanceCost) throw new Error("clearance Cost is required")
            if (!deliveryCost) throw new Error("delivery Cost is required")
            if (!shippingCost) throw new Error("shipping Cost is required")
            if (!stampDate) throw new Error("stamp Date is required")
            if (!stampTime) throw new Error("stamp Time is required")
            if (!carrier) throw new Error("carrier is required")
            if (!customerName) throw new Error("customer Name is required")
            if (!customerEmail) throw new Error("customer Email is required")
            if (!customerPhone) throw new Error("customer Phone is required")
            if (!customerAddress) throw new Error("customer Address is required")
            if (!senderName) throw new Error("sender Name is required")
            if (!senderEmail) throw new Error("sender Email is required")
            if (!senderAddress) throw new Error("sender Address is required")


            dataFields = {
                type, paymentMode, clearanceCost, parcelID, progress, shippingCost, deliveryCost, stampDate, stampTime, carrier, customerName, customerEmail, customerPhone, customerAddress, senderName, senderEmail, senderAddress
            }

            deliveryForm.classList.add("hidden")
            timelineForm.classList.remove("hidden")

        } catch (error) {
            Alert(error.message, "error")
        }
    })


    window.addEventListener("load", () => {
        document.querySelector("#handleBackAction").addEventListener("click", () => {
            deliveryForm.classList.remove("hidden")
            timelineForm.classList.add("hidden")
        })
    })

    document.querySelector("#handleFormAction").addEventListener("click", async () => {
        try {

            const customer = {
                name: dataFields.customerName,
                email: dataFields.customerEmail,
                phone: dataFields.customerPhone,
                address: dataFields.customerAddress,
            }

            const sender = {
                name: dataFields.senderName,
                email: dataFields.senderEmail,
                address: dataFields.senderAddress,
            }

            const data = new FormData()
            data.append("parcelID", dataFields.parcelID)
            data.append("type", dataFields.type)
            data.append("progress", dataFields.progress)
            data.append("paymentMode", dataFields.paymentMode)
            data.append("clearanceCost", dataFields.clearanceCost)
            data.append("deliveryCost", dataFields.deliveryCost)
            data.append("shippingCost", dataFields.shippingCost)
            data.append("stampDate", dataFields.stampDate)
            data.append("stampTime", dataFields.stampTime)
            data.append("carrier", dataFields.carrier)
            data.append("customer", JSON.stringify(customer))
            data.append("sender", JSON.stringify(sender))
            data.append("timeline", JSON.stringify(totalTimelines))
            if (stampImage) data.append("stampImage", stampImage)
            if (signatureImage) data.append("signatureImage", signatureImage)

            document.querySelector(".overallLoader").classList.remove("hidden")

            const response = !single?.id ? await Posturl(Apis.delivery.create, data, "FILE") : await Puturl(`${Apis.delivery.update}/${single?.id}`, data, "FILE")
            Alert(response.message, "success")

            setTimeout(() => {
                window.location.href = "../admin/delivery.html"
            }, 4000)
        } catch (error) {
            Alert(error.message, "error")
        } finally {
            document.querySelector(".overallLoader").classList.add("hidden")
        }
    })

    // handle timeline add form 

    document.querySelector("#timelineForm")?.addEventListener("submit", async (e) => {
        try {
            e.preventDefault()
            let title = e.target.title.value
            let location = e.target.location.value
            let date = e.target.date.value
            let time = e.target.time.value
            let comment = e.target.comment.value

            if (!title) throw new Error("title is required")
            if (!location) throw new Error("location is required")
            if (!date) throw new Error("date is required")
            if (!time) throw new Error("time is required")
            if (!comment) throw new Error("comment is required")

            const newTimeline = {
                title, location, date, time, comment
            }

            totalTimelines.push(newTimeline)
            const form = document.querySelector("#timelineForm")
            form.title.value = ""
            form.location.value = ""
            form.date.value = ""
            form.time.value = ""
            form.comment.value = ""

            DisplayTimelines(totalTimelines)
        } catch (error) {
            Alert(error.message, "error")
        }
    })

})

function DisplayTimelines(data) {
    // display timelines
    let timelines = ``
    data.map(ele => {
        timelines += `
                <div class="border border-gray-300 rounded-xl p-3 mb-2 flex items-center gap-3">
                    <div class="w-full">
                        <div class="">${ele.title} (${ele.date} & ${ele.time})</div>
                        <div class="">${ele.location}</div>
                        <div class="">${ele.comment}</div>
                    </div>
                    <div class="text-red-600 cursor-pointer"><i class="fas fa-trash-alt fa-lg fa-fw"></i></div>
                </div>
                `

        document.querySelector(".display-timelines").innerHTML = timelines
    })
}

// ==============================================  delivery mail 

async function SendDeliveryMail(id) {
    try {

        document.querySelector(".overallLoader").classList.remove("hidden");

        const response = await Posturl(`${Apis.delivery.mail}/${id}`);

        await Swal.fire("Mail Sent!", response.message || "Delivery mail sent successfully.", "success");
    } catch (error) {
        Alert(error.message, "error")
    } finally {
        document.querySelector(".overallLoader").classList.add("hidden");
    }
}

// =============================================  Delete delivery
async function DeleteDelivery(id) {
    try {
        const result = await Swal.fire({
            title: "Are you sure?",
            text: "This delivery will be permanently deleted!",
            icon: "warning",
            showCancelButton: true,
            confirmButtonColor: "#d33",
            cancelButtonColor: "#3085d6",
            confirmButtonText: "Yes, delete it!",
        });

        if (!result.isConfirmed) return;

        document.querySelector(".overallLoader").classList.remove("hidden");

        const response = await Deleteurl(`${Apis.delivery.delete}/${id}`);

        document.querySelector(".overallLoader").classList.add("hidden");

        await Swal.fire("Deleted!", response.message || "Delivery deleted successfully.", "success");

        // ✅ Refresh list after deletion
        DisplayDeliveries();
    } catch (error) {
        document.querySelector(".overallLoader").classList.add("hidden");
        Alert(error.message || "Failed to delete delivery.", "error");
    }
}