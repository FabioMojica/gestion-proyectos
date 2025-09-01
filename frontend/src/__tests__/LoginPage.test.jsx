import React from 'react';
import '@testing-library/jest-dom';
import { render, screen, fireEvent } from '@testing-library/react';
import LoginPage from '../pages/LoginPage';
import { AuthProvider } from '../contexts/AuthProvider';
import { ToastProvider } from '../contexts/ToastContext'; 
import { MemoryRouter } from 'react-router-dom';

// Renderizamos el componente con todos los providers necesarios
const renderLoginPage = () => {
  return render(
    <MemoryRouter>
      <ToastProvider>
        <AuthProvider>
          <LoginPage />
        </AuthProvider>
      </ToastProvider>
    </MemoryRouter>
  );
};

describe('LoginPage - Component Unit Tests', () => {
  test('Renderiza inputs y botón correctamente', () => {
  renderLoginPage();

  // Input de correo
  expect(screen.getByLabelText(/correo/i)).toBeInTheDocument();

  // Input de contraseña usando data-testid
  const passwordInput = screen.getByTestId('password-input').querySelector('input');
  expect(passwordInput).toBeInTheDocument();

  // Botón de ingresar
  expect(screen.getByRole('button', { name: /ingresar/i })).toBeInTheDocument();
});


  test('Cambia estado de inputs al escribir', () => {
  renderLoginPage();
  
  const emailInput = screen.getByLabelText(/correo/i);

  // Seleccionamos el input de contraseña usando data-testid
  const passwordInput = screen.getByTestId('password-input').querySelector('input');

  fireEvent.change(emailInput, { target: { value: 'test@test.com' } });
  fireEvent.change(passwordInput, { target: { value: 'Password123' } });

  expect(emailInput.value).toBe('test@test.com');
  expect(passwordInput.value).toBe('Password123');
});


  test('Botón de mostrar/ocultar contraseña funciona', () => {
  renderLoginPage();

  const passwordInput = screen.getByTestId('password-input').querySelector('input');
  const toggleButton = screen.getByTestId('toggle-password');

  // Inicialmente es tipo password
  expect(passwordInput.type).toBe('password');

  // Hacer click para mostrar
  fireEvent.click(toggleButton);
  expect(passwordInput.type).toBe('text');

  // Hacer click de nuevo para ocultar
  fireEvent.click(toggleButton);
  expect(passwordInput.type).toBe('password');
});

});
