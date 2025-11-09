/**
 * Renter Controller
 * Handles HTTP requests for renter management
 */

import { Response } from 'express';
import { AuthRequest } from '../middleware/auth';
import * as renterService from '../services/renterService';

/**
 * Get all renters
 */
export const getAllRenters = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const activeOnly = req.query.active === 'true';
    const renters = await renterService.getAllRenters(activeOnly);
    res.json(renters);
  } catch (error) {
    res.status(500).json({ error: (error as Error).message });
  }
};

/**
 * Get renter by ID
 */
export const getRenterById = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { id } = req.params;
    const renter = await renterService.getRenterById(id);
    res.json(renter);
  } catch (error) {
    res.status(404).json({ error: (error as Error).message });
  }
};

/**
 * Create new renter
 */
export const createRenter = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const renter = await renterService.createRenter(req.body);
    res.status(201).json(renter);
  } catch (error) {
    res.status(400).json({ error: (error as Error).message });
  }
};

/**
 * Update renter
 */
export const updateRenter = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { id } = req.params;
    const renter = await renterService.updateRenter(id, req.body);
    res.json(renter);
  } catch (error) {
    res.status(400).json({ error: (error as Error).message });
  }
};

/**
 * Delete renter
 */
export const deleteRenter = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { id } = req.params;
    await renterService.deleteRenter(id);
    res.status(204).send();
  } catch (error) {
    res.status(400).json({ error: (error as Error).message });
  }
};

/**
 * Get renter's current status
 */
export const getRenterStatus = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { id } = req.params;
    const status = await renterService.getRenterCurrentStatus(id);
    res.json(status);
  } catch (error) {
    res.status(404).json({ error: (error as Error).message });
  }
};
