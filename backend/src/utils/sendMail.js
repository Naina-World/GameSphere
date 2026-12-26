// Uses Brevo's HTTPS API when BREVO_API_KEY is set (Render's free plan blocks SMTP ports), otherwise SMTP.
// In development with neither, the mail is printed instead.
const sendMail = async ({ to, subject, text }) => {
  const { SMTP_HOST, SMTP_PORT, SMTP_USER, SMTP_PASS, MAIL_FROM, NODE_ENV } = process.env;
  const { BREVO_API_KEY } = process.env;
  if (BREVO_API_KEY) {
    const response = await fetch("https://api.brevo.com/v3/smtp/email", {
      method: "POST",
      headers: { "api-key": BREVO_API_KEY, "content-type": "application/json" },
      body: JSON.stringify({ sender: { name: "Game Sphere", email: MAIL_FROM }, to: [{ email: to }], subject, textContent: text }),
      signal: AbortSignal.timeout(10000),
    });
    if (!response.ok) throw new Error(`Brevo rejected the email (${response.status}): ${await response.text()}`);
    return;
  }
  if (!SMTP_HOST) {
    if (NODE_ENV === "production") throw new Error("SMTP_HOST is not set, so no email was sent");
    console.log(`\n--- Email to ${to}: ${subject} ---\n${text}\n---`);
    return;
  }
  const { default: nodemailer } = await import("nodemailer");
  const port = Number(SMTP_PORT) || 587;
  const transport = nodemailer.createTransport({ host: SMTP_HOST, port, secure: port === 465, auth: { user: SMTP_USER, pass: SMTP_PASS } });
  await transport.sendMail({ from: MAIL_FROM || SMTP_USER, to, subject, text });
};

export default sendMail;
