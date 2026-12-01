const assert = require('node:assert/strict');
const { after, test } = require('node:test');
const nodemailer = require('nodemailer');

const originalCreateTransport = nodemailer.createTransport;
const originalEnv = {
  GMAIL_USER: process.env.GMAIL_USER,
  GMAIL_APP_PASSWORD: process.env.GMAIL_APP_PASSWORD,
  CONTACT_EMAIL: process.env.CONTACT_EMAIL
};
let sentMail;

process.env.GMAIL_USER = 'studio@example.com';
process.env.GMAIL_APP_PASSWORD = 'test-password';
process.env.CONTACT_EMAIL = 'inquiries@example.com';
nodemailer.createTransport = () => ({
  sendMail: async message => {
    sentMail = message;
  }
});

const { handler } = require('../netlify/functions/send-contact');

const request = (body, options = {}) => ({
  httpMethod: options.method || 'POST',
  headers: { 'content-type': 'application/json' },
  body: typeof body === 'string' ? body : JSON.stringify(body)
});

const validInquiry = {
  name: 'A. Customer',
  email: 'customer@example.com',
  phone: '+91 98765 43210',
  type: 'Residential',
  budget: '₹15–30 lakh',
  timeline: 'Within 3 months',
  details: 'We are planning a home renovation.'
};

after(() => {
  nodemailer.createTransport = originalCreateTransport;
  for (const [key, value] of Object.entries(originalEnv)) {
    if (value === undefined) delete process.env[key];
    else process.env[key] = value;
  }
});

test('sends an enquiry to the configured contact address', async () => {
  sentMail = undefined;
  const response = await handler(request(validInquiry));

  assert.equal(response.statusCode, 200);
  assert.equal(sentMail.to, 'inquiries@example.com');
  assert.equal(sentMail.replyTo, validInquiry.email);
  assert.match(sentMail.text, /We are planning a home renovation\./);
});

test('rejects invalid email addresses without sending mail', async () => {
  sentMail = undefined;
  const response = await handler(request({ ...validInquiry, email: 'not-an-email' }));

  assert.equal(response.statusCode, 400);
  assert.equal(sentMail, undefined);
});

test('rejects non-POST requests', async () => {
  const response = await handler(request(validInquiry, { method: 'GET' }));

  assert.equal(response.statusCode, 405);
  assert.equal(response.headers.Allow, 'POST');
});

test('reports missing mail configuration instead of claiming success', async () => {
  delete process.env.CONTACT_EMAIL;
  const response = await handler(request(validInquiry));

  assert.equal(response.statusCode, 500);
  assert.equal(JSON.parse(response.body).error, 'Contact form email is not configured. Please try again later.');
  process.env.CONTACT_EMAIL = 'inquiries@example.com';
});
