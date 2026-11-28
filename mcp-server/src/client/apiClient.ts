import axios, { AxiosInstance } from 'axios';
import dotenv from 'dotenv';
dotenv.config();

const BACKEND_URL = process.env.BACKEND_URL || 'http://localhost:4000';
const API_SECRET_KEY = process.env.API_SECRET_KEY || '';

const client: AxiosInstance = axios.create({
  baseURL: BACKEND_URL,
  timeout: 15000,
  headers: {
    'Content-Type': 'application/json',
    'X-API-Key': API_SECRET_KEY,
    'X-Performed-By': 'Claude',
  },
});

client.interceptors.response.use(
  (res) => res,
  (err) => {
    const msg = err.response?.data?.message || err.message || 'Backend request failed';
    throw new Error(msg);
  }
);

export default client;
