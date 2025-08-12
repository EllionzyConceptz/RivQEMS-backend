import axios from 'axios';
import { config } from '../config/env.js';

const client = axios.create({
  baseURL: 'https://api.paystack.co',
  headers: { Authorization: `Bearer ${config.paystackSecretKey}` }
});

export const initializeTransaction = async (data) => {
  const res = await client.post('/transaction/initialize', data);
  return res.data;
};

export const verifyTransaction = async (reference) => {
  const res = await client.get(`/transaction/verify/${reference}`);
  return res.data;
};