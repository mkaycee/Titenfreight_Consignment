
const nodemailer = require("nodemailer");
const hbs = require('nodemailer-express-handlebars').default;
const path = require('path')


const transporter = nodemailer.createTransport({
    host: process.env.MAIL_HOST,
    port: process.env.MAIL_PORT,
    secure: true,
    pool: true, // ♻️  enable connection pooling
    maxConnections: 5, // optional – defaults to 5
    maxMessages: 100, // optional – defaults to 100
    auth: {
        user: process.env.MAIL_USER,
        pass: process.env.MAIL_PASSWORD,
    },
});


const options = {
    viewEngine: {
        extName: '.handlebars',
        partialsDir: path.resolve('./emails'),
        defaultLayout: false
    },
    viewPath: path.resolve('./emails'),
    extName: '.handlebars'
}

transporter.use('compile', hbs(options))

// async..await is not allowed in global scope, must use a wrapper
const SendMail = async ({ mailTo, subject, template, content, fullname, message }) => {
    try {
        transporter.sendMail({
            from: `"${process.env.MAIL_NAME}" <${process.env.MAIL_USER}>`,
            to: mailTo,
            subject: subject,
            template,
            context: {
                fullname,
                message,
                content,
                MAIL_NAME: process.env.MAIL_NAME,
                MAIL_USER: process.env.MAIL_USER,
            },
        });
    } catch (error) {
        console.log(error)
    }
}

module.exports = SendMail
