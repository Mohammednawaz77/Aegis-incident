import { Router } from 'express';
import {
  listIncidents,
  getIncident,
  createIncident,
  updateIncident,
  addNote,
  getHistory,
} from '../controllers/incidentController';

const router = Router();

// List & Create
router.get('/', listIncidents);
router.post('/', createIncident);

// Single incident CRUD
router.get('/:id', getIncident);
router.patch('/:id', updateIncident);

// Notes & history
router.post('/:id/notes', addNote);
router.get('/:id/history', getHistory);

export default router;
