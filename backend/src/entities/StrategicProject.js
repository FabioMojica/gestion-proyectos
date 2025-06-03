import { EntitySchema } from 'typeorm';

export const StrategicProject = new EntitySchema({
  name: 'StrategicProject',
  tableName: 'strategic_projects',
  columns: {
    id: {
      type: Number,
      primary: true,
      generated: 'increment',
    },
    name: {
      type: String,
      nullable: false,
    },
    description: {
      type: String,
      nullable: true,
    },
  },
  relations: {
    program: {
      type: 'many-to-one',
      target: 'Program',
      joinColumn: { name: 'program_id' },
      nullable: false,
      onDelete: 'CASCADE',
    },
    operationalProjects: {
      type: 'one-to-many',
      target: 'OperationalProject',
      inverseSide: 'strategicProject',
      cascade: true,
    },
  },
});
