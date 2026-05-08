import nodemailer from "nodemailer";

const transporter = nodemailer.createTransport({
  service: "gmail",
  auth: {
    type:         "OAuth2",
    user:         process.env.EMAIL_USER,
    clientId:     process.env.GMAIL_CLIENT_ID,
    clientSecret: process.env.GMAIL_CLIENT_SECRET,
    refreshToken: process.env.GMAIL_REFRESH_TOKEN,
  },
});

export async function sendConfirmationEmail(to, name) {
  await transporter.sendMail({
    from:    `"Glamour Palette" <${process.env.EMAIL_USER}>`,
    to,
    subject: "Welcome to Glamour Palette!",
    html: `
      <div style="font-family:sans-serif;max-width:480px;margin:auto;background:#0a0a0a;color:#fff;padding:40px;border:1px solid #333">
        <h2 style="color:#c8102e;margin-bottom:8px">Glamour Palette</h2>
        <h3>Welcome, ${name}!</h3>
        <p style="color:#aaa;margin-top:12px">Your account has been created successfully.</p>
        <p style="color:#aaa">You can now browse our beauty products and place orders.</p>
        <a href="${process.env.NEXTAUTH_URL}/login"
           style="display:inline-block;margin-top:24px;padding:12px 28px;background:#c8102e;color:#fff;text-decoration:none;font-weight:600">
          Start Shopping
        </a>
      </div>
    `,
  });
}
