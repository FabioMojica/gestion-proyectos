import axiosInstance from "./axios.config";

export const createOperationalProject = async (projectData) => {
  try {
    const response = await axiosInstance.post('/operational-projects/create', projectData);
    return response.data;
  } catch (error) {
    console.error('Error al crear el proyecto:', error);
    throw error;
  }
};

export const fetchAllOperationalProjects = async () => {
  try {
    const response = await axiosInstance.get('/operational-projects');
    return response.data;
  } catch (error) {
    console.error('Error al obtener los proyectos operativos:', error);
    throw error;
  }
};


export const assignProjectResponsibles = async (req, res) => {
  try {
    const { projectId } = req.params;
    const { responsibles } = req.body; 

    if (!responsibles || !Array.isArray(responsibles) || responsibles.length === 0) {
      return res.status(400).json({ message: 'Debe enviar un array de IDs de responsables' });
    }

    const projectRepository = AppDataSource.getRepository(OperationalProject);
    const responsibleRepository = AppDataSource.getRepository(ProjectResponsible);
    const userRepository = AppDataSource.getRepository('User');

    // Verificar que el proyecto exista
    const project = await projectRepository.findOneBy({ id: parseInt(projectId) });
    if (!project) {
      return res.status(404).json({ message: 'Proyecto operativo no encontrado' });
    }

    const users = await userRepository.findByIds(responsibles);
    if (users.length !== responsibles.length) {
      return res.status(404).json({ message: 'Uno o más usuarios no encontrados' });
    }

    const newResponsibles = responsibles.map(userId =>
      responsibleRepository.create({
        user: { id: userId },
        operationalProject: { id: project.id },
      })
    );

    await responsibleRepository.save(newResponsibles);

    return res.status(201).json({ message: 'Responsables asignados correctamente' });
  } catch (error) {
    console.error('Error al asignar responsables:', error);
    return res.status(500).json({ message: 'Error interno del servidor' });
  }
};
