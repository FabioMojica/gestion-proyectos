import { EntitySchema } from "typeorm";

export const StrategicPlan = new EntitySchema({
  name: 'StrategicPlan',
  tableName: 'strategic_plans',
  columns: {
    id: { type: Number, primary: true, generated: true },
    year: { type: Number, unique: true },
  },
  relations: {
    mission: {
      type: 'one-to-one',
      target: 'Mission',
      joinColumn: true,
      cascade: true,
      inverseSide: 'plan',
    },
  },
});
