import { EntitySchema } from 'typeorm';

export const Objective = new EntitySchema({
  name: 'Objective',
  tableName: 'objectives',
  columns: {
    id: { type: Number, primary: true, generated: true },
    title: { type: String },
  },
  relations: {
    mission: {
      type: 'many-to-one',
      target: 'Mission',
      inverseSide: 'objectives',
    },
    indicators: {
      type: 'one-to-many',
      target: 'Indicator',
      inverseSide: 'objective',
      cascade: true,
    },
    programs: {
      type: 'one-to-many',
      target: 'Program',
      inverseSide: 'objective',
      cascade: true,
    },
  },
});
