import nodemailer from 'nodemailer'

export interface EmailData {
  to: string
  subject: string
  html: string
}

// Validate email configuration
function validateEmailConfig(): { isValid: boolean; error?: string } {
  const gmailUser = process.env.GMAIL_USER
  const gmailPassword = process.env.GMAIL_APP_PASSWORD
  
  if (!gmailUser || !gmailPassword) {
    return {
      isValid: false,
      error: 'Gmail credentials not configured. Please set GMAIL_USER and GMAIL_APP_PASSWORD environment variables.'
    }
  }
  
  if (!gmailUser.includes('@gmail.com')) {
    return {
      isValid: false,
      error: 'GMAIL_USER must be a valid Gmail address'
    }
  }
  
  return { isValid: true }
}

// Create Gmail SMTP transporter
const transporter = nodemailer.createTransport({
  service: 'gmail',
  auth: {
    user: process.env.GMAIL_USER || 'revanthkumars111@gmail.com',
    pass: process.env.GMAIL_APP_PASSWORD || 'tyjb gzep kewt sjwx'
  }
})

export async function sendEmail(data: EmailData): Promise<boolean> {
  console.log('📧 Email Service Debug Info:')
  console.log('- Recipient:', data.to)
  console.log('- Subject:', data.subject)
  console.log('- Using Gmail SMTP Service')
  
  try {
    console.log('🚀 Attempting to send email via Gmail SMTP...')
    
    const mailOptions = {
      from: `Missing Person Alert <${process.env.GMAIL_USER || 'revanthkumars111@gmail.com'}>`,
      to: data.to,
      subject: data.subject,
      html: data.html
    }

    const result = await transporter.sendMail(mailOptions)
    
    console.log('✅ Email sent successfully via Gmail SMTP')
    console.log('Message ID:', result.messageId)
    return true
    
  } catch (error) {
    console.error('❌ Email service error:', error)
    console.error('Error type:', typeof error)
    console.error('Error message:', error instanceof Error ? error.message : 'Unknown error')
    return false
  }
}

export function generateSightingNotificationEmail(
  missingPersonName: string,
  sightingLocation: string,
  sightingDescription: string,
  reporterName: string,
  sightingPhotoUrl?: string,
  sightingLat?: number,
  sightingLng?: number,
  sightingTime?: string
): string {
  const coordinates = sightingLat && sightingLng ? `${sightingLat}, ${sightingLng}` : 'Coordinates not provided'
  const photoSection = sightingPhotoUrl ? `
    <div style="margin: 20px 0;">
      <h3>Sighting Photo</h3>
      <img src="${sightingPhotoUrl}" alt="Sighting Photo" style="max-width: 100%; height: auto; border-radius: 8px; box-shadow: 0 4px 6px rgba(0,0,0,0.1);" />
    </div>
  ` : '<p><em>No photo was provided with this sighting report.</em></p>'
  
  return `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="utf-8">
      <meta name="viewport" content="width=device-width, initial-scale=1.0">
      <title>Sighting Report for ${missingPersonName}</title>
      <style>
        body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
        .container { max-width: 600px; margin: 0 auto; padding: 20px; }
        .header { background-color: #dc2626; color: white; padding: 20px; text-align: center; }
        .content { padding: 20px; background-color: #f9fafb; }
        .footer { padding: 20px; text-align: center; font-size: 12px; color: #666; }
        .button { 
          display: inline-block; 
          background-color: #dc2626; 
          color: white; 
          padding: 12px 24px; 
          text-decoration: none; 
          border-radius: 6px; 
          margin: 10px 0; 
        }
        .alert { 
          background-color: #fef3c7; 
          border-left: 4px solid #f59e0b; 
          padding: 16px; 
          margin: 16px 0; 
        }
        .details { 
          background-color: #f0f9ff; 
          border: 1px solid #0ea5e9; 
          border-radius: 8px; 
          padding: 16px; 
          margin: 16px 0; 
        }
        .location-box {
          background-color: #f0fdf4;
          border: 1px solid #22c55e;
          border-radius: 8px;
          padding: 16px;
          margin: 16px 0;
        }
      </style>
    </head>
    <body>
      <div class="container">
        <div class="header">
          <h1>🚨 Sighting Report</h1>
          <p>Missing Person Alert Board</p>
        </div>
        
        <div class="content">
          <div class="alert">
            <strong>URGENT:</strong> A sighting has been reported for ${missingPersonName}
          </div>
          
          <div class="details">
            <h2>📋 Sighting Details</h2>
            <p><strong>Missing Person:</strong> ${missingPersonName}</p>
            <p><strong>Reported by:</strong> ${reporterName}</p>
            <p><strong>Report Time:</strong> ${sightingTime || new Date().toLocaleString()}</p>
          </div>
          
          <div class="location-box">
            <h3>📍 Sighting Location</h3>
            <p><strong>Address:</strong> ${sightingLocation}</p>
            <p><strong>Coordinates:</strong> ${coordinates}</p>
            <p><strong>Description:</strong> ${sightingDescription}</p>
          </div>
          
          ${photoSection}
          
          <div style="background-color: #fef2f2; border: 1px solid #fecaca; border-radius: 8px; padding: 16px; margin: 20px 0;">
            <h3>⚠️ Immediate Action Required</h3>
            <p>Please follow up on this sighting immediately:</p>
            <ul>
              <li>Contact local authorities if this is your missing family member</li>
              <li>Contact the person who reported the sighting for more details</li>
              <li>Verify the location and time of the sighting</li>
              <li>Update the status of your missing person report if found</li>
            </ul>
          </div>
          
          <a href="${process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000'}" class="button">View Full Report on Dashboard</a>
        </div>
        
        <div class="footer">
          <p>This email was sent by the Missing Person Alert Board system.</p>
          <p>Please do not reply to this email. Contact the system administrator if you have questions.</p>
        </div>
      </div>
    </body>
    </html>
  `
}

export interface ContactFormData {
  name: string
  email: string
  subject: string
  message: string
  type: string
}

export async function sendContactEmail(contactData: ContactFormData): Promise<boolean> {
  const adminEmail = process.env.ADMIN_EMAIL || 'admin@missingpersonalert.com'
  
  const emailHtml = generateContactEmail(contactData)
  
  return await sendEmail({
    to: adminEmail,
    subject: `Contact Form: ${contactData.type} - ${contactData.subject || 'No Subject'}`,
    html: emailHtml
  })
}

export function generateContactEmail(contactData: ContactFormData): string {
  const typeLabels: { [key: string]: string } = {
    'general': 'General Inquiry',
    'suggestion': 'Suggestion/Feedback',
    'update': 'Platform Update',
    'bug': 'Bug Report',
    'support': 'Technical Support',
    'partnership': 'Partnership Inquiry'
  }

  return `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="utf-8">
      <meta name="viewport" content="width=device-width, initial-scale=1.0">
      <title>Contact Form Submission</title>
      <style>
        body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
        .container { max-width: 600px; margin: 0 auto; padding: 20px; }
        .header { background-color: #2563eb; color: white; padding: 20px; text-align: center; }
        .content { padding: 20px; background-color: #f9fafb; }
        .footer { padding: 20px; text-align: center; font-size: 12px; color: #666; }
        .info-row { 
          display: flex; 
          margin-bottom: 12px; 
          padding-bottom: 8px; 
          border-bottom: 1px solid #e5e7eb; 
        }
        .info-label { 
          font-weight: bold; 
          color: #374151; 
          min-width: 120px; 
        }
        .info-value { 
          color: #6b7280; 
          flex: 1; 
        }
        .message-box { 
          background-color: white; 
          padding: 16px; 
          border-radius: 8px; 
          border-left: 4px solid #2563eb; 
          margin: 16px 0; 
        }
        .type-badge {
          display: inline-block;
          background-color: #dbeafe;
          color: #1e40af;
          padding: 4px 12px;
          border-radius: 12px;
          font-size: 12px;
          font-weight: 500;
        }
      </style>
    </head>
    <body>
      <div class="container">
        <div class="header">
          <h1>Contact Form Submission</h1>
          <p>Missing Person Alert Board</p>
        </div>
        
        <div class="content">
          <h2>Contact Details</h2>
          
          <div class="info-row">
            <span class="info-label">Name:</span>
            <span class="info-value">${contactData.name}</span>
          </div>
          
          <div class="info-row">
            <span class="info-label">Email:</span>
            <span class="info-value">${contactData.email}</span>
          </div>
          
          <div class="info-row">
            <span class="info-label">Type:</span>
            <span class="info-value">
              <span class="type-badge">${typeLabels[contactData.type] || contactData.type}</span>
            </span>
          </div>
          
          ${contactData.subject ? `
          <div class="info-row">
            <span class="info-label">Subject:</span>
            <span class="info-value">${contactData.subject}</span>
          </div>
          ` : ''}
          
          <div class="info-row">
            <span class="info-label">Submitted:</span>
            <span class="info-value">${new Date().toLocaleString()}</span>
          </div>
          
          <h3>Message</h3>
          <div class="message-box">
            ${contactData.message.replace(/\n/g, '<br>')}
          </div>
          
          <p><strong>Reply to:</strong> <a href="mailto:${contactData.email}">${contactData.email}</a></p>
        </div>
        
        <div class="footer">
          <p>This email was generated from the Missing Person Alert Board contact form.</p>
          <p>Please respond to the sender's email address above.</p>
        </div>
      </div>
    </body>
    </html>
  `
}

export function generateMissingPersonAlertEmail(
  missingPersonName: string,
  missingPersonAge: number,
  lastSeenLocation: string,
  description: string,
  familyContactName: string
): string {
  return `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="utf-8">
      <meta name="viewport" content="width=device-width, initial-scale=1.0">
      <title>Missing Person Alert: ${missingPersonName}</title>
      <style>
        body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
        .container { max-width: 600px; margin: 0 auto; padding: 20px; }
        .header { background-color: #dc2626; color: white; padding: 20px; text-align: center; }
        .content { padding: 20px; background-color: #f9fafb; }
        .footer { padding: 20px; text-align: center; font-size: 12px; color: #666; }
        .button { 
          display: inline-block; 
          background-color: #dc2626; 
          color: white; 
          padding: 12px 24px; 
          text-decoration: none; 
          border-radius: 6px; 
          margin: 10px 0; 
        }
        .alert { 
          background-color: #fee2e2; 
          border-left: 4px solid #dc2626; 
          padding: 16px; 
          margin: 16px 0; 
        }
      </style>
    </head>
    <body>
      <div class="container">
        <div class="header">
          <h1>Missing Person Alert</h1>
          <p>Help bring them home safely</p>
        </div>
        
        <div class="content">
          <div class="alert">
            <strong>MISSING PERSON ALERT:</strong> A person has gone missing in your area
          </div>
          
          <h2>Missing Person Information</h2>
          <p><strong>Name:</strong> ${missingPersonName}</p>
          <p><strong>Age:</strong> ${missingPersonAge} years old</p>
          <p><strong>Last Seen Location:</strong> ${lastSeenLocation}</p>
          <p><strong>Description:</strong> ${description}</p>
          <p><strong>Reported by:</strong> ${familyContactName}</p>
          <p><strong>Alert Time:</strong> ${new Date().toLocaleString()}</p>
          
          <p>You are receiving this alert because you are in the vicinity of where this person was last seen. Please keep an eye out and report any sightings immediately.</p>
          
          <h3>What You Can Do:</h3>
          <ul>
            <li>Share this information with others in your area</li>
            <li>Keep an eye out while you're out and about</li>
            <li>Report any sightings through our platform</li>
            <li>Contact local authorities if you have immediate information</li>
          </ul>
          
          <a href="${process.env.NEXT_PUBLIC_SITE_URL}" class="button">View Details & Report Sighting</a>
        </div>
        
        <div class="footer">
          <p>This email was sent by the Missing Person Alert Board system.</p>
          <p>You received this because you're in the area where this person was last seen.</p>
        </div>
      </div>
    </body>
    </html>
  `
}
