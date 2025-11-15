import express from 'express';
import { getAllRelation, createRelation, updateRelation, deleteRelation } from '../controllers/relationController.js';

const router = express.Router();

router.get('/', getAllRelation);
router.post('/', createRelation);
router.put('/:id', updateRelation);
router.delete('/:id', deleteRelation);

export default router;
