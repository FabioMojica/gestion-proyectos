import { AppDataSource } from '../../data-source.js';
import { User } from '../entities/User.js';
import { In } from 'typeorm';
import bcrypt from 'bcryptjs';
import fs from 'fs';
import path from 'path';

export const createUser = async (req, res) => {
  try {
    const { firstName, lastName, email, password, role, state } = req.body;

    console.log(req.body)

    if (!firstName || !lastName || !email || !password || !role) {
      return res.status(400).json({ message: 'Faltan datos requeridos' });
    }

    const userRepository = AppDataSource.getRepository(User);

    const existingUser = await userRepository.findOneBy({ email });
    if (existingUser) {
      return res.status(409).json({ message: 'El correo ya está registrado' });
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    let imageUrl = null;
    if (req.file) {
      imageUrl = `/uploads/${req.file.filename}`;
    }
    const allowedStates = ['habilitado', 'deshabilitado', 'eliminado'];

    const validatedState = allowedStates.includes(state) ? state : 'deshabilitado';

    const newUser = userRepository.create({
      firstName,
      lastName,
      email,
      password: hashedPassword,
      role,
      state: validatedState,
      image_url: imageUrl,
    });

    const savedUser = await userRepository.save(newUser);

    const { password: _, ...userWithoutPassword } = savedUser;

    return res.status(201).json(userWithoutPassword);
  } catch (error) {
    console.error('Error al crear usuario:', error);
    return res.status(500).json({ message: 'Error interno del servidor' });
  }
};

export const getAllUsers = async (req, res) => {
  try {
    const userRepository = AppDataSource.getRepository(User);

    const query = userRepository
      .createQueryBuilder('user')
      .leftJoin('user.projectResponsibles', 'pr')
      .select([
        'user.id',
        'user.firstName',
        'user.lastName',
        'user.email',
        'user.role',
        'user.state',
        'user.image_url',
        'user.created_at',
        'user.updated_at',
      ])
      .addSelect('COUNT(pr.id)', 'project_count')
      .groupBy('user.id')
      .addGroupBy('user.firstName')
      .addGroupBy('user.lastName')
      .addGroupBy('user.email')
      .addGroupBy('user.role')
      .addGroupBy('user.state')
      .addGroupBy('user.image_url')
      .addGroupBy('user.created_at')
      .addGroupBy('user.updated_at');

    const rawUsers = await query.getRawMany();

    const users = rawUsers.map((u) => ({
      id: u.user_id,
      firstName: u.user_firstName,
      lastName: u.user_lastName,
      email: u.user_email,
      role: u.user_role,
      state: u.user_state,
      image_url: u.user_image_url,
      created_at: u.user_created_at,
      updated_at: u.user_updated_at,
      projectCount: parseInt(u.project_count, 10) || 0,
    }));

    return res.json(users);
  } catch (error) {
    console.error('Error al obtener todos los usuarios con proyectos:', error);
    return res.status(500).json({ message: 'Error interno del servidor' });
  }
};


export const getUserByEmail = async (req, res) => {
  try {
    const { email } = req.params;

    if (!email) {
      return res.status(400).json({ message: 'Falta el parámetro email' });
    }

    const decodedEmail = decodeURIComponent(email);

    const userRepository = AppDataSource.getRepository(User);

    // Buscar usuario junto con los proyectos donde es responsable
    const user = await userRepository.findOne({
      where: {
        email: decodedEmail,
        role: In(['coordinator', 'admin']),
      },
      relations: {
        projectResponsibles: {
          operationalProject: true,  // traer datos del proyecto relacionado
        },
      },
    });

    if (!user) {
      return res.status(404).json({ message: 'Usuario no encontrado' });
    }

    const { password, id, projectResponsibles, ...userData } = user;

    // Extraer solo los proyectos asignados del arreglo projectResponsibles
    const assignedProjects = projectResponsibles.map(pr => {
      const { id, ...projectData } = pr.operationalProject;
      return projectData;
    });

    return res.json({
      ...userData,
      projects: assignedProjects,
    });

  } catch (error) {
    console.error('Error al obtener el usuario por email:', error);
    return res.status(500).json({ message: 'Error interno del servidor' });
  }
};

export const updateUser = async (req, res) => {
  try {
    const { email } = req.params;
    const {
      firstName,
      lastName,
      role,
      state,
      email: newEmail,
      password,
      image_url,
    } = req.body;

    const userRepository = AppDataSource.getRepository(User);
    const user = await userRepository.findOneBy({ email });

    if (!user) {
      return res.status(404).json({ message: 'Usuario no encontrado' });
    }

    let sessionShouldInvalidate = false; // <-- 🔥 flag para saber si invalidar sesión

    // Validar cambio de email si hay uno nuevo
    if (newEmail && newEmail !== email) {
      const existingEmailUser = await userRepository.findOneBy({ email: newEmail });
      if (existingEmailUser) {
        return res.status(400).json({ message: 'El email ya está en uso por otro usuario' });
      }
      user.email = newEmail;
      sessionShouldInvalidate = true; // <-- ✅ cambio crítico
    }

    // Actualizar campos
    if (firstName !== undefined) user.firstName = firstName;
    if (lastName !== undefined) user.lastName = lastName;

    if (role !== undefined && role !== user.role) {
      user.role = role;
      sessionShouldInvalidate = true; // <-- ✅ cambio crítico
    }

    if (state && ['habilitado', 'deshabilitado', 'eliminado'].includes(state)) {
      if (state !== user.state) {
        user.state = state;
        sessionShouldInvalidate = true; // <-- ✅ cambio crítico
      }
    }

    if (password && password.trim() !== '') {
      const salt = await bcrypt.genSalt(10);
      user.password = await bcrypt.hash(password, salt);
      sessionShouldInvalidate = true; // <-- ✅ cambio crítico
    }

    // Manejo imagen (opcional)
    if (req.file) {
      if (user.image_url) {
        const oldImage = user.image_url.startsWith('/uploads/')
          ? user.image_url.slice(9)
          : user.image_url;

        const oldPath = path.join('uploads', oldImage);
        fs.unlink(oldPath, (err) => {
          if (err) console.error('No se pudo eliminar imagen antigua:', err.message, oldPath);
        });
      }
      user.image_url = `/uploads/${req.file.filename}`;
    } else if (image_url === '') {
      if (user.image_url) {
        const oldImage = user.image_url.startsWith('/uploads/')
          ? user.image_url.slice(9)
          : user.image_url;

        const oldPath = path.join('uploads', oldImage);
        fs.unlink(oldPath, (err) => {
          if (err) console.error('No se pudo eliminar imagen antigua:', err.message, oldPath);
        });
      }
      user.image_url = null;
    }

    // 🚨 Si se modificó algo crítico, invalidamos la sesión
    if (sessionShouldInvalidate) {
      user.session_version += 1;
    }

    const updatedUser = await userRepository.save(user);
    const { password: _, ...userWithoutPassword } = updatedUser;

    return res.json(userWithoutPassword);

  } catch (error) {
    console.error('Error actualizando usuario:', error);
    return res.status(500).json({ message: 'Error del servidor' });
  }
};


// export const updateUser = async (req, res) => {
//   try {
//     const { email } = req.params;
//     const {
//       firstName,
//       lastName,
//       role,
//       state,
//       email: newEmail,
//       password,
//       image_url, 
//     } = req.body;

//     const userRepository = AppDataSource.getRepository(User);
//     const user = await userRepository.findOneBy({ email });

//     if (!user) {
//       return res.status(404).json({ message: 'Usuario no encontrado' });
//     }

//     // Validar cambio de email si hay uno nuevo
//     if (newEmail && newEmail !== email) {
//       const existingEmailUser = await userRepository.findOneBy({ email: newEmail });
//       if (existingEmailUser) {
//         return res.status(400).json({ message: 'El email ya está en uso por otro usuario' });
//       }
//       user.email = newEmail;
//     }

//     // Actualizar otros campos si vienen
//     if (firstName !== undefined) user.firstName = firstName;
//     if (lastName !== undefined) user.lastName = lastName;
//     if (role !== undefined) user.role = role;

//     // Validar estado si viene
//     if (state) {
//       const allowedStates = ['habilitado', 'deshabilitado', 'eliminado'];
//       if (allowedStates.includes(state)) {
//         user.state = state;
//       }
//     }

//     // Si viene password, hashearla antes de guardar
//     if (password && password.trim() !== '') {
//       const salt = await bcrypt.genSalt(10);
//       user.password = await bcrypt.hash(password, salt);
//     }

//     // Manejo imagen (subida o eliminación)
//     if (req.file) {
//       // Eliminar imagen anterior si existe
//       if (user.image_url) {
//         const oldImage = user.image_url.startsWith('/uploads/')
//           ? user.image_url.slice(9)
//           : user.image_url;

//         const oldPath = path.join('uploads', oldImage);
//         fs.unlink(oldPath, (err) => {
//           if (err) console.error('No se pudo eliminar imagen antigua:', err.message, oldPath);
//         });
//       }
//       user.image_url = `/uploads/${req.file.filename}`;
//     } else if (image_url === '') {
//       // Si frontend envía string vacío para eliminar la imagen
//       if (user.image_url) {
//         const oldImage = user.image_url.startsWith('/uploads/')
//           ? user.image_url.slice(9)
//           : user.image_url;

//         const oldPath = path.join('uploads', oldImage);
//         fs.unlink(oldPath, (err) => {
//           if (err) console.error('No se pudo eliminar imagen antigua:', err.message, oldPath);
//         });
//       }
//       user.image_url = null;
//     }

//     const updatedUser = await userRepository.save(user);

//     const { password: _, ...userWithoutPassword } = updatedUser;

//     return res.json(userWithoutPassword);
//   } catch (error) {
//     console.error('Error actualizando usuario:', error);
//     return res.status(500).json({ message: 'Error del servidor' });
//   }
// };

export const getCoordinators = async (req, res) => {
  try {
    const userRepository = AppDataSource.getRepository(User);

    const query = userRepository
      .createQueryBuilder('user')
      .leftJoin('user.projectResponsibles', 'pr')
      .where('user.role = :role', { role: 'coordinator' })
      .select([
        'user.id',
        'user.name',
        'user.email',
        'user.role',
        'user.state',
        'user.image_url',
        'user.created_at',
        'user.updated_at',
      ])
      .addSelect('COUNT(pr.id)', 'project_count')
      .groupBy('user.id')
      .addGroupBy('user.name')
      .addGroupBy('user.email')
      .addGroupBy('user.role')
      .addGroupBy('user.state')
      .addGroupBy('user.image_url')
      .addGroupBy('user.created_at')
      .addGroupBy('user.updated_at');

    console.log(query.getQuery());

    const coordinators = await query.getRawMany();

    const result = coordinators.map((c) => ({
      id: c.user_id,  
      name: c.user_name,
      email: c.user_email,
      role: c.user_role,
      state: c.user_state,
      image_url: c.user_image_url,
      created_at: c.user_created_at,
      updated_at: c.user_updated_at,
      projectCount: parseInt(c.project_count, 10) || 0,
    }));
    return res.json(result);
  } catch (error) {
    console.error('Error fetching coordinators with project counts:', error);
    return res.status(500).json({ message: 'Error interno del servidor' });
  }
};

export const deleteUserByEmail = async (req, res) => {
  try {
    const { email } = req.params; // usuario a eliminar
    const { password, requesterEmail } = req.body; // password del usuario a eliminar, y email admin que solicita

    if (!req.user || req.user.role !== 'admin') {
      return res.status(403).json({ message: 'No tienes permisos para realizar esta acción.' });
    }

    if (!email || !password || !requesterEmail) {
      return res.status(400).json({ message: 'Email, contraseña y requesterEmail son requeridos.' });
    }

    const userRepository = AppDataSource.getRepository(User);

    // Obtener usuario a eliminar
    const userToDelete = await userRepository.findOne({
      where: { email },
      relations: ['projectResponsibles'],
    });

    if (!userToDelete) {
      return res.status(404).json({ message: 'Usuario no encontrado.' });
    }

    // Obtener usuario que solicita la eliminación (admin que hace la acción)
    const requestingUser = await userRepository.findOneBy({ email: requesterEmail });

    if (!requestingUser || requestingUser.role !== 'admin') {
      return res.status(403).json({ message: 'Solicitud no autorizada.' });
    }

    // Validaciones:
    // - admin no puede eliminar otro admin (salvo su propia cuenta)
    // - admin sí puede eliminar coordinadores y su propia cuenta

    if (
      userToDelete.role === 'admin' &&
      userToDelete.email !== requestingUser.email
    ) {
      return res.status(403).json({
        message: 'No puedes eliminar otro administrador, solo tu propia cuenta.',
      });
    }

    const isPasswordValid = await bcrypt.compare(password, userToDelete.password);
    if (!isPasswordValid) {
      return res.status(401).json({ message: 'Credenciales inválidas.' });
    }

    await userRepository.remove(userToDelete);

    return res.status(200).json({ message: 'Usuario eliminado correctamente.' });
  } catch (error) {
    console.error('Error al eliminar usuario:', error);
    return res.status(500).json({ message: 'Error interno del servidor.' });
  }
};

