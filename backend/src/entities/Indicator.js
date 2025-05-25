import { EntitySchema } from 'typeorm';

export const Indicator = new EntitySchema({
  name: 'Indicator',
  tableName: 'indicators',
  columns: {
    id: { type: Number, primary: true, generated: true },
    quantity: { type: 'bigint' },
    concept: { type: 'text' },
  },
  relations: {
    objective: {
      type: 'many-to-one',
      target: 'Objective',
      inverseSide: 'indicators',
    },
  },
});
