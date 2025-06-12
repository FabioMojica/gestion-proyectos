import 'reflect-metadata';
import { AppDataSource } from './data-source.js';
import { User } from './src/entities/User.js';
import bcrypt from 'bcryptjs';

async function createUser() {
  await AppDataSource.initialize();

  const userRepository = AppDataSource.getRepository(User);

  const firstName = 'Fabio André';
  const lastName = 'Mojica Armaza';
  const email = 'fabioadmin@gmail.com';
  const password = 'fabio';
  const role = 'admin';
  const state = 'habilitado';
  //const image_url = 'https://i.pravatar.cc/150?img=12'; // Imagen de avatar pública

  // Verificar si ya existe usuario con ese email
  const existingUser = await userRepository.findOneBy({ email });
  if (existingUser) {
    console.log('El correo ya está registrado');
    await AppDataSource.destroy();
    return;
  }

  // Hashear la contraseña
  const hashedPassword = await bcrypt.hash(password, 10);

  const newUser = userRepository.create({
    firstName,
    lastName,
    email,
    password: hashedPassword,
    role,
    state,
    //image_url,
  });

  await userRepository.save(newUser);
  console.log('Usuario creado correctamente');

  await AppDataSource.destroy();
}

createUser().catch((error) => {
  console.error('Error al crear usuario:', error);
});
