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

export const createStrategicPlan = async (req, res) => {
  try {
    const { year } = req.params;
    const { mission, objectives } = req.body;

    const plan = await AppDataSource.manager.save(StrategicPlan, {
      year: parseInt(year),
      mission: mission,
    });

    if (Array.isArray(objectives)) {
      for (const objective of objectives) {
        const savedObjective = await AppDataSource.manager.save(Objective, {
          title: objective.objectiveTitle,
          strategicPlan: plan,
        });

        if (Array.isArray(objective.indicators)) {
          for (const indicador of objective.indicators) {
            await AppDataSource.manager.save(Indicator, {
              concept: indicador.concept,
              amount: indicador.amount,
              objective: savedObjective,
            });
          }
        }

        if (Array.isArray(objective.programs)) {
          for (const program of objective.programs) {
            const savedProgram = await AppDataSource.manager.save(Program, {
              description: program.programDescription,
              objective: savedObjective,
            });

            if (Array.isArray(program.operationalProjects)) {
              for (const project of program.operationalProjects) {
                const projectToAssign = await AppDataSource.manager.findOne(OperationalProject, {
                  where: { id: project.id },
                });

                if (projectToAssign) {
                  projectToAssign.program = savedProgram;
                  //await AppDataSource.manager.save(projectToAssign);
                  await AppDataSource.manager.save(OperationalProject, projectToAssign);
                } else {
                  console.warn(`⚠️ Proyecto con ID ${project.id} no encontrado`);
                }
              }
            }
          }
        }
      }
    }

    return res.status(201).json({ message: "Plan estratégico creado correctamente" });
  } catch (error) {
    console.error("Error al crear el plan estratégico:", error);
    return res.status(500).json({ message: "Error interno del servidor" });
  }
};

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




export const updateStrategicPlan = async (req, res) => {
  try {
    const { year } = req.params;
    const { misionTexto, objetivos } = req.body;

    console.log(objetivos)

    const manager = AppDataSource.manager;

    // Buscar el plan por año con todas las relaciones necesarias
    const existingPlan = await manager.findOne(StrategicPlan, {
      where: { year: parseInt(year) },
      relations: {
        objectives: {
          indicators: true,
          programs: {
            operationalProjects: true,
          },
        },
      },
    });

    if (!existingPlan) {
      return res.status(404).json({ message: `No se encontró plan estratégico para el año ${year}` });
    }

    // Actualizar misión si cambia
    if (misionTexto !== undefined && misionTexto !== existingPlan.mission) {
      existingPlan.mission = misionTexto;
      await manager.save(existingPlan);
    }

    // Para simplificar, usar IDs para comparaciones y manejo
    const existingObjectives = existingPlan.objectives || [];

    // Map de objetivos existentes por id
    const existingObjectivesMap = new Map(existingObjectives.map(o => [o.id, o]));

    // IDs de objetivos recibidos
    const receivedObjectiveIds = objetivos?.map(o => o.id).filter(Boolean) || [];

    // Eliminar objetivos que no están en el payload
    for (const obj of existingObjectives) {
      if (!receivedObjectiveIds.includes(obj.id)) {
        await manager.remove(Objective, obj);
      }
    }

    // Procesar cada objetivo recibido
    for (const objetivoPayload of objetivos || []) {
      let objetivo;

      if (objetivoPayload.id && existingObjectivesMap.has(objetivoPayload.id)) {
        // Actualizar objetivo existente
        objetivo = existingObjectivesMap.get(objetivoPayload.id);
        if (objetivo.title !== objetivoPayload.objetivoTexto) {
          objetivo.title = objetivoPayload.objetivoTexto;
          await manager.save(objetivo);
        }
      } else {
        // Crear nuevo objetivo
        objetivo = manager.create(Objective, {
          title: objetivoPayload.objetivoTexto,
          strategicPlan: existingPlan,
        });
        await manager.save(objetivo);
      }

      // INDICADORES
      const existingIndicators = objetivo.indicators || [];
      const existingIndicatorsMap = new Map(existingIndicators.map(i => [i.id, i]));
      const receivedIndicatorIds = objetivoPayload.indicadores?.map(i => i.id).filter(Boolean) || [];

      // Eliminar indicadores no recibidos
      for (const indicator of existingIndicators) {
        if (!receivedIndicatorIds.includes(indicator.id)) {
          await manager.remove(Indicator, indicator);
        }
      }

      // Actualizar o crear indicadores
      for (const indicadorPayload of objetivoPayload.indicadores || []) {
        if (indicadorPayload.id && existingIndicatorsMap.has(indicadorPayload.id)) {
          const indicator = existingIndicatorsMap.get(indicadorPayload.id);
          let changed = false;
          if (indicator.concept !== indicadorPayload.concept) {
            indicator.concept = indicadorPayload.concept;
            changed = true;
          }
          if (indicator.amount !== indicadorPayload.amount) {
            indicator.amount = indicadorPayload.amount;
            changed = true;
          }
          if (changed) {
            await manager.save(indicator);
          }
        } else {
          const newIndicator = manager.create(Indicator, {
            concept: indicadorPayload.concept,
            amount: indicadorPayload.amount,
            objective: objetivo,
          });
          await manager.save(newIndicator);
        }
      }

      // PROGRAMAS
      const existingPrograms = objetivo.programs || [];
      const existingProgramsMap = new Map(existingPrograms.map(p => [p.id, p]));
      const receivedProgramIds = objetivoPayload.programas?.map(p => p.id).filter(Boolean) || [];

      // Eliminar programas no recibidos
      for (const program of existingPrograms) {
        if (!receivedProgramIds.includes(program.id)) {
          await manager.remove(Program, program);
        }
      }

      // Procesar cada programa
      for (const programaPayload of objetivoPayload.programas || []) {
        let program;

        if (programaPayload.id && existingProgramsMap.has(programaPayload.id)) {
          program = existingProgramsMap.get(programaPayload.id);
          if (program.description !== programaPayload.programaTexto) {
            program.description = programaPayload.programaTexto;
            await manager.save(program);
          }
        } else {
          program = manager.create(Program, {
            description: programaPayload.programaTexto,
            objective: objetivo,
          });
          await manager.save(program);
        }

        // PROYECTOS OPERATIVOS (operationalProjects)
        const existingProjects = program.operationalProjects || [];
        const existingProjectsMap = new Map(existingProjects.map(p => [p.id, p]));
        // Aquí depende cómo mandas la data: si el frontend manda "projects" o "operationalProjects"
        const receivedProjects = programaPayload.operationalProjects || programaPayload.projects || [];
        const receivedProjectIds = receivedProjects.map(p => p.id).filter(Boolean);

        // Eliminar proyectos no recibidos
        for (const project of existingProjects) {
          if (!receivedProjectIds.includes(project.id)) {
            await manager.remove(OperationalProject, project);
          }
        }

        // Actualizar o crear proyectos
        for (const projectPayload of receivedProjects) {
          if (projectPayload.id && existingProjectsMap.has(projectPayload.id)) {
            const project = existingProjectsMap.get(projectPayload.id);
            let changed = false;
            if (project.nombre !== projectPayload.nombre) {
              project.nombre = projectPayload.nombre;
              changed = true;
            }
            if (project.descripcion !== projectPayload.descripcion) {
              project.descripcion = projectPayload.descripcion;
              changed = true;
            }
            if (changed) {
              await manager.save(project);
            }
          } else {
            const newProject = manager.create(OperationalProject, {
              nombre: projectPayload.nombre,
              descripcion: projectPayload.descripcion,
              program: program,
            });
            await manager.save(newProject);
          }
        }
      }
    }

    return res.json({ message: "Plan estratégico actualizado correctamente" });
  } catch (error) {
    console.error("Error al actualizar el plan estratégico:", error);
    return res.status(500).json({ message: "Error interno del servidor", error });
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

export const createObjective = async (req, res) => {
  try {
    const { title, strategicPlanId } = req.body;
    const repo = AppDataSource.getRepository(Objective);
    const objective = repo.create({
      title,
      strategicPlan: { id: strategicPlanId },
    });
    await repo.save(objective);
    res.status(201).json(objective);
  } catch (error) {
    res.status(500).json({ message: 'Error creating objective', error });
  }
};

export const getObjectives = async (req, res) => {
  try {
    const repo = AppDataSource.getRepository(Objective);
    const objectives = await repo.find({ relations: ['strategicPlan'] });
    res.json(objectives);
  } catch (error) {
    res.status(500).json({ message: 'Error fetching objectives', error });
  }
};

export const updateObjective = async (req, res) => {
  try {
    const { id } = req.params;
    const { title } = req.body;
    const repo = AppDataSource.getRepository(Objective);
    const objective = await repo.findOneBy({ id: parseInt(id) });
    if (!objective) return res.status(404).json({ message: 'Not found' });
    objective.title = title ?? objective.title;
    await repo.save(objective);
    res.json(objective);
  } catch (error) {
    res.status(500).json({ message: 'Error updating objective', error });
  }
};

export const deleteObjective = async (req, res) => {
  try {
    const { id } = req.params;
    const repo = AppDataSource.getRepository(Objective);
    const result = await repo.delete(id);
    if (result.affected === 0) return res.status(404).json({ message: 'Not found' });
    res.json({ message: 'Objective deleted' });
  } catch (error) {
    res.status(500).json({ message: 'Error deleting objective', error });
  }
};

export const createIndicator = async (req, res) => {
  try {
    const { amount, concept, objectiveId } = req.body;
    const repo = AppDataSource.getRepository(Indicator);
    const indicator = repo.create({
      amount,
      concept,
      objective: { id: objectiveId },
    });
    await repo.save(indicator);
    res.status(201).json(indicator);
  } catch (error) {
    res.status(500).json({ message: 'Error creating indicator', error });
  }
};

export const getIndicators = async (req, res) => {
  try {
    const repo = AppDataSource.getRepository(Indicator);
    const indicators = await repo.find({ relations: ['objective'] });
    res.json(indicators);
  } catch (error) {
    res.status(500).json({ message: 'Error fetching indicators', error });
  }
};

export const updateIndicator = async (req, res) => {
  try {
    const { id } = req.params;
    const { amount, concept } = req.body;
    const repo = AppDataSource.getRepository(Indicator);
    const indicator = await repo.findOneBy({ id: parseInt(id) });
    if (!indicator) return res.status(404).json({ message: 'Not found' });
    indicator.amount = amount ?? indicator.amount;
    indicator.concept = concept ?? indicator.concept;
    await repo.save(indicator);
    res.json(indicator);
  } catch (error) {
    res.status(500).json({ message: 'Error updating indicator', error });
  }
};

export const deleteIndicator = async (req, res) => {
  try {
    const { id } = req.params;
    const repo = AppDataSource.getRepository(Indicator);
    const result = await repo.delete(id);
    if (result.affected === 0) return res.status(404).json({ message: 'Not found' });
    res.json({ message: 'Indicator deleted' });
  } catch (error) {
    res.status(500).json({ message: 'Error deleting indicator', error });
  }
};

export const createProgram = async (req, res) => {
  try {
    const { description, objectiveId } = req.body;
    const repo = AppDataSource.getRepository(Program);
    const program = repo.create({
      description,
      objective: { id: objectiveId },
    });
    await repo.save(program);
    res.status(201).json(program);
  } catch (error) {
    res.status(500).json({ message: 'Error creating program', error });
  }
};

export const getPrograms = async (req, res) => {
  try {
    const repo = AppDataSource.getRepository(Program);
    const programs = await repo.find({ relations: ['objective'] });
    res.json(programs);
  } catch (error) {
    res.status(500).json({ message: 'Error fetching programs', error });
  }
};

export const updateProgram = async (req, res) => {
  try {
    const { id } = req.params;
    const { description } = req.body;
    const repo = AppDataSource.getRepository(Program);
    const program = await repo.findOneBy({ id: parseInt(id) });
    if (!program) return res.status(404).json({ message: 'Not found' });
    program.description = description ?? program.description;
    await repo.save(program);
    res.json(program);
  } catch (error) { 
    res.status(500).json({ message: 'Error updating program', error });
  }
};

export const deleteProgram = async (req, res) => {
  try {
    const { id } = req.params;
    const repo = AppDataSource.getRepository(Program);
    const result = await repo.delete(id);
    if (result.affected === 0) return res.status(404).json({ message: 'Not found' });
    res.json({ message: 'Program deleted' });
  } catch (error) {
    res.status(500).json({ message: 'Error deleting program', error });
  }
};
