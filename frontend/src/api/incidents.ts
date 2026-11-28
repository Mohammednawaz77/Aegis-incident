import axios from 'axios';
import type { ListResponse, SingleResponse } from '../types/incident';

const rawBaseUrl = import.meta.env.VITE_API_URL || 'http://localhost:4000';
const BASE_URL = /^https?:\/\//i.test(rawBaseUrl) ? rawBaseUrl : `https://${rawBaseUrl}`;
const API_KEY = import.meta.env.VITE_API_KEY || 'change-me-to-a-random-32-char-secret';

const api = axios.create({
  baseURL: BASE_URL,
  headers: { 'X-API-Key': API_KEY, 'Content-Type': 'application/json' },
});

export const listIncidents = (params?: Record<string, string | number>) =>
  api.get<ListResponse>('/api/incidents', { params }).then((r) => r.data);

export const getIncident = (id: string) =>
  api.get<SingleResponse>(`/api/incidents/${id}`).then((r) => r.data);

export const createIncident = (body: Record<string, unknown>) =>
  api.post<SingleResponse>('/api/incidents', body).then((r) => r.data);

export const updateIncident = (id: string, body: Record<string, unknown>) =>
  api.patch<SingleResponse>(`/api/incidents/${id}`, body, {
    headers: { 'X-Performed-By': 'Dashboard User' },
  }).then((r) => r.data);

export const addNote = (id: string, author: string, content: string) =>
  api.post<SingleResponse>(`/api/incidents/${id}/notes`, { author, content }).then((r) => r.data);
