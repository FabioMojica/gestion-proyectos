import { AppDataSource } from '../../data-source.js';
import { Mission } from '../entities/Mission.js';

export const createMission = async (req, res) => {
  try {
    const repo = AppDataSource.getRepository(Mission);
    const mission = repo.create(req.body);
    const result = await repo.save(mission);
    res.status(201).json(result);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};
