import { AppDataSource } from '../../data-source.js';
import { OperationalProject } from '../entities/OperationalProject.js';
import { User } from '../entities/User.js';
import { ProjectResponsible } from '../entities/ProjectResponsible.js';
import { Program } from '../entities/Program.js';
import { assignResponsibles } from '../utils/assignResponsibles.js';

export const createOperationalProject = async (req, res) => {
  const queryRunner = AppDataSource.createQueryRunner();

  try {
    const { name, description,  program_id, responsibles } = req.body;

    if (!name) {
      return res.status(400).json({ message: 'Faltan datos requeridos: name es obligatorio' });
    }

    await queryRunner.connect();
    await queryRunner.startTransaction();

    const projectRepository = queryRunner.manager.getRepository(OperationalProject);
    const programRepository = queryRunner.manager.getRepository(Program);
    const userRepository = queryRunner.manager.getRepository(User);
    const responsibleRepository = queryRunner.manager.getRepository(ProjectResponsible);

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

    const newProject = projectRepository.create({
      name,
      description,
      program,
      image_url: imageUrl,
    });

    const savedProject = await projectRepository.save(newProject);

    try {
      await assignResponsibles(responsibles, savedProject.id, userRepository, responsibleRepository);
    } catch (error) {
      await queryRunner.rollbackTransaction();
      return res.status(404).json({ message: error.message });
    }

    await queryRunner.commitTransaction();
    return res.status(201).json(savedProject);

  } catch (error) {
    await queryRunner.rollbackTransaction();
    console.error('Error al crear proyecto operativo:', error);
    return res.status(500).json({ message: 'Error interno del servidor' });
  } finally {
    await queryRunner.release();
  }
};

export const getAllOperationalProjects = async (req, res) => {
  try {
    const projectRepository = AppDataSource.getRepository(OperationalProject);

    const projects = await projectRepository.find({
      relations: {
        program: true,
        projectResponsibles: {
          user: true,
        },
      },
      order: {
        created_at: 'DESC',
      },
    });

    const formattedProjects = projects.map((project) => ({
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
      program: project.program
        ? { id: project.program.id, name: project.program.name }
        : null,
    }));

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
    } catch (error) {
      return res.status(404).json({ message: error.message });
    }

    return res.status(201).json({ message: 'Responsables asignados correctamente' });
  } catch (error) {
    console.error('Error al asignar responsables:', error);
    return res.status(500).json({ message: 'Error interno del servidor' });
  }
};

export const getProjectById = async (req, res) => {
  try {
    const { id } = req.params;

    const projectRepository = AppDataSource.getRepository(OperationalProject);
    const project = await projectRepository.findOne({
      where: { id: parseInt(id) },
      relations: {
        program: true,
        projectResponsibles: {
          user: true,
        },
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
        name: r.user.name,
        email: r.user.email,
        image_url: r.user.image_url
      })),
      program: project.program
        ? { id: project.program.id, name: project.program.name }
        : null,
    };

    console.log(formattedProject);

    return res.status(200).json(formattedProject);
  } catch (error) {
    console.error('Error al obtener proyecto por ID:', error);
    return res.status(500).json({ message: 'Error interno del servidor' });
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
      project.image_url = `/uploads/${req.file.filename}`;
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

    return res.status(200).json({ message: 'Responsable eliminado correctamente' });
  } catch (error) {
    console.error('Error al eliminar responsable:', error);
    return res.status(500).json({ message: 'Error interno del servidor' });
  }
};
