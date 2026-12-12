const nodemailer = require('nodemailer');

// Create transporter
const createTransporter = () => {
  return nodemailer.createTransport({
    service: 'gmail', // Use Gmail service directly
    auth: {
      user: process.env.GMAIL_USER || process.env.EMAIL_USER,
      pass: process.env.GMAIL_APP_PASSWORD || process.env.EMAIL_PASS
    },
    debug: true, // Enable debug logging
    logger: true // Enable logger
  });
};

// Send email function
const sendEmail = async (options) => {
  try {
    console.log('📧 Attempting to send email to:', options.email);
    console.log('📧 Using Gmail user:', process.env.GMAIL_USER);
    
    const transporter = createTransporter();
    
    const mailOptions = {
      from: `"GreenCart" <${process.env.GMAIL_USER}>`, // Better from format
      to: options.email,
      subject: options.subject,
      text: options.message,
      html: options.html
    };

    console.log('📧 Mail options:', {
      from: mailOptions.from,
      to: mailOptions.to,
      subject: mailOptions.subject
    });

    const info = await transporter.sendMail(mailOptions);
    console.log('✅ Email sent successfully!');
    console.log('📧 Message ID:', info.messageId);
    console.log('📧 Response:', info.response);
    return { success: true, messageId: info.messageId };
  } catch (error) {
    console.error('❌ Email sending failed:', error);
    throw new Error('Email could not be sent');
  }
};

// Send password recovery email
const sendPasswordRecoveryEmail = async (email, password) => {
  const subject = 'GreenCart - Password Recovery';
  const message = `
Hello,

You requested to recover your password for your GreenCart farmer account.

Your current password is: ${password}

For security reasons, we recommend changing your password after logging in.

If you did not request this password recovery, please contact our support team immediately.

Best regards,
GreenCart Team
  `;

  const html = `
    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px;">
      <div style="background-color: #4CAF50; color: white; padding: 20px; text-align: center; border-radius: 8px 8px 0 0;">
        <h1 style="margin: 0;">🌱 GreenCart</h1>
        <h2 style="margin: 10px 0 0 0;">Password Recovery</h2>
      </div>
      
      <div style="background-color: #f9f9f9; padding: 30px; border-radius: 0 0 8px 8px; border: 1px solid #ddd;">
        <p style="font-size: 16px; line-height: 1.6; color: #333;">Hello,</p>
        
        <p style="font-size: 16px; line-height: 1.6; color: #333;">
          You requested to recover your password for your GreenCart farmer account.
        </p>
        
        <div style="background-color: #fff; padding: 20px; border-radius: 5px; border-left: 4px solid #4CAF50; margin: 20px 0;">
          <p style="margin: 0; font-size: 16px; color: #333;">
            <strong>Your current password is:</strong>
          </p>
          <p style="font-size: 18px; font-weight: bold; color: #4CAF50; margin: 10px 0; font-family: monospace; background-color: #f0f0f0; padding: 10px; border-radius: 3px;">
            ${password}
          </p>
        </div>
        
        <p style="font-size: 14px; line-height: 1.6; color: #666; background-color: #fff3cd; padding: 15px; border-radius: 5px; border-left: 4px solid #ffc107;">
          <strong>⚠️ Security Notice:</strong> For security reasons, we recommend changing your password after logging in.
        </p>
        
        <p style="font-size: 14px; line-height: 1.6; color: #666;">
          If you did not request this password recovery, please contact our support team immediately.
        </p>
        
        <div style="text-align: center; margin-top: 30px;">
          <p style="font-size: 14px; color: #888;">
            Best regards,<br>
            <strong>GreenCart Team</strong>
          </p>
        </div>
      </div>
    </div>
  `;

  return await sendEmail({
    email,
    subject,
    message,
    html
  });
};

// Send new temporary password email
const sendNewPasswordEmail = async (email, name, tempPassword) => {
  const transporter = createTransporter();
  
  const mailOptions = {
    from: process.env.GMAIL_USER,
    to: email,
    subject: ' Your New GreenCart Password',
    html: `
      <!DOCTYPE html>
      <html>
      <head>
        <style>
          body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
          .container { max-width: 600px; margin: 0 auto; padding: 20px; }
          .header { background-color: #27ae60; color: white; padding: 20px; text-align: center; border-radius: 5px 5px 0 0; }
          .content { background-color: #f9f9f9; padding: 30px; border-radius: 0 0 5px 5px; }
          .password-box { background-color: #fff; border: 2px solid #27ae60; padding: 20px; margin: 20px 0; text-align: center; border-radius: 5px; }
          .password { font-size: 24px; font-weight: bold; color: #27ae60; letter-spacing: 2px; }
          .warning { background-color: #fff3cd; border: 1px solid #ffeaa7; padding: 15px; margin: 20px 0; border-radius: 5px; }
          .footer { margin-top: 20px; padding-top: 20px; border-top: 1px solid #ddd; color: #7f8c8d; font-size: 12px; }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="header">
            <h1> GreenCart Password Reset</h1>
          </div>
          <div class="content">
            <h2>Hello ${name}!</h2>
            <p>We received a request to reset your password. Your new temporary password is:</p>
            
            <div class="password-box">
              <div class="password">${tempPassword}</div>
            </div>
            
            <div class="warning">
              <strong> Important Security Notice:</strong>
              <ul>
                <li>This is a temporary password generated for security</li>
                <li>Please log in and change this password immediately</li>
                <li>Do not share this password with anyone</li>
                <li>This password will work until you change it</li>
              </ul>
            </div>
            
            <p><strong>How to change your password:</strong></p>
            <ol>
              <li>Log in to GreenCart using the temporary password above</li>
              <li>Go to your profile settings</li>
              <li>Change your password to something secure and memorable</li>
            </ol>
            
            <p>If you didn't request this password reset, please contact our support team immediately.</p>
            
            <p>Happy shopping with GreenCart! </p>
          </div>
          <div class="footer">
            <p>This email was sent from GreenCart password reset system on ${new Date().toLocaleString()}</p>
            <p>If you have any questions, please contact our support team.</p>
          </div>
        </div>
      </body>
      </html>
    `,
    text: `
      GreenCart Password Reset
      ========================
      
      Hello ${name}!
      
      Your new temporary password is: ${tempPassword}
      
      IMPORTANT: Please log in and change this password immediately for security.
      
      If you didn't request this, please contact support.
      
      Sent on: ${new Date().toLocaleString()}
    `
  };

  return transporter.sendMail(mailOptions);
};

module.exports = {
  sendPasswordRecoveryEmail,
  sendNewPasswordEmail
};
