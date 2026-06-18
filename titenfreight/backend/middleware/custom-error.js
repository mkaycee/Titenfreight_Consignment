

/** Handles request to routes that are not available on the server */
const unhandledRoutes = (req, res, next) => {
  return res.status(404).send({
    status: 'error',
    message: `${req.method} request to: ${req.originalUrl} not available on this server!`,
  })
}


module.exports = {
    unhandledRoutes
}