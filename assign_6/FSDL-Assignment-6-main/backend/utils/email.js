import nodemailer from "nodemailer";

const transporter = nodemailer.createTransport({
  host: process.env.SMTP_HOST || "smtp.ethereal.email",
  port: process.env.SMTP_PORT || 587,
  auth: {
    user: process.env.SMTP_USER,
    pass: process.env.SMTP_PASS
  }
});

export const sendBookingConfirmation = async (appointment) => {
  const { patientName, patientEmail, doctor, date, slot, reason } = appointment;

  const mailOptions = {
    from: process.env.SMTP_FROM || '"DocBook" <noreply@docbook.com>',
    to: patientEmail,
    subject: "Appointment Confirmed - DocBook",
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
        <h2 style="color: #2563eb;">Appointment Confirmed</h2>
        <p>Dear ${patientName},</p>
        <p>Your appointment has been booked successfully.</p>
        <table style="width: 100%; border-collapse: collapse; margin: 20px 0;">
          <tr><td style="padding: 8px; font-weight: bold;">Doctor:</td><td style="padding: 8px;">${doctor.name} (${doctor.specialization})</td></tr>
          <tr><td style="padding: 8px; font-weight: bold;">Date:</td><td style="padding: 8px;">${date}</td></tr>
          <tr><td style="padding: 8px; font-weight: bold;">Time:</td><td style="padding: 8px;">${slot}</td></tr>
          <tr><td style="padding: 8px; font-weight: bold;">Reason:</td><td style="padding: 8px;">${reason}</td></tr>
        </table>
        <p style="color: #666;">Thank you for choosing DocBook!</p>
      </div>
    `
  };

  try {
    const info = await transporter.sendMail(mailOptions);
    console.log("Booking email sent:", info.messageId);
    return info;
  } catch (error) {
    console.error("Email send failed:", error.message);
    return null;
  }
};

export const sendCancellationEmail = async (appointment) => {
  const { patientName, patientEmail, doctor, date, slot } = appointment;

  const mailOptions = {
    from: process.env.SMTP_FROM || '"DocBook" <noreply@docbook.com>',
    to: patientEmail,
    subject: "Appointment Cancelled - DocBook",
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
        <h2 style="color: #dc2626;">Appointment Cancelled</h2>
        <p>Dear ${patientName},</p>
        <p>Your appointment has been cancelled.</p>
        <table style="width: 100%; border-collapse: collapse; margin: 20px 0;">
          <tr><td style="padding: 8px; font-weight: bold;">Doctor:</td><td style="padding: 8px;">${doctor.name}</td></tr>
          <tr><td style="padding: 8px; font-weight: bold;">Date:</td><td style="padding: 8px;">${date}</td></tr>
          <tr><td style="padding: 8px; font-weight: bold;">Time:</td><td style="padding: 8px;">${slot}</td></tr>
        </table>
        <p style="color: #666;">You can book a new appointment anytime on DocBook.</p>
      </div>
    `
  };

  try {
    const info = await transporter.sendMail(mailOptions);
    console.log("Cancellation email sent:", info.messageId);
    return info;
  } catch (error) {
    console.error("Email send failed:", error.message);
    return null;
  }
};
