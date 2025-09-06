import { AppDataSource } from '../../data-source.js';
import { User } from '../entities/User.js';
import jwt from 'jsonwebtoken';
import { comparePassword } from '../utils/passwordUtils.js';
 
const SECRET_KEY = 'tu_secreto_super_seguro';

export const login = async (req, res) => {
  console.log("hola")
  const { email, password } = req.body;

  if (!email || !password) {
    return res.status(400).json({ message: 'Email y contraseña son requeridos.' });
  }

  try {
    const userRepo = AppDataSource.getRepository(User);
    const user = await userRepo.findOneBy({ email });

    if (!user) {
      return res.status(401).json({ message: 'Usuario no encontrado' });
    }

    if (user.state === 'eliminado' && user.role !== 'admin') {
      return res.status(403).json({ message: 'Este usuario ha sido eliminado y no puede iniciar sesión.' });
    }

    const passwordMatch = await comparePassword(password, user.password);

    if (!passwordMatch) {
      return res.status(401).json({ message: 'Credenciales incorrectas' });
    }

   // const token = jwt.sign({ email: user.email, id: user.id, role: user.role }, SECRET_KEY, { expiresIn: '1h' });
    const token = jwt.sign(
      {
        email: user.email,
        id: user.id,
        role: user.role,
        sessionVersion: user.session_version, 
      },
      SECRET_KEY,
      { expiresIn: '1h' }
    );


    return res.status(200).json({
      message: 'Login exitoso',
      user: {
        id: user.id,
        firstName: user.firstName,
        lastName: user.lastName,
        email: user.email,
        role: user.role,
        image_url: user.image_url,
        state: user.state,
        session_version: user.session_version,
      },
      token,
    });

  } catch (error) {
    console.error('Error en login', error);
    return res.status(500).json({ message: 'Error del servidor' });
  }
};
