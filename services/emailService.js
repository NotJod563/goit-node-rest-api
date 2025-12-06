import nodemailer from "nodemailer";

const { UKR_NET_USER, UKR_NET_PASS, BASE_URL } = process.env;

const transporter = nodemailer.createTransport({
  host: "smtp.ukr.net",
  port: 465,
  secure: true,
  auth: {
    user: UKR_NET_USER,
    pass: UKR_NET_PASS,
  },
});

export const sendVerificationEmail = async (email, verificationToken) => {
  const verifyLink = `${BASE_URL}/api/auth/verify/${verificationToken}`;

  const mailOptions = {
    from: UKR_NET_USER,
    to: email,
    subject: "Email verification",
    text: `Please verify your email by following this link: ${verifyLink}`,
    html: `<p>Please verify your email by following this link:</p>
           <p><a href="${verifyLink}">${verifyLink}</a></p>`,
  };

  await transporter.sendMail(mailOptions);
};
