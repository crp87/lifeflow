const nodemailer = require("nodemailer");

exports.submitContactForm = async (req, res, next) => {
  try {
    const { name, email, message } = req.body;

    if (!name || !email || !message) {
      return res.status(400).json({ error: "Name, email, and message are required" });
    }

    let transporter;
    let isTestAccount = false;

    // Configure the transporter
    if (!process.env.EMAIL_USER || !process.env.EMAIL_PASS) {
      console.warn("EMAIL_USER or EMAIL_PASS not set in .env. Falling back to test Ethereal account.");
      const testAccount = await nodemailer.createTestAccount();
      isTestAccount = true;
      transporter = nodemailer.createTransport({
        host: "smtp.ethereal.email",
        port: 587,
        secure: false, // true for 465, false for other ports
        auth: {
          user: testAccount.user, // generated ethereal user
          pass: testAccount.pass, // generated ethereal password
        },
      });
    } else {
      transporter = nodemailer.createTransport({
        service: process.env.EMAIL_SERVICE || "gmail",
        auth: {
          user: process.env.EMAIL_USER,
          pass: process.env.EMAIL_PASS,
        },
      });
    }

    const mailOptions = {
      from: isTestAccount ? '"LifeFlow Test" <test@lifeflow.example>' : process.env.EMAIL_USER,
      to: isTestAccount ? '"LifeFlow Test" <test@lifeflow.example>' : process.env.EMAIL_USER, // Sending it to the admin's email
      replyTo: email,
      subject: `New Contact Form Submission from ${name}`,
      text: `You have received a new message from the contact form.\n\nName: ${name}\nEmail: ${email}\n\nMessage:\n${message}`,
      html: `
        <h3>New Contact Form Submission</h3>
        <p><strong>Name:</strong> ${name}</p>
        <p><strong>Email:</strong> ${email}</p>
        <p><strong>Message:</strong><br/>${message.replace(/\\n/g, '<br/>')}</p>
      `,
    };

    const info = await transporter.sendMail(mailOptions);

    if (isTestAccount) {
      console.log("Mock Email Sent!");
      console.log("Preview URL: %s", nodemailer.getTestMessageUrl(info));
    }

    res.status(200).json({ success: true, message: "Contact form submitted successfully!" });
  } catch (error) {
    console.error("Error sending contact email:", error);
    next(error);
  }
};
