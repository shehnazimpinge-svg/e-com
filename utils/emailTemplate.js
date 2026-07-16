const resetPasswordTemplate = (resetUrl) => {
  return `
  <!DOCTYPE html>
  <html>
  <head>
    <meta charset="utf-8">
    <title>Password Reset Request</title>
    <style>
      body {
        font-family: Arial, sans-serif;
        background-color: #f9f9f9;
        margin: 0;
        padding: 40px 20px;
        color: #333;
      }
      .container {
        max-width: 500px;
        margin: 0 auto;
        background-color: #ffffff;
        border: 1px solid #e0e0e0;
        border-radius: 4px;
        padding: 40px;
        text-align: center;
      }
      .title {
        font-size: 20px;
        font-weight: bold;
        margin-bottom: 15px;
        color: #333;
      }
      .text {
        font-size: 14px;
        line-height: 1.5;
        color: #555;
        margin-bottom: 30px;
      }
      .btn {
        background-color: #007bff;
        color: #ffffff;
        padding: 12px 24px;
        text-decoration: none;
        border-radius: 4px;
        font-size: 14px;
        font-weight: bold;
        display: inline-block;
        margin-bottom: 30px;
      }
      .footer-text {
        font-size: 12px;
        color: #777;
        margin-bottom: 20px;
        line-height: 1.5;
      }
      .divider {
        border-top: 1px solid #eee;
        margin: 20px 0;
      }
      .fallback-text {
        font-size: 12px;
        color: #999;
        margin-bottom: 10px;
      }
      .fallback-link {
        font-size: 12px;
        color: #007bff;
        word-break: break-all;
        text-decoration: none;
      }
    </style>
  </head>
  <body>
    <div class="container">
      <div class="title">Password Reset Request</div>
      
      <div class="text">
        You recently requested to reset your password for your account. Click the button below to reset it.
      </div>

      <a href="${resetUrl}" class="btn" style="color: #ffffff;">Reset Password</a>

      <div class="footer-text">
        If you did not request a password reset, please ignore this email or contact support if you have questions.
      </div>

      <div class="divider"></div>

      <div class="fallback-text">
        If the button doesn't work, copy and paste the following link into your browser:
      </div>
      
      <a href="${resetUrl}" class="fallback-link">${resetUrl}</a>
    </div>
  </body>
  </html>
  `;
};

module.exports = resetPasswordTemplate;
