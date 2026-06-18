require("dotenv").config()
const bcrypt = require('bcrypt')
const crypto = require('crypto')

exports.SiteName = 'Titenfreight ✅'

exports.generateCryptoId = (length = 16) => {
  return crypto
    .randomBytes(length)
    .toString('base64')
    .replace(/[^a-zA-Z0-9]/g, '') // Remove non-alphanumeric characters
    .substring(0, length)
    .toUpperCase()
}

exports.tokenSlice = `eyJhbGciO.`

exports.ServerError = (res, error) => {
  return res.status(500).json({
    message: `Something went wrong, our technical team has been notified`,
    stack: `${error}`
    // stack: process.env.ENVIRONMENT !== 'production' ? error : null
  })
}

exports.JsonResponse = (res, status, message) => {
  return res.status(status).json(message)
}

exports.formatValidatorError = (res, errors) => {
  let result = ``
  errors.map((ele, index) => {
    return result += `Error${errors.length === 1 ? '' : 's'} ${index + 1}: [field: ${ele.path}] ${ele.msg}${index < errors.length - 1 ? ',' : ''} \n `
  })

  return this.JsonResponse(res, 404, { message: result })
}

exports.PageOffset = ({ p, page_size }) => {
  const page = parseInt(p) || 1;
  const perPage = parseInt(page_size) || 20;
  const offset = (page - 1) * perPage;

  return {
    offset: offset,
    perPage: perPage,
    page
  }
}


exports.ServerPagination = ({ page, perPage, count }) => {
  // Calculate total pages
  const totalPages = Math.ceil(count / perPage);

  // Construct pagination metadata
  const nextPage = page < totalPages ? page + 1 : null;
  const prevPage = page > 1 ? page - 1 : null;

  const pagination = {
    total: count,
    totalPages: totalPages,
    p: page,
    page_size: perPage,
    nextPage: nextPage,
    prevPage: prevPage,
  };

  return pagination
}

exports.isValidNigerianPhoneNumber = (phone) => {
  // Remove spaces and hyphens
  const cleaned = phone.replace(/[\s-]/g, '');

  // Regex for local and international Nigerian numbers
  const localRegex = /^(070|080|081|090|091|071)\d{8}$/;
  const intlRegex = /^(?:\+234|234)(70|80|81|90|91|71)\d{8}$/;

  return localRegex.test(cleaned) || intlRegex.test(cleaned);
}

exports.ServerNaira = "₦"

exports.HashPassword = async (password) => {
  const salt = await bcrypt.genSalt(10);
  const hashedPassword = await bcrypt.hash(password, salt);
  return hashedPassword;
}

exports.VerifyPassword = async (password, hashedPassword) => {
  return await bcrypt.compare(password, hashedPassword);
}

exports.ExcludeUserProfileInfo = [
  'password', "emailVerified", "apiKey", "apiSecret", "suspended", "upline", "role", "updatedAt", "createdAt", "resetCodeExpired", "resetCode"
]

exports.Folders = {
  parcel: 'parcels',
  delivery: 'delivery',
}


exports.DeliveryTypes = [
  "AIR", "SEA", "ROAD", "TRAIN"
]