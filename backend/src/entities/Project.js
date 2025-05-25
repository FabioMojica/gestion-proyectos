import { EntitySchema } from 'typeorm';

export const Project = new EntitySchema({
  name: 'Project',
  tableName: 'projects',
  columns: {
    id: { type: Number, primary: true, generated: true },
    title: { type: String },
    description: { type: 'text' },
  },
  relations: {
    program: {
      type: 'many-to-one',
      target: 'Program',
      inverseSide: 'projects',
    },
  },
});
