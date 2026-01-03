import nodemailer, { type Transporter } from 'nodemailer';
import { SM_HOST, SM_PORT, SM_PASS, SM_USER } from '@src/lib/config';

export const transporter: Transporter = nodemailer.createTransport({
    host: SM_HOST,
    port: SM_PORT,
    secure: false,
    auth: {
        user: SM_USER,
        pass: SM_PASS,
    },
});

export * from './templates/sign-in.template';
export * from './templates/otp.template';
export * from './templates/welcome.template';
export * from './templates/credentials.template';
