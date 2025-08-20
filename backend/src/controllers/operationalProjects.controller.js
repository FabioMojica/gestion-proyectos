import { AppDataSource } from '../../data-source.js';
import { OperationalProject } from '../entities/OperationalProject.js';
import { User } from '../entities/User.js';
import { ProjectResponsible } from '../entities/ProjectResponsible.js';
import { ProjectIntegration } from '../entities/ProjectIntegration.js';
import { Program } from '../entities/Program.js';
import { assignResponsibles } from '../utils/assignResponsibles.js';
import { createProjectIntegrations } from '../utils/createProjectIntegrations.js';
import { OperationalRow } from '../entities/OperationalRow.js';
import fs from 'fs';
import path from 'path';

// export const createOperationalProject = async (req, res) => {
//   const queryRunner = AppDataSource.createQueryRunner();

//   try {
//     const { name, description, program_id, responsibles } = req.body;

//     if (!name) {
//       return res.status(400).json({ message: 'Faltan datos requeridos: name es obligatorio' });
//     }

//     await queryRunner.connect();
//     await queryRunner.startTransaction();

//     const projectRepository = queryRunner.manager.getRepository(OperationalProject);
//     const programRepository = queryRunner.manager.getRepository(Program);
//     const userRepository = queryRunner.manager.getRepository(User);
//     const responsibleRepository = queryRunner.manager.getRepository(ProjectResponsible);

//     let program = null;

//     if (program_id) {
//       program = await programRepository.findOneBy({ id: parseInt(program_id) });

//       if (!program) {
//         await queryRunner.rollbackTransaction();
//         return res.status(404).json({ message: 'Programa no encontrado' });
//       }
//     }

//     let imageUrl = null;
//     if (req.file) {
//       imageUrl = `/uploads/${req.file.filename}`;
//     }

//     const newProject = projectRepository.create({
//       name,
//       description,
//       program,
//       image_url: imageUrl,
//     });

//     const savedProject = await projectRepository.save(newProject);

//     try {
//       await assignResponsibles(responsibles, savedProject.id, userRepository, responsibleRepository);
//     } catch (error) {
//       await queryRunner.rollbackTransaction();
//       return res.status(404).json({ message: error.message });
//     }

//     await queryRunner.commitTransaction();
//     return res.status(201).json(savedProject);

//   } catch (error) {
//     await queryRunner.rollbackTransaction();
//     console.error('Error al crear proyecto operativo:', error);
//     return res.status(500).json({ message: 'Error interno del servidor' });
//   } finally {
//     await queryRunner.release();
//   }
// };

/*
export const createOperationalProject = async (req, res) => {
  const queryRunner = AppDataSource.createQueryRunner();

  try {
    const { name, description, program_id, responsibles, githubProjectId, facebookProjectId } = req.body;

    if (!name) {
      return res.status(400).json({ message: 'Faltan datos requeridos: name es obligatorio' });
    }

    await queryRunner.connect();
    await queryRunner.startTransaction();

    const projectRepository = queryRunner.manager.getRepository(OperationalProject);
    const programRepository = queryRunner.manager.getRepository(Program);
    const userRepository = queryRunner.manager.getRepository(User);
    const responsibleRepository = queryRunner.manager.getRepository(ProjectResponsible);
    const integrationRepository = queryRunner.manager.getRepository(ProjectIntegration);

    let program = null;
    if (program_id) {
      program = await programRepository.findOneBy({ id: parseInt(program_id) });
      if (!program) {
        await queryRunner.rollbackTransaction();
        return res.status(404).json({ message: 'Programa no encontrado' });
      }
    }

    let imageUrl = null;
    if (req.file) {
      imageUrl = `/uploads/${req.file.filename}`;
    }

    // Crear proyecto operativo
    const newProject = projectRepository.create({
      name,
      description,
      program,
      image_url: imageUrl,
    });

    const savedProject = await projectRepository.save(newProject);

    // Asignar responsables
    if (responsibles?.length) {
      try {
        await assignResponsibles(responsibles, savedProject.id, userRepository, responsibleRepository);
      } catch (error) {
        await queryRunner.rollbackTransaction();
        return res.status(404).json({ message: error.message });
      }
    }

    // Crear integraciones opcionales si existen
    // const integrationsToCreate = [];

    // if (githubProjectId) {
    //   integrationsToCreate.push(
    //     integrationRepository.create({
    //       platform: 'github',
    //       url: githubProjectId, 
    //       project: savedProject,
    //     })
    //   );
    // }

    // if (facebookProjectId) {
    //   integrationsToCreate.push(
    //     integrationRepository.create({
    //       platform: 'facebook',
    //       url: facebookProjectId,
    //       project: savedProject,
    //     })
    //   );
    // }

    // if (integrationsToCreate.length) {
    //   await integrationRepository.save(integrationsToCreate);
    // }

    // Crear integraciones opcionales si existen
const integrationsToCreate = [];

const { integrations } = req.body; // integrations viene del frontend

if (integrations && typeof integrations === 'object') {
  Object.entries(integrations).forEach(([platform, data]) => {
    if (data?.id) {
      integrationsToCreate.push(
        integrationRepository.create({
          platform,
          url: data.id,       // id enviado desde frontend
          name: data.name || '', // nombre enviado desde frontend
          project: savedProject,
        })
      );
    }
  });
}

if (integrationsToCreate.length) {
  await integrationRepository.save(integrationsToCreate);
}


    await queryRunner.commitTransaction();

    const projectWithIntegrations = await projectRepository.findOne({
      where: { id: savedProject.id },
      relations: ['integrations', 'program', 'projectResponsibles'],
    });

    return res.status(201).json(projectWithIntegrations);

  } catch (error) {
    await queryRunner.rollbackTransaction();
    console.error('Error al crear proyecto operativo:', error);
    return res.status(500).json({ message: 'Error interno del servidor' });
  } finally {
    await queryRunner.release();
  }
};
*/

export const createOperationalProject = async (req, res) => {
  const queryRunner = AppDataSource.createQueryRunner();

  try {
    const { name, description, program_id, responsibles, integrations } = req.body;

    if (!name) {
      return res.status(400).json({ message: "Faltan datos requeridos: name es obligatorio" });
    }

    await queryRunner.connect();
    await queryRunner.startTransaction();

    const projectRepository = queryRunner.manager.getRepository(OperationalProject);
    const programRepository = queryRunner.manager.getRepository(Program);
    const userRepository = queryRunner.manager.getRepository(User);
    const responsibleRepository = queryRunner.manager.getRepository(ProjectResponsible);
    const integrationRepository = queryRunner.manager.getRepository(ProjectIntegration);

    // Verificar programa
    let program = null;
    if (program_id) {
      program = await programRepository.findOneBy({ id: parseInt(program_id) });
      if (!program) {
        await queryRunner.rollbackTransaction();
        return res.status(404).json({ message: "Programa no encontrado" });
      }
    }

    // Imagen opcional
    let imageUrl = null;
    if (req.file) {
      imageUrl = `/uploads/${req.file.filename}`;
    }

    // Crear proyecto operativo
    const newProject = projectRepository.create({
      name,
      description,
      program,
      image_url: imageUrl,
    });

    const savedProject = await projectRepository.save(newProject);

    // Asignar responsables
    if (responsibles?.length) {
      try {
        await assignResponsibles(responsibles, savedProject.id, userRepository, responsibleRepository);
      } catch (error) {
        await queryRunner.rollbackTransaction();
        return res.status(404).json({ message: error.message });
      }
    }

    // ✅ Llamada al servicio de integraciones
    await createProjectIntegrations(integrations, savedProject, integrationRepository);

    // Confirmar transacción
    await queryRunner.commitTransaction();

    const projectWithIntegrations = await projectRepository.findOne({
      where: { id: savedProject.id },
      relations: ["integrations", "program", "projectResponsibles"],
    });

    return res.status(201).json(projectWithIntegrations);

  } catch (error) {
    await queryRunner.rollbackTransaction();
    console.error("Error al crear proyecto operativo:", error);
    return res.status(500).json({ message: "Error interno del servidor" });
  } finally {
    await queryRunner.release();
  }
};



export const getAllOperationalProjects = async (req, res) => {
  try {
    const { role, id: userId } = req.user;
    const projectRepository = AppDataSource.getRepository(OperationalProject);

    let projects;

    if (role === 'admin') {
      projects = await projectRepository.find({
        relations: {
          program: {
            objective: {
              strategicPlan: true,
            },
          },
          projectResponsibles: {
            user: true,
          },
          integrations: true,
        },
        order: { created_at: 'DESC' },
      });
    } else {
      // Usuario no admin: obtener solo proyectos donde sea responsable
      projects = await projectRepository
        .createQueryBuilder('project')
        .leftJoinAndSelect('project.program', 'program')
        .leftJoinAndSelect('program.objective', 'objective')
        .leftJoinAndSelect('objective.strategicPlan', 'strategicPlan')
        .leftJoinAndSelect('project.projectResponsibles', 'projectResponsibles')
        .leftJoinAndSelect('projectResponsibles.user', 'user')
        .where(qb => {
          const subQuery = qb.subQuery()
            .select('pr.operational_project_id')
            .from('project_responsibles', 'pr')
            .where('pr.user_id = :userId')
            .getQuery();
          return 'project.id IN ' + subQuery;
        })
        .setParameter('userId', userId)
        .orderBy('project.created_at', 'DESC')
        .getMany();
    }

    // const formattedProjects = projects.map((project) => ({
    //   id: project.id,
    //   name: project.name,
    //   description: project.description,
    //   createdAt: project.created_at,
    //   updatedAt: project.updated_at,
    //   image: project.image_url,
    //   responsables: project.projectResponsibles.map((r) => ({
    //     id: r.user.id,
    //     name: r.user.name,
    //     email: r.user.email,
    //   })),
    //   program: project.program ? {
    //     id: project.program.id,
    //     name: project.program.description,
    //     objective: project.program.objective ? {
    //       id: project.program.objective.id,
    //       title: project.program.objective.title,
    //       strategicPlan: project.program.objective.strategicPlan ? {
    //         id: project.program.objective.strategicPlan.id,
    //         year: project.program.objective.strategicPlan.year,
    //         mission: project.program.objective.strategicPlan.mission,
    //       } : null,
    //     } : null,
    //   } : null,
    // }));
    const formattedProjects = projects.map((project) => {
      const base = {
        id: project.id,
        name: project.name,
        description: project.description,
        createdAt: project.created_at,
        updatedAt: project.updated_at,
        image: project.image_url,
        responsables: project.projectResponsibles.map((r) => ({
          id: r.user.id,
          name: r.user.name,
          email: r.user.email,
        })),
        program: project.program ? {
          id: project.program.id,
          name: project.program.description,
          objective: project.program.objective ? {
            id: project.program.objective.id,
            title: project.program.objective.title,
            strategicPlan: project.program.objective.strategicPlan ? {
              id: project.program.objective.strategicPlan.id,
              year: project.program.objective.strategicPlan.year,
              mission: project.program.objective.strategicPlan.mission,
            } : null,
          } : null,
        } : null,
      };

      if (role === "admin") {
        base.integrations = project.integrations.map((i) => ({
          id: i.id,
          platform: i.platform,
          name: i.name,
          url: i.url,
        }));
      }

      return base;
    });


    res.status(200).json(formattedProjects);
  } catch (error) {
    console.error('Error al obtener proyectos operativos:', error);
    res.status(500).json({ message: 'Error al obtener los proyectos operativos' });
  }
};

export const assignProjectResponsibles = async (req, res) => {
  try {
    const { projectId } = req.params;
    const { responsibles } = req.body;

    if (!Array.isArray(responsibles) || responsibles.length === 0) {
      return res.status(400).json({ message: 'Debe enviar un array de IDs de responsables' });
    }

    const projectRepository = AppDataSource.getRepository(OperationalProject);
    const project = await projectRepository.findOneBy({ id: parseInt(projectId) });

    if (!project) {
      return res.status(404).json({ message: 'Proyecto operativo no encontrado' });
    }

    const userRepository = AppDataSource.getRepository('User');
    const responsibleRepository = AppDataSource.getRepository(ProjectResponsible);

    try {
      await assignResponsibles(responsibles, project.id, userRepository, responsibleRepository);

      project.updated_at = new Date();
      await projectRepository.save(project);

    } catch (error) {
      return res.status(404).json({ message: error.message });
    }

    return res.status(201).json({ message: 'Responsables asignados correctamente' });
  } catch (error) {
    console.error('Error al asignar responsables:', error);
    return res.status(500).json({ message: 'Error interno del servidor' });
  }
};

// export const getProjectById = async (req, res) => {
//   try {
//     const { id } = req.params;

//     const projectRepository = AppDataSource.getRepository(OperationalProject);
//     const project = await projectRepository.findOne({
//       where: { id: parseInt(id) },
//       relations: {
//         program: true,
//         projectResponsibles: {
//           user: true,
//         },
//       },
//     });

//     if (!project) {
//       return res.status(404).json({ message: 'Proyecto no encontrado' });
//     }

//     const formattedProject = {
//       id: project.id,
//       name: project.name,
//       description: project.description,
//       created_at: project.created_at,
//       updated_at: project.updated_at,
//       image_url: project.image_url,
//       projectResponsibles: project.projectResponsibles.map((r) => ({
//         id: r.user.id,
//         name: r.user.name,
//         email: r.user.email,
//         image_url: r.user.image_url,
//         state: r.user.state,
//       })),
//       program: project.program
//         ? { id: project.program.id, name: project.program.name }
//         : null,
//     };

//     console.log(formattedProject);

//     return res.status(200).json(formattedProject);
//   } catch (error) {
//     console.error('Error al obtener proyecto por ID:', error);
//     return res.status(500).json({ message: 'Error interno del servidor' });
//   }
// };

export const getProjectById = async (req, res) => {
  try {
    const { id } = req.params;

    const projectRepository = AppDataSource.getRepository(OperationalProject);
    const project = await projectRepository.findOne({
      where: { id: parseInt(id) },
      relations: {
        program: {
          objective: {
            strategicPlan: true,
          },
        },
        projectResponsibles: {
          user: true,
        },
        integrations: true
      },
    });

    if (!project) {
      return res.status(404).json({ message: 'Proyecto no encontrado' });
    }

    const formattedProject = {
      id: project.id,
      name: project.name,
      description: project.description,
      created_at: project.created_at,
      updated_at: project.updated_at,
      image_url: project.image_url,
      projectResponsibles: project.projectResponsibles.map((r) => ({
        id: r.user.id,
        firstName: r.user.firstName,
        lastName: r.user.lastName,
        email: r.user.email,
        image_url: r.user.image_url,
        state: r.user.state,
      })),
      program: project.program
        ? {
          id: project.program.id,
          description: project.program.description,
          objective: project.program.objective
            ? {
              id: project.program.objective.id,
              title: project.program.objective.title,
              strategicPlan: project.program.objective.strategicPlan
                ? {
                  id: project.program.objective.strategicPlan.id,
                  year: project.program.objective.strategicPlan.year,
                  mission: project.program.objective.strategicPlan.mission,
                }
                : null,
            }
            : null,
        }
        : null,
      integrations: project.integrations.map((i) => ({
        id: i.id,
        name: i.name,
        platform: i.platform,
        url: i.url,
      })),
    };

    return res.status(200).json(formattedProject);
  } catch (error) {
    console.error('Error al obtener proyecto por ID:', error);
    return res.status(500).json({ message: 'Error interno del servidor' });
  }
};

export const deleteProjectById = async (req, res) => {
  const { id } = req.params;

  try {
    const projectRepo = AppDataSource.getRepository(OperationalProject);

    const project = await projectRepo.findOne({ where: { id: Number(id) } });

    if (!project) {
      return res.status(404).json({ message: 'Proyecto operativo no encontrado' });
    }

    await projectRepo.remove(project);

    return res.json({ message: 'Proyecto operativo eliminado correctamente' });
  } catch (error) {
    console.error('Error eliminando proyecto operativo:', error);
    return res.status(500).json({ message: 'Error al eliminar el proyecto operativo' });
  }
};

export const updateOperationalProject = async (req, res) => {
  const queryRunner = AppDataSource.createQueryRunner();

  try {
    const { id } = req.params;
    const { name, description, program_id, responsibles } = req.body;

    await queryRunner.connect();
    await queryRunner.startTransaction();

    const projectRepository = queryRunner.manager.getRepository(OperationalProject);
    const programRepository = queryRunner.manager.getRepository(Program);
    const userRepository = queryRunner.manager.getRepository(User);
    const responsibleRepository = queryRunner.manager.getRepository(ProjectResponsible);

    const project = await projectRepository.findOne({
      where: { id: parseInt(id) },
      relations: ['projectResponsibles'],
    });

    if (!project) {
      await queryRunner.rollbackTransaction();
      return res.status(404).json({ message: 'Proyecto no encontrado' });
    }

    let program = null;

    if (program_id) {
      program = await programRepository.findOneBy({ id: parseInt(program_id) });

      if (!program) {
        await queryRunner.rollbackTransaction();
        return res.status(404).json({ message: 'Programa no encontrado' });
      }
    }

    if (req.file) {
      // Eliminar imagen anterior si existe
      if (project.image_url) {
        const oldImage = project.image_url.startsWith('/uploads/')
          ? project.image_url.slice(9)
          : project.image_url;
        const oldPath = path.join('uploads', oldImage);
        fs.unlink(oldPath, (err) => {
          if (err) console.error('No se pudo eliminar imagen antigua:', err.message, oldPath);
        });
      }
      project.image_url = `/uploads/${req.file.filename}`;
    } else if (req.body.image_url === '' || req.body.image_url === null) {
      // Borrar imagen si se manda vacío o null
      if (project.image_url) {
        const oldImage = project.image_url.startsWith('/uploads/')
          ? project.image_url.slice(9)
          : project.image_url;
        const oldPath = path.join('uploads', oldImage);
        fs.unlink(oldPath, (err) => {
          if (err) console.error('No se pudo eliminar imagen antigua:', err.message, oldPath);
        });
      }
      project.image_url = null;
    }


    project.name = name || project.name;
    project.description = description || project.description;
    project.program = program || project.program;

    const updatedProject = await projectRepository.save(project);

    if (Array.isArray(responsibles)) {
      // Borrar responsables anteriores
      await responsibleRepository.delete({ operationalProject: { id: project.id } });

      // Asignar nuevos responsables
      try {
        await assignResponsibles(responsibles, project.id, userRepository, responsibleRepository);
      } catch (error) {
        await queryRunner.rollbackTransaction();
        return res.status(404).json({ message: error.message });
      }
    }

    await queryRunner.commitTransaction();
    return res.status(200).json(updatedProject);
  } catch (error) {
    await queryRunner.rollbackTransaction();
    console.error('Error al actualizar el proyecto:', error);
    return res.status(500).json({ message: 'Error interno del servidor' });
  } finally {
    await queryRunner.release();
  }
};


export const removeProjectResponsible = async (req, res) => {
  try {
    const { projectId, responsibleId } = req.params;

    const responsibleRepository = AppDataSource.getRepository(ProjectResponsible);

    const projectResponsible = await responsibleRepository.findOne({
      where: {
        operationalProject: { id: parseInt(projectId) },
        user: { id: parseInt(responsibleId) },
      },
      relations: ['operationalProject', 'user'],
    });

    if (!projectResponsible) {
      return res.status(404).json({ message: 'Responsable no encontrado para el proyecto' });
    }

    await responsibleRepository.remove(projectResponsible);

    const projectRepository = AppDataSource.getRepository(OperationalProject);
    const project = await projectRepository.findOneBy({ id: parseInt(projectId) });
    if (project) {
      project.updated_at = new Date();
      await projectRepository.save(project);
    }

    return res.status(200).json({ message: 'Responsable eliminado correctamente' });
  } catch (error) {
    console.error('Error al eliminar responsable:', error);
    return res.status(500).json({ message: 'Error interno del servidor' });
  }
};

export const getOperationalProjectRows = async (req, res) => {
  try {
    const { id } = req.params;

    const rowRepository = AppDataSource.getRepository(OperationalRow);

    const rows = await rowRepository.find({
      where: {
        operationalProject: { id: parseInt(id) }
      },
      order: {
        id: 'ASC'
      }
    });

    return res.status(200).json(rows);
  } catch (error) {
    console.error('Error al obtener filas operativas del proyecto:', error);
    return res.status(500).json({ message: 'Error al obtener las filas operativas del proyecto' });
  }
};

export const saveOperationalRowsOfProject = async (req, res) => {
  const queryRunner = AppDataSource.createQueryRunner();

  try {
    const { id: projectId } = req.params;
    const { create = [], update = [], delete: deleteIds = [] } = req.body;

    await queryRunner.connect();
    await queryRunner.startTransaction();

    const rowRepository = queryRunner.manager.getRepository(OperationalRow);
    const projectRepository = queryRunner.manager.getRepository(OperationalProject);

    const project = await projectRepository.findOneBy({ id: parseInt(projectId) });
    if (!project) {
      await queryRunner.rollbackTransaction();
      return res.status(404).json({ message: 'Proyecto operativo no encontrado' });
    }

    // Eliminar filas
    if (deleteIds.length > 0) {
      await rowRepository.delete(deleteIds);
    }

    // Actualizar filas
    for (const rowData of update) {
      const existingRow = await rowRepository.findOneBy({ id: rowData.id });
      if (!existingRow) {
        await queryRunner.rollbackTransaction();
        return res.status(404).json({ message: `Fila con id ${rowData.id} no encontrada` });
      }

      existingRow.objective = rowData.objective;
      existingRow.indicator_amount = rowData.indicator_amount;
      existingRow.indicator_concept = rowData.indicator_concept;
      existingRow.team = rowData.team;
      existingRow.resources = rowData.resources;
      existingRow.budget_amount = rowData.budget_amount;
      existingRow.budget_description = rowData.budget_description;
      existingRow.period_start = rowData.period_start;
      existingRow.period_end = rowData.period_end;

      await rowRepository.save(existingRow);
    }

    for (const rowData of create) {
      const newRow = rowRepository.create({
        objective: rowData.objective,
        indicator_amount: rowData.indicator_amount,
        indicator_concept: rowData.indicator_concept,
        team: rowData.team,
        resources: rowData.resources,
        budget_amount: rowData.budget_amount,
        budget_description: rowData.budget_description,
        period_start: rowData.period_start,
        period_end: rowData.period_end,
        operationalProject: project,
      });
      await rowRepository.save(newRow);
    }

    await queryRunner.commitTransaction();

    const savedRows = await rowRepository.find({
      where: { operationalProject: { id: parseInt(projectId) } },
    });

    return res.status(200).json(savedRows);
  } catch (error) {
    await queryRunner.rollbackTransaction();
    console.error('Error al guardar filas operativas:', error);
    return res.status(500).json({ message: 'Error interno del servidor' });
  } finally {
    await queryRunner.release();
  }
};

export const deleteOperationalPlanning = async (req, res) => {
  const { id } = req.params;
  const queryRunner = AppDataSource.createQueryRunner();

  try {
    await queryRunner.connect();
    await queryRunner.startTransaction();

    const projectRepository = queryRunner.manager.getRepository(OperationalProject);
    const rowRepository = queryRunner.manager.getRepository(OperationalRow);

    const project = await projectRepository.findOneBy({ id: parseInt(id) });

    if (!project) {
      await queryRunner.rollbackTransaction();
      return res.status(404).json({ message: 'Proyecto operativo no encontrado' });
    }

    // Buscar todas las filas asociadas
    const rowsToDelete = await rowRepository.find({
      where: { operationalProject: { id: parseInt(id) } },
    });

    if (rowsToDelete.length === 0) {
      await queryRunner.rollbackTransaction();
      return res.status(400).json({ message: 'El proyecto no tiene filas operativas registradas' });
    }

    // Eliminar todas las filas operativas asociadas
    await rowRepository.remove(rowsToDelete);

    await queryRunner.commitTransaction();
    return res.status(200).json({ message: 'Planificación operativa eliminada correctamente' });
  } catch (error) {
    await queryRunner.rollbackTransaction();
    console.error('Error al eliminar planificación operativa:', error);
    return res.status(500).json({ message: 'Error al eliminar la planificación operativa' });
  } finally {
    await queryRunner.release();
  }
};

