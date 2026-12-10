const nodemailer = require("nodemailer")
require("dotenv").config()

const transporter = nodemailer.createTransport({
    service: "gmail",
    auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASS
    },
})

// verify the connetion configuration 
transporter.verify((error, success)=>{
    if(error){
        console.error('Error connecting to email server ', error)
    } else{
        console.log("Email server is ready to send message")
    }
})


// Function to send email
const sendEmail = async (to, subject, text, html) => {
  try {
    const info = await transporter.sendMail({
      from: `"Backend-Ledger" <${process.env.USER_EMAIL}>`, // sender address
      to, // list of receivers
      subject, // Subject line
      text, // plain text body
      html, // html body
    });

    console.log('Message sent: %s', info.messageId);
    console.log('Preview URL: %s', nodemailer.getTestMessageUrl(info));
  } catch (error) {
    console.error('Error sending email:', error);
  }
};

async function sendRegistrationEmail(userEmail, name){
    const subject = 'Welcome to Backend Ledger!';
    const text = `Hello ${name},\n\nThank you for registering at Backend Ledger. We're excited to have you on board!\n\nBest regards,\nThe Backend Ledger Team`;
    const html = `<p>Hello ${name},</p><p>Thank you for registering at Backend Ledger. We're excited to have you on board!</p><p>Best regards,<br>The Backend Ledger Team</p>`;

await sendEmail(userEmail, subject, text, html);
}

async function sendTransactionSuccessEmail(userEmail, name, transactionId){
    const subject = 'Transaction Successful Notification';
    const text = `Hello ${name},\n\nWe are pleased to inform you that your transaction with ID ${transactionId} has been successfully processed. Thank you for using our services.\n\nBest regards,\nThe Backend Ledger Team`;
    const html = `<p>Hello ${name},</p><p>We are pleased to inform you that your transaction with ID <strong>${transactionId}</strong> has been successfully processed. Thank you for using our services.</p><p>Best regards,<br>The Backend Ledger Team</p>`;  

    await sendEmail(userEmail, subject, text, html);
}

async function sendTransactionFailedEmail(userEmail, name, transactionId){
    const subject = 'Transaction Failed Notification';
    const text = `Hello ${name},\n\nWe regret to inform you that your transaction with ID ${transactionId} has failed. Please check your account and try again.\n\nBest regards,\nThe Backend Ledger Team`;
    const html = `<p>Hello ${name},</p><p>We regret to inform you that your transaction with ID <strong>${transactionId}</strong> has failed. Please check your account and try again.</p><p>Best regards,<br>The Backend Ledger Team</p>`;

    await sendEmail(userEmail, subject, text, html);
}

module.exports={
    sendRegistrationEmail,
    sendTransactionSuccessEmail,
    sendTransactionFailedEmail
}





