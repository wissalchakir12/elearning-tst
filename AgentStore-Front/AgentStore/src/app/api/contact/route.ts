import { NextRequest, NextResponse } from 'next/server';
import nodemailer from 'nodemailer';
import DOMPurify from 'isomorphic-dompurify';
import { contactFormLimiter } from '@/lib/rate-limit';

interface ContactFormData {
  firstName: string;
  lastName: string;
  company: string;
  email: string;
  phone: string;
  expertise: string;
  message: string;
}

// Email validation regex
const EMAIL_REGEX = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;

// Sanitize and validate string input
function sanitizeString(input: string, maxLength: number): string {
  return DOMPurify.sanitize(input.trim().substring(0, maxLength), {
    ALLOWED_TAGS: [],
    ALLOWED_ATTR: [],
  });
}

export async function POST(request: NextRequest) {
  try {
    // Rate limiting: 5 requests per minute per IP
    const identifier = request.headers.get('x-forwarded-for') || 
                       request.headers.get('x-real-ip') || 
                       'anonymous';
    
    try {
      await contactFormLimiter.check(5, identifier);
    } catch {
      return NextResponse.json(
        { error: 'Too many requests. Please try again later.' },
        { status: 429 }
      );
    }

    const rawData = await request.json();

    // Validate required fields
    if (!rawData.firstName || !rawData.lastName || !rawData.email || 
        !rawData.company || !rawData.expertise || !rawData.message) {
      return NextResponse.json(
        { error: 'Missing required fields' },
        { status: 400 }
      );
    }

    // Sanitize all inputs
    const data: ContactFormData = {
      firstName: sanitizeString(rawData.firstName, 100),
      lastName: sanitizeString(rawData.lastName, 100),
      company: sanitizeString(rawData.company, 200),
      email: sanitizeString(rawData.email, 200),
      phone: rawData.phone ? sanitizeString(rawData.phone, 50) : '',
      expertise: sanitizeString(rawData.expertise, 100),
      message: sanitizeString(rawData.message, 5000),
    };

    // Validate email format
    if (!EMAIL_REGEX.test(data.email)) {
      return NextResponse.json(
        { error: 'Invalid email address' },
        { status: 400 }
      );
    }

    // Validate message length (prevent spam)
    if (data.message.length < 10) {
      return NextResponse.json(
        { error: 'Message too short. Please provide more details.' },
        { status: 400 }
      );
    }

    // Create email transporter
    // Using Gmail as an example - configure with environment variables
    const transporter = nodemailer.createTransport({
      service: 'gmail',
      auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASSWORD,
      },
    });

    // Email content
    const emailHtml = `
      <!DOCTYPE html>
      <html>
      <head>
        <style>
          body {
            font-family: Arial, sans-serif;
            line-height: 1.6;
            color: #333;
          }
          .container {
            max-width: 600px;
            margin: 0 auto;
            padding: 20px;
          }
          .header {
            background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
            color: white;
            padding: 30px;
            border-radius: 10px 10px 0 0;
          }
          .content {
            background: #f9fafb;
            padding: 30px;
            border: 1px solid #e5e7eb;
            border-top: none;
          }
          .field {
            margin-bottom: 20px;
          }
          .field-label {
            font-weight: bold;
            color: #4b5563;
            margin-bottom: 5px;
          }
          .field-value {
            color: #1f2937;
          }
          .message-box {
            background: white;
            padding: 15px;
            border-radius: 5px;
            border-left: 4px solid #667eea;
            margin-top: 10px;
          }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="header">
            <h1 style="margin: 0;">New Contact Form Submission</h1>
            <p style="margin: 10px 0 0 0; opacity: 0.9;">From TalentPerformer Expert Contact</p>
          </div>
          <div class="content">
            <div class="field">
              <div class="field-label">Name:</div>
              <div class="field-value">${data.firstName} ${data.lastName}</div>
            </div>
            
            <div class="field">
              <div class="field-label">Company:</div>
              <div class="field-value">${data.company}</div>
            </div>
            
            <div class="field">
              <div class="field-label">Email:</div>
              <div class="field-value"><a href="mailto:${data.email}">${data.email}</a></div>
            </div>
            
            ${data.phone ? `
            <div class="field">
              <div class="field-label">Phone:</div>
              <div class="field-value">${data.phone}</div>
            </div>
            ` : ''}
            
            <div class="field">
              <div class="field-label">Area of Interest:</div>
              <div class="field-value">${data.expertise}</div>
            </div>
            
            <div class="field">
              <div class="field-label">Message:</div>
              <div class="message-box">
                ${data.message}
              </div>
            </div>
            
            <hr style="border: none; border-top: 1px solid #e5e7eb; margin: 20px 0;">
            
            <p style="font-size: 12px; color: #6b7280;">
              This email was sent from the TalentPerformer contact form on ${new Date().toLocaleString('en-US', { 
                dateStyle: 'full', 
                timeStyle: 'short' 
              })}
            </p>
          </div>
        </div>
      </body>
      </html>
    `;

    // Send email
    await transporter.sendMail({
      from: process.env.EMAIL_USER,
      to: 'yassine.mestari@gmail.com',
      replyTo: data.email,
      subject: `New Expert Contact: ${data.expertise} - ${data.firstName} ${data.lastName}`,
      html: emailHtml,
      text: `
New Contact Form Submission from TalentPerformer

Name: ${data.firstName} ${data.lastName}
Company: ${data.company}
Email: ${data.email}
${data.phone ? `Phone: ${data.phone}` : ''}
Area of Interest: ${data.expertise}

Message:
${data.message}
      `.trim(),
    });

    return NextResponse.json(
      { message: 'Email sent successfully' },
      { status: 200 }
    );
  } catch (error) {
    console.error('Error sending email:', error);
    return NextResponse.json(
      { error: 'Failed to send email. Please try again later.' },
      { status: 500 }
    );
  }
}
