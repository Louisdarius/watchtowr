import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import * as nodemailer from 'nodemailer';

@Injectable()
export class MailerService {
  constructor(private readonly configService: ConfigService) {}

  async autoEmail(email: string, subject: string, output: string) {
    let transporter = nodemailer.createTransport({
      service: 'gmail',
      auth: {
        user: this.configService.get('mailerEmail'),
        pass: this.configService.get('mailerPassword'),
      },
    });

    let mailOptions = {
      from: `"Task" <${this.configService.get('mailerEmail')}>`,
      to: email,
      subject: subject,
      html: output,
    };

    try {
      const info = await transporter.sendMail(mailOptions);
    } catch (err) {
      console.error('Error sending email:', err);
    }
  }
}
