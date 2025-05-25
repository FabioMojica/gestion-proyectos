import { AppDataSource } from "../../data-source";
import { StrategicPlan } from "../entities/StrategicPlan";


export const createStrategicPlan = async (req, res) => {
  try {
    const repo = AppDataSource.getRepository(StrategicPlan);
    const plan = repo.create(req.body);
    const result = await repo.save(plan);
    res.status(201).json(result);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};
