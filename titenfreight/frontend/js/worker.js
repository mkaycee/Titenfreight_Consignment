

import { Alert, Apis, Get } from './api.js';

document.querySelector("#trackParcelForm").addEventListener("submit", async (e) => {
    e.preventDefault()
    try {
        const trackingNumber = e.target.trackingNumber.value

        if (!trackingNumber) return Alert("Kindly enter a tracking code number", "error")

        const response = await Get(`${Apis.delivery.track}/${trackingNumber}`)
        
        window.location = `/package.html?tracker=${response.tracker}`

    } catch (error) {
        Alert(error.message, 'error')
    }
})

