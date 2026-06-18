


function authenticate(req, res, next) {
    const tokenHeaders = req.headers['authorization']
    if (!tokenHeaders) return JsonResponse(res, 401, { message: "Access denied. No token provided" })

    const token = tokenHeaders.split(' ')[1]
    if (!token) return JsonResponse(res, 401, { message: "Access denied. Invalid token provided" })
}