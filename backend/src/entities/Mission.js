import { EntitySchema } from 'typeorm';

export const Mission = new EntitySchema({
  name: 'Mission',
  tableName: 'missions',
  columns: {
    id: { type: Number, primary: true, generated: true },
    description: { type: 'text' },
  },
  relations: {
    plan: {
      type: 'one-to-one',
      target: 'StrategicPlan',
      inverseSide: 'mission',
    },
    objectives: {
      type: 'one-to-many',
      target: 'Objective',
      inverseSide: 'mission',
      cascade: true,
    },
  },
});
