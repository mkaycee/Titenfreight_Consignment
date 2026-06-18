
import { Alert, Apis, Deleteurl, Get, Post, Posturl, Puturl } from "../js/api.js"

const Headers = [
    "ID",
    "Image",
    "Title",
    "Amount",
    "Quantity",
    "Weight",
    "Status",
    "Date Created",
    "",
    "",
    "",
]

// =============================================  display all parcels
async function DisplayParcels() {
    const body = document.querySelector(".ParcelmainBody")
    try {
        if (body) {
            const response = await Get(Apis.parcel.all)
            const data = response.data

            // ===================================== headers
            let headers = ""
            Headers.map(ele => {
                headers += `
            <td class="p-3 truncate">${ele}</td>`
            })

            // ======================================== body
            let outcome = ''
            data.map((item) => {
                outcome += `
                <tr class="border-b border-gray-300 border-x">
                <td class="p-3 truncate">${item.id}</td>
                    <td class="p-3 truncate"> <img src="${item.image}" class="size-10 object-cover" loading="lazy"> </td>
                    <td class="p-3 truncate">${item.title}</td>
                    <td class="p-3 truncate">$${item.amount?.toLocaleString()}</td>
                    <td class="p-3 truncate">${item.quantity}</td>
                    <td class="p-3 truncate">${item.weight}</td>
                    <td class="p-3 truncate">${item.status}</td>
                    <td class="p-3 truncate">${new Date(item.createdAt).toDateString()}</td>
                    <td class="p-3 truncate text-blue-600 cursor-pointer"> <a href="/admin/manage-parcel.html?parcel=${item.id}"><i class="fas fa-edit fa-lg fa-fw"></i></a> </td>
                    <td class="p-3 truncate text-red-600 cursor-pointer delete-btn" data-id="${item.id}">
                    <i class="fas fa-trash-alt fa-lg fa-fw"></i>
                    </td>
                </tr>
                `
            })


            const view = `
        <div class="flex items-center justify-between flex-wrap my-5">
            <div class="font-bold text-2xl">Parcels (${response.total})</div>
            <div class=""> <a href="/admin/manage-parcel.html" class="bg-horizon-500 text-white py-3 px-5 rounded-xl">Add Parcel</a> </div>
        </div>
        <div class="overflow-x-auto w-full>
            <div class="w-fit>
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
        `

            body.innerHTML = view

            // ✅ Attach delete event listeners after rendering
            document.querySelectorAll(".delete-btn").forEach((btn) => {
                btn.addEventListener("click", async (e) => {
                    const id = e.currentTarget.dataset.id;
                    await DeleteParcel(id);
                });
            });

        }
    } catch (error) {
        Alert(error.message, 'error')
    }
}

DisplayParcels()


// ============================== fetch single parcel for updating
const searchParams = window.location.search?.split("parcel=")[1]
let single = {}


async function HandleSingleParcel() {
    if (searchParams) {
        try {
            const response = await Get(`${Apis.parcel.single}/${searchParams}`)
            const form = document.querySelector("#parcelForm")
            form.title.value = response.title
            form.amount.value = response.amount
            form.description.value = response.description
            form.quantity.value = response.quantity
            form.weight.value = response.weight
            form.width.value = response.width
            form.height.value = response.height
            form.isFragile.value = response.isFragile
            single = response
        } catch (error) {
            Alert(error.message, "error")
        }
    }
}
HandleSingleParcel()


// =========================================================  submit parcel

let parcelImage = ""

document.addEventListener("DOMContentLoaded", () => {
    document.querySelector("#form-image")?.addEventListener('change', (e) => {
        try {
            if (e.target.files[0].size > 2500000) throw new Error("File Cannot exceed 2.5MB")
            if (!e.target.files[0].type.startsWith("image/")) throw new Error("File must be a valid image format")
            parcelImage = e.target.files[0]
        } catch (error) {
            e.target.value = null
            Alert(error.message, "error")
        }
    })

    document.querySelector("#parcelForm")?.addEventListener("submit", async (e) => {
        try {
            e.preventDefault()
            const image = e.target.image.value
            const title = e.target.title.value
            const amount = e.target.amount.value
            const description = e.target.description.value
            const quantity = e.target.quantity.value
            const weight = e.target.weight.value
            const width = e.target.width.value
            const height = e.target.height.value
            const isFragile = e.target.isFragile.value

            if (!single?.id && !image) throw new Error("Image is required")
            if (!title) throw new Error("Title is required")
            if (!amount) throw new Error("amount is required")
            if (!description) throw new Error("description is required")
            if (!quantity) throw new Error("quantity is required")
            if (!weight) throw new Error("weight is required")
            if (!width) throw new Error("width is required")
            if (!height) throw new Error("height is required")
            if (!isFragile) throw new Error("Select is this parcel is fragile or not")

            const data = new FormData()
            data.append("title", title)
            data.append("amount", amount)
            data.append("description", description)
            data.append("quantity", quantity)
            data.append("weight", weight)
            data.append("width", width)
            data.append("height", height)
            data.append("isFragile", isFragile)
            if (parcelImage) data.append("image", parcelImage)

            document.querySelector(".overallLoader").classList.remove("hidden")

            const response = !single?.id ? await Posturl(Apis.parcel.create, data, "FILE") : await Puturl(`${Apis.parcel.update}/${single?.id}`, data, "FILE")
            Alert(response.message, "success")

            setTimeout(() => {
                window.location.href = "../admin/parcels.html"
            }, 4000)
        } catch (error) {
            Alert(error.message, "error")
        }
    })
})


// =============================================  Delete parcel
async function DeleteParcel(id) {
    try {
        const result = await Swal.fire({
            title: "Are you sure?",
            text: "This Parcel will be permanently deleted!",
            icon: "warning",
            showCancelButton: true,
            confirmButtonColor: "#d33",
            cancelButtonColor: "#3085d6",
            confirmButtonText: "Yes, delete it!",
        });

        if (!result.isConfirmed) return;

        document.querySelector(".overallLoader").classList.remove("hidden");

        const response = await Deleteurl(`${Apis.parcel.delete}/${id}`);

        document.querySelector(".overallLoader").classList.add("hidden");

        await Swal.fire("Deleted!", response.message || "Parcel deleted successfully.", "success");

        // ✅ Refresh list after deletion
        DisplayParcels();
    } catch (error) {
        document.querySelector(".overallLoader").classList.add("hidden");
        Alert(error.message || "Failed to delete parcel.", "error");
    }
}