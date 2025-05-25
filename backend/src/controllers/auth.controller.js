import client from '../db.js'; 
import jwt from 'jsonwebtoken';

const SECRET_KEY = 'tu_secreto_super_seguro'; // Usa variables de entorno en producción

export const login = async (req, res) => {
    const { email, password } = req.body;

    if (!email || !password) {
        return res.status(400).json({ message: 'Email y contraseña son requeridos.' });
    }

    try {
        const result = await client.query('SELECT * FROM users WHERE email = $1', [email]);

        if (result.rows.length > 0 && result.rows[0].password === password) {
            const user = result.rows[0];  
            const token = jwt.sign({ email }, SECRET_KEY, { expiresIn: '1h' });

            console.log(email, password)
            
            return res.status(200).json({ 
                message: 'Login exitoso', 
                user: { 
                    name: user.name,  
                    email: user.email  
                },
                token});
            
        } else {
            return res.status(401).json({ message: 'Credenciales incorrectas' });
        } 
    } catch (err) {
        console.error('Error al hacer la consulta', err);
        return res.status(500).json({ message: 'Error en el servidor' });
    }
};
