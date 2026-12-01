const nodemailer = require('nodemailer');

const jsonResponse = (statusCode, body) => ({
  statusCode,
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify(body)
});

const readField = (body, name, maxLength, required = false) => {
  const value = body[name];
  if (value === undefined || value === null) {
    return required ? null : '';
  }
  if (typeof value !== 'string') return null;

  const trimmed = value.trim();
  if (trimmed.length > maxLength || (required && !trimmed)) return null;
  return trimmed;
};

exports.handler = async event => {
  if (event.httpMethod !== 'POST') {
    return {
      ...jsonResponse(405, { error: 'Method not allowed.' }),
      headers: { 'Content-Type': 'application/json', Allow: 'POST' }
    };
  }

  if (!event.headers || !/^application\/json\b/i.test(event.headers['content-type'] || event.headers['Content-Type'] || '')) {
    return jsonResponse(415, { error: 'Content-Type must be application/json.' });
  }

  const rawBody = event.isBase64Encoded
    ? Buffer.from(event.body || '', 'base64').toString('utf8')
    : event.body;
  if (typeof rawBody !== 'string' || rawBody.length > 12_000) {
    return jsonResponse(413, { error: 'Request is missing or too large.' });
  }

  let input;
  try {
    input = JSON.parse(rawBody);
  } catch {
    return jsonResponse(400, { error: 'Request body must be valid JSON.' });
  }
  if (!input || typeof input !== 'object' || Array.isArray(input)) {
    return jsonResponse(400, { error: 'Request body must be a JSON object.' });
  }

  const name = readField(input, 'name', 100, true);
  const email = readField(input, 'email', 254, true);
  const phone = readField(input, 'phone', 40);
  const type = readField(input, 'type', 80, true);
  const budget = readField(input, 'budget', 80);
  const timeline = readField(input, 'timeline', 80);
  const details = readField(input, 'details', 5000, true);
  if ([name, email, phone, type, budget, timeline, details].includes(null)) {
    return jsonResponse(400, { error: 'Please check the form fields and try again.' });
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return jsonResponse(400, { error: 'Please provide a valid email address.' });
  }

  const missingConfig = ['GMAIL_USER', 'GMAIL_APP_PASSWORD', 'CONTACT_EMAIL']
    .filter(key => !process.env[key]);
  if (missingConfig.length) {
    console.error(`Missing contact email configuration: ${missingConfig.join(', ')}`);
    return jsonResponse(500, { error: 'Contact form email is not configured. Please try again later.' });
  }

  const transporter = nodemailer.createTransport({
    service: 'gmail',
    auth: {
      user: process.env.GMAIL_USER,
      pass: process.env.GMAIL_APP_PASSWORD
    }
  });
  const text = [
    `Name: ${name}`,
    `Email: ${email}`,
    `Phone: ${phone || 'Not provided'}`,
    `Project type: ${type}`,
    `Estimated budget: ${budget || 'Not provided'}`,
    `Ideal timeline: ${timeline || 'Not provided'}`,
    '',
    'Project details:',
    details
  ].join('\n');

  try {
    await transporter.sendMail({
      from: `HTT Website <${process.env.GMAIL_USER}>`,
      to: process.env.CONTACT_EMAIL,
      replyTo: email,
      subject: 'New HTT website enquiry',
      text
    });
    return jsonResponse(200, { message: 'Enquiry sent.' });
  } catch (error) {
    console.error('Contact email delivery failed:', error.message);
    return jsonResponse(502, { error: 'We could not send your enquiry. Please try again later.' });
  }
};
