import { EntitySchema } from 'typeorm';

export const OperationalProject = new EntitySchema({
  name: 'OperationalProject',
  tableName: 'operational_projects',
  columns: {
    id: {
      type: Number,
      primary: true,
      generated: 'increment',
    },
    created_at: {
      type: 'timestamp',
      createDate: true,
      default: () => 'NOW()',
    },
  },
  relations: {
    strategicProject: {
      type: 'many-to-one',
      target: 'StrategicProject',
      joinColumn: { name: 'strategic_project_id' },
      nullable: false,
      onDelete: 'CASCADE',
    },
    operationalRows: {
      type: 'one-to-many',
      target: 'OperationalRow',
      inverseSide: 'operationalProject',
      cascade: true,
    },
    projectResponsibles: {
      type: 'one-to-many',
      target: 'ProjectResponsible',
      inverseSide: 'operationalProject',
      cascade: true,
    },
  },
});
