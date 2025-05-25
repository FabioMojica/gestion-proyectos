import { EntitySchema } from 'typeorm';

export const Program = new EntitySchema({
  name: 'Program',
  tableName: 'programs',
  columns: {
    id: { type: Number, primary: true, generated: true },
    title: { type: String },
    description: { type: 'text' },
  },
  relations: {
    objective: {
      type: 'many-to-one',
      target: 'Objective',
      inverseSide: 'programs',
    },
    projects: {
      type: 'one-to-many',
      target: 'Project',
      inverseSide: 'program',
      cascade: true,
    },
  },
});
