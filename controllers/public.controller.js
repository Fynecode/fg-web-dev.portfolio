import {sendEmail} from "../utils/email.util.js"

export const sendEmailCtr = async (req, res, next) =>{
    try {
        const {
            name,
            email,
            message,
            bname,
            bactions,
            package: selectedPackage,
        } = req.body;

        const details = [
            `<p><strong>Name:</strong> ${name || ''}</p>`,
            `<p><strong>Email:</strong> ${email || ''}</p>`,
            `<p><strong>Business name:</strong> ${bname || ''}</p>`,
            `<p><strong>Business activity:</strong> ${bactions || ''}</p>`,
            `<p><strong>Selected package:</strong> ${selectedPackage || ''}</p>`,
            `<p><strong>Message:</strong> ${message || ''}</p>`,
        ].join('');

        await sendEmail(details, email, name)

        res.json({status: 200, message: 'Email sent'})
    } catch (error) {
        next(error)
    }
}