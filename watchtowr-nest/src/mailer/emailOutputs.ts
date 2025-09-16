import { format } from 'date-fns';
import { User } from 'src/users/entities/user.entity';

const year = format(Date.now(), 'yyyy');

export default {
  forgotPasswordEmailOutput(user: User, resetPasswordLink: string) {
    const output = `
    <html lang="en">
        <head>
            <meta charset="UTF-8">
            <meta name="viewport" content="width=device-width, initial-scale=1.0">
            <title>Password Reset</title>
            <style>
                body {
                    font-family: Arial, sans-serif;
                    background-color: #f4f4f4;
                    margin: 0;
                    padding: 20px;
                }
                .container {
                    max-width: 600px;
                    margin: auto;
                    background: white;
                    padding: 20px;
                    border-radius: 5px;
                    box-shadow: 0 2px 10px rgba(0, 0, 0, 0.1);
                }
                h1 {
                    color: #333;
                }
                p {
                    font-size: 16px;
                    line-height: 1.5;
                    color: #555;
                }
                .button {
                    display: inline-block;
                    padding: 10px 20px;
                    font-size: 16px;
                    color: white;
                    background-color: #007bff;
                    text-decoration: none;
                    border-radius: 5px;
                    margin-top: 20px;
                }
                .footer {
                    margin-top: 20px;
                    font-size: 12px;
                    color: #aaa;
                }
            </style>
        </head>
        <body>
            <div class="container">
                <h1>Password Reset Request</h1>
                <p>Hi ${user.name},</p>
                <p>We received a request to reset your password. Click the button below to set a new password:</p>
                <a href="${resetPasswordLink}" class="button">Reset Password</a>
                <p>If you did not request a password reset, please ignore this email.</p>
                <p>Thank you!</p>
                <div class="footer">
                    <p>&copy; ${year} Watchtowr Task. All rights reserved.</p>
                </div>
            </div>
        </body>
</html>
    `;

    return output;
  },

  registrationEmailOutput(user: User) {
    const output = `
    <html lang="en">
        <head>
            <meta charset="UTF-8">
            <meta name="viewport" content="width=device-width, initial-scale=1.0">
            <title>Password Reset</title>
            <style>
                body {
                    font-family: Arial, sans-serif;
                    background-color: #f4f4f4;
                    margin: 0;
                    padding: 20px;
                }
                .container {
                    max-width: 600px;
                    margin: auto;
                    background: white;
                    padding: 20px;
                    border-radius: 5px;
                    box-shadow: 0 2px 10px rgba(0, 0, 0, 0.1);
                }
                h1 {
                    color: #333;
                }
                p {
                    font-size: 16px;
                    line-height: 1.5;
                    color: #555;
                }
                .footer {
                    margin-top: 20px;
                    font-size: 12px;
                    color: #aaa;
                }
            </style>
        </head>
        <body>
            <div class="container">
                <h1>Welcome to Watchtowr Task</h1>
                <p>Hi ${user.name},</p>
                <p>Thank you for registering with us! Your account has been successfully created.</p>
                 <p>Here are your account details:</p>
                <ul>
                    <li><strong>Email:</strong> ${user.email}</li>
                    <li><strong>Password:</strong> ${user.password}</li>
                </ul>
                <p>We’re excited to have you on board. If you have any questions or need assistance, feel free to reach out to our support team.</p>
                 <p>Best regards,<br>The [Watchtowr Task Team</p>
                <div class="footer">
                    <p>&copy; ${year} Watchtowr Task. All rights reserved.</p>
                </div>
            </div>
        </body>
</html>
    `;

    return output;
  },
};
