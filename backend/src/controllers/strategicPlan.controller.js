import { AppDataSource } from '../../data-source.js';
import { StrategicPlan } from '../entities/StrategicPlan.js';
import { OperationalProject } from '../entities/OperationalProject.js';
import { Objective } from '../entities/Objetive.js';
import { Indicator } from '../entities/Indicator.js';
import { Program } from '../entities/Program.js';

export const getAllStrategicPlans = async (req, res) => {
  try {
    const repo = AppDataSource.getRepository(StrategicPlan);
    const plans = await repo.find({
      select: {
        id: true,
        year: true,
      },
      order: {
        year: 'ASC',
      },
    });
    res.json(plans);
  } catch (error) {
    res.status(500).json({ message: 'Error obteniendo planes estratégicos', error });
  }
};

// export const createStrategicPlan = async (req, res) => {
//   try {
//     const { year } = req.params;
//     const { mission, objectives } = req.body;

//     const plan = await AppDataSource.manager.save(StrategicPlan, {
//       year: parseInt(year),
//       mission: mission,
//     });

//     if (Array.isArray(objectives)) {
//       for (const objective of objectives) {
//         const savedObjective = await AppDataSource.manager.save(Objective, {
//           title: objective.objectiveTitle,
//           strategicPlan: plan,
//         });

//         if (Array.isArray(objective.indicators)) {
//           for (const indicador of objective.indicators) {
//             await AppDataSource.manager.save(Indicator, {
//               concept: indicador.concept,
//               amount: indicador.amount,
//               objective: savedObjective,
//             });
//           }
//         }

//         if (Array.isArray(objective.programs)) {
//           for (const program of objective.programs) {
//             const savedProgram = await AppDataSource.manager.save(Program, {
//               description: program.programDescription,
//               objective: savedObjective,
//             });

//             if (Array.isArray(program.operationalProjects)) {
//               for (const project of program.operationalProjects) {
//                 const projectToAssign = await AppDataSource.manager.findOne(OperationalProject, {
//                   where: { id: project.id },
//                 });

//                 if (projectToAssign) {
//                   projectToAssign.program = savedProgram;
//                   //await AppDataSource.manager.save(projectToAssign);
//                   await AppDataSource.manager.save(OperationalProject, projectToAssign);
//                 } else {
//                   console.warn(`⚠️ Proyecto con ID ${project.id} no encontrado`);
//                 }
//               }
//             }
//           }
//         }
//       }
//     }

//     return res.status(201).json({ message: "Plan estratégico creado correctamente" });
//   } catch (error) {
//     console.error("Error al crear el plan estratégico:", error);
//     return res.status(500).json({ message: "Error interno del servidor" });
//   }
// };

export const getStrategicPlanByYear = async (req, res) => {
  try {
    const year = parseInt(req.params.year);
    if (isNaN(year)) {
      return res.status(400).json({ message: 'Año inválido' });
    }

    const repo = AppDataSource.getRepository(StrategicPlan);
    const plan = await repo.createQueryBuilder('plan')
      .leftJoinAndSelect('plan.objectives', 'objective')
      .leftJoinAndSelect('objective.indicators', 'indicator')
      .leftJoinAndSelect('objective.programs', 'program')
      .leftJoinAndSelect('program.operationalProjects', 'operationalProject')
      .leftJoinAndSelect('operationalProject.operationalRows', 'operationalRow')
      .leftJoinAndSelect('operationalProject.projectResponsibles', 'projectResponsible')
      .where('plan.year = :year', { year })
      .getOne();

    if (!plan) {
      return res.status(404).json({ message: 'No se encontró plan estratégico para ese año' });
    }

    plan.objectives.forEach(objetivo => {
      objetivo.programs.forEach(programa => {
        console.log(programa)
        programa.operationalProjects = programa.operationalProjects.map(proyecto => ({
          id: proyecto.id,
          name: proyecto.name,
          description: proyecto.description,
          image_url: proyecto.image_url,
        }));
      });
    });

    res.json(plan);

  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Error obteniendo el plan estratégico para ese año', error });
  }
};

// export const updateStrategicPlan = async (req, res) => {
//   try {
//     const year = parseInt(req.params.year);
//     if (isNaN(year)) {
//       return res.status(400).json({ message: 'Año inválido' });
//     }
//     const { mission, objectives } = req.body;

//     const repo = AppDataSource.getRepository(StrategicPlan);
//     let plan = await repo.findOne({
//       where: { year },
//       relations: [
//         'objectives',
//         'objectives.indicators',
//         'objectives.programs',
//         'objectives.programs.operationalProjects',
//       ],
//     });

//     if (!plan) {
//       // Crear plan nuevo con objeto plano y guardarlo
//       plan = await repo.save({ year, mission });
//     } else {
//       // Actualizar misión y guardar
//       plan.mission = mission;
//       await repo.save(plan);
//     }

//     // IDs de objetivos entrantes para control de eliminación
//     const incomingObjectiveIds = (objectives || []).map(o => o.id).filter(Boolean);

//     // Eliminar objetivos no presentes en la nueva lista
//     if (plan.objectives) {
//       for (const oldObjective of plan.objectives) {
//         if (!incomingObjectiveIds.includes(oldObjective.id)) {
//           await AppDataSource.getRepository(Objective).delete(oldObjective.id);
//         }
//       }
//     }

//     for (const objData of (objectives || [])) {
//       const objectiveRepo = AppDataSource.getRepository(Objective);
//       const indicatorRepo = AppDataSource.getRepository(Indicator);
//       const programRepo = AppDataSource.getRepository(Program);
//       const projectRepo = AppDataSource.getRepository(OperationalProject);

//       let objective;

//       if (objData.id) {
//         objective = await objectiveRepo.findOne({
//           where: { id: objData.id },
//           relations: ['indicators', 'programs', 'programs.operationalProjects'],
//         });
//       }

//       if (!objective) {
//         // Crear nuevo objetivo usando objeto plano
//         objective = await objectiveRepo.save({
//           title: objData.objectiveTitle,
//           strategicPlan: plan,
//         });
//       } else {
//         // Actualizar título y guardar
//         objective.title = objData.objectiveTitle;
//         objective = await objectiveRepo.save(objective);
//       }

//       // Eliminar indicadores viejos
//       if (objective.indicators && objective.indicators.length > 0) {
//         for (const oldInd of objective.indicators) {
//           await indicatorRepo.delete(oldInd.id);
//         }
//       }

//       // Crear indicadores nuevos
//       for (const indData of (objData.indicators || [])) {
//         await indicatorRepo.save({
//           concept: indData.concept,
//           amount: indData.amount,
//           objective: objective,
//         });
//       }

//       // Manejar programas
//       const incomingProgramIds = (objData.programs || []).map(p => p.id).filter(Boolean);

//       if (objective.programs) {
//         for (const oldProg of objective.programs) {
//           if (!incomingProgramIds.includes(oldProg.id)) {
//             await programRepo.delete(oldProg.id);
//           }
//         }
//       }

//       for (const progData of (objData.programs || [])) {
//         let program;

//         if (progData.id) {
//           program = await programRepo.findOne({
//             where: { id: progData.id },
//             relations: ['operationalProjects'],
//           });
//         }

//         if (!program) {
//           // Crear nuevo programa con objeto plano
//           program = await programRepo.save({
//             description: progData.programDescription,
//             objective: objective,
//           });
//         } else {
//           // Actualizar descripción y guardar
//           program.description = progData.programDescription;
//           program = await programRepo.save(program);
//         }

//         // Manejar proyectos operativos
//         const incomingProjectIds = (progData.operationalProjects || []).map(p => p.id).filter(Boolean);

//         if (program.operationalProjects) {
//           for (const oldProj of program.operationalProjects) {
//             if (!incomingProjectIds.includes(oldProj.id)) {
//               oldProj.program = null;
//               await projectRepo.save(oldProj);
//             }
//           }
//         }

//         for (const projData of (progData.operationalProjects || [])) {
//           const project = await projectRepo.findOne({ where: { id: projData.id } });
//           if (project) {
//             project.program = program;
//             await projectRepo.save(project);
//           } else {
//             console.warn(`Proyecto con ID ${projData.id} no encontrado`);
//           }
//         }
//       }
//     }

//     return res.status(200).json({ message: 'Plan estratégico actualizado correctamente' });
//   } catch (error) {
//     console.error('Error al actualizar plan estratégico:', error);
//     return res.status(500).json({ message: 'Error interno del servidor' });
//   }
// };

export const updateStrategicPlan = async (req, res) => {
  try {
    const year = parseInt(req.params.year);
    if (isNaN(year)) {
      return res.status(400).json({ message: 'Año inválido' });
    }
    const { mission, objectives } = req.body;

    const repo = AppDataSource.getRepository(StrategicPlan);
    let plan = await repo.findOne({
      where: { year },
      relations: [
        'objectives',
        'objectives.indicators',
        'objectives.programs',
        'objectives.programs.operationalProjects',
      ],
    });

    if (!plan) {
      plan = await repo.save({ year, mission });
    } else {
      plan.mission = mission;
      await repo.save(plan);
    }

    const incomingObjectiveIds = (objectives || []).map(o => o.id).filter(Boolean);

    if (plan.objectives) {
      for (const oldObjective of plan.objectives) {
        if (!incomingObjectiveIds.includes(oldObjective.id)) {
          await AppDataSource.getRepository(Objective).delete(oldObjective.id);
        }
      }
    }

    for (const objData of (objectives || [])) {
      const objectiveRepo = AppDataSource.getRepository(Objective);
      const indicatorRepo = AppDataSource.getRepository(Indicator);
      const programRepo = AppDataSource.getRepository(Program);
      const projectRepo = AppDataSource.getRepository(OperationalProject);

      let objective;

      if (objData.id) {
        objective = await objectiveRepo.findOne({
          where: { id: objData.id },
          relations: ['indicators', 'programs', 'programs.operationalProjects'],
        });
      }

      if (!objective) {
        objective = await objectiveRepo.save({
          title: objData.objectiveTitle,
          strategicPlan: plan,
        });
      } else {
        objective.title = objData.objectiveTitle;
        objective = await objectiveRepo.save(objective);
      }

      if (objective.indicators && objective.indicators.length > 0) {
        for (const oldInd of objective.indicators) {
          await indicatorRepo.delete(oldInd.id);
        }
      }

      for (const indData of (objData.indicators || [])) {
        await indicatorRepo.save({
          concept: indData.concept,
          amount: indData.amount,
          objective: objective,
        });
      }

      const incomingProgramIds = (objData.programs || []).map(p => p.id).filter(Boolean);

      if (objective.programs) {
        for (const oldProg of objective.programs) {
          if (!incomingProgramIds.includes(oldProg.id)) {
            await programRepo.delete(oldProg.id);
          }
        }
      }

      for (const progData of (objData.programs || [])) {
        let program;

        if (progData.id) {
          program = await programRepo.findOne({
            where: { id: progData.id },
            relations: ['operationalProjects'],
          });
        }

        if (!program) {
          program = await programRepo.save({
            description: progData.programDescription,
            objective: objective,
          });
        } else {
          program.description = progData.programDescription;
          program = await programRepo.save(program);
        }

        const incomingProjectIds = (progData.operationalProjects || []).map(p => p.id).filter(Boolean);

        if (program.operationalProjects) {
          for (const oldProj of program.operationalProjects) {
            if (!incomingProjectIds.includes(oldProj.id)) {
              oldProj.program = null;
              await projectRepo.save(oldProj);
            }
          }
        }

        for (const projData of (progData.operationalProjects || [])) {
          const project = await projectRepo.findOne({
            where: { id: projData.id },
            relations: ['program'],
          });

          if (project) {
            if (project.program && project.program.id !== program.id) {
              // Error: proyecto ya asignado a otro programa
              return res.status(400).json({
                message: 'El proyecto ya está asignado a un programa diferente.',
                projectName: project.name || project.title || 'Nombre no disponible',
                assignedProgramName: project.program.description || project.program.name || 'Nombre programa no disponible',
                year: year,
              });
            }

            project.program = program;
            await projectRepo.save(project);
          } else {
            console.warn(`Proyecto con ID ${projData.id} no encontrado`);
          }
        }
      }
    }

    return res.status(200).json({ message: 'Plan estratégico actualizado correctamente' });
  } catch (error) {
    console.error('Error al actualizar plan estratégico:', error);
    return res.status(500).json({ message: 'Error interno del servidor' });
  }
};



export const deleteStrategicPlanByYear = async (req, res) => {
  const { year } = req.params;

  try {
    const plan = await AppDataSource.getRepository(StrategicPlan).findOne({
      where: { year: parseInt(year) },
      relations: {
        objectives: {
          programs: {
            operationalProjects: true,
          },
        },
      },
    });

    if (!plan) {
      return res.status(404).json({ message: 'Plan estratégico no encontrado' });
    }

    // Recorremos los programas y desvinculamos los proyectos operativos
    for (const objective of plan.objectives || []) {
      for (const program of objective.programs || []) {
        for (const project of program.operationalProjects || []) {
          project.program = null;
          await AppDataSource.manager.save(OperationalProject, project);
        }
      }
    }

    await AppDataSource.getRepository(StrategicPlan).remove(plan);

    return res.status(200).json({ message: 'Plan estratégico eliminado exitosamente' });
  } catch (error) {
    console.error('Error al eliminar el plan estratégico:', error);
    return res.status(500).json({ message: 'Error interno del servidor' });
  }
};


export const deleteStrategicPlan = async (req, res) => {
  try {
    const { id } = req.params;
    const repo = AppDataSource.getRepository(StrategicPlan);
    const result = await repo.delete(id);
    if (result.affected === 0) return res.status(404).json({ message: 'No se puedo eliminar el plan estratégico, no fué encontrado' });
    res.json({ message: 'Strategic plan deleted' });
  } catch (error) {
    res.status(500).json({ message: 'Error al eliminar el plan estratégico', error });
  }
};

