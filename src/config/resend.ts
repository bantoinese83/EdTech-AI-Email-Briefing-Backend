import { Resend } from 'resend';
import { config } from './env.js';

export const resend = new Resend(config.resend.apiKey);
