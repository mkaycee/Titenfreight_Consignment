

export let URI;

if(window.location.origin.includes("127.0.0.1:5500")) {
    URI = `http://localhost:8080/api`;
}else {
    URI = `https://api.titenfreight.com/api`;
}

// titenfreighT@2026


export function Alert(message, icon) {
    const Toast = Swal.mixin({
        toast: true,
        position: "top-end",
        showConfirmButton: false,
        timer: 3000,
        timerProgressBar: true,
        didOpen: (toast) => {
            toast.onmouseenter = Swal.stopTimer;
            toast.onmouseleave = Swal.resumeTimer;
        }
    });
    Toast.fire({
        icon: icon,
        title: message
    });
}

const delivery = "delivery"
const parcel = "parcel"

const delivery_urls = {
    create: delivery + "/create",
    update: delivery + "/update",
    single: delivery + "",
    all: delivery + "",
    delete: delivery + "/delete",
    track: delivery + "/track",
    mail: delivery + "/mail",
}

const parcel_urls = {
    single: parcel + "",
    all: parcel + "",
    create: parcel + "/create",
    update: parcel + "/update",
    delete: parcel + "/delete",

}

export const Apis = {
    delivery: delivery_urls,
    parcel: parcel_urls
}

export const Post = async (endpoint, data) => {
    const response = await fetch(`${URI}/${endpoint}`, {
        method: "POST",
        body: JSON.stringify(data),
        headers: {
            'Content-Type': 'application/json',
        }
    })
    const result = await response.json()
    if (!response.ok) {
        throw new Error(`${result.message || "An error occurred"}`);
    }
    return result
}

export const Get = async (endpoint) => {
    const response = await fetch(`${URI}/${endpoint}`, {
        method: "GET",
        credentials: 'include',
        headers: {
            'Content-Type': 'application/json',
        }
    })
    const result = await response.json()
    if (!response.ok) {
        throw new Error(`${result.message || "An error occurred"}`);
    }
    return result
}

export const Geturl = async (endpoint) => {
    const response = await fetch(`${URI}/${endpoint}`, {
        method: "GET",
        credentials: 'include',
        headers: {
            'Authorization': `Bearer ${Cookies.get(TokenName)}`,
            'Content-Type': 'application/json',
        }
    })
    const result = await response.json()
    if (!response.ok) {
        throw new Error(`${result.message || "An error occurred"}`);
    }
    return result
}

export const Posturl = async (endpoint, data, type) => {
    const isFormData = type === "FILE"

    const response = await fetch(`${URI}/${endpoint}`, {
        method: "POST",
        body: isFormData ? data : JSON.stringify(data),
        headers: {
            ...(isFormData ? {} : { 'Content-Type': 'application/json' }),
            // 'Authorization': `Bearer ${Cookies.get(TokenName)}`
        }
    })
    const result = await response.json()
    if (!response.ok) {
        throw new Error(`${result.message || "An error occurred"}`);
    }
    return result
}

export const Puturl = async (endpoint, data, type) => {
    const isFormData = type === "FILE"

    const response = await fetch(`${URI}/${endpoint}`, {
        method: "PUT",
        body: isFormData ? data : JSON.stringify(data),
        headers: {
            ...(isFormData ? {} : { 'Content-Type': 'application/json' }),
            // 'Authorization': `Bearer ${Cookies.get(TokenName)}`
        }
    })
    const result = await response.json()
    if (!response.ok) {
        throw new Error(`${result.message || "An error occurred"}`);
    }
    return result
}


export const Deleteurl = async (endpoint) => {

    const response = await fetch(`${URI}/${endpoint}`, {
        method: "DELETE",
        headers: {
            // 'Authorization': `Bearer ${Cookies.get(TokenName)}`
        }
    })
    if (response.statusText === "No Content") return true

    const result = await response.json()
    if (!response.ok) {
        throw new Error(`${result.message || "An error occurred"}`);
    }
    return result
}
