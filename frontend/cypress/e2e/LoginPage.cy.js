describe('LoginPage - E2E Tests Completos', () => {
  beforeEach(() => {
    cy.visit('/'); // ruta de la página de login
  });

  // 1️⃣ Inicio de sesión exitoso
  it('Permite iniciar sesión con credenciales correctas', () => {
    cy.get('[data-testid="email-input"]').type('fabioadmin@gmail.com');
    cy.get('[data-testid="password-input"]').type('fabio1A@');
    cy.get('button').contains('Ingresar').click();

    cy.url().should('include', '/dashboard'); 
  });

  // 2️⃣ Inicio de sesión con credenciales incorrectas
  it('Muestra error con credenciales incorrectas', () => {
    cy.get('input[name="email"]').type('fabioadmin@gmail.com');
    cy.get('input[name="password"]').type('WrongPass');
    
    cy.get('button').contains('Ingresar').click();

    cy.contains('Credenciales incorrectas').should('be.visible');
  });

  // 3️⃣ Error genérico del servidor
  it('Muestra mensaje de error genérico si la API falla', () => {
    // simulamos que la API lanza error
    cy.intercept('POST', '/api/auth/login', {
  statusCode: 500,
  body: { message: 'Error servidor' }
}).as('loginRequest');

    cy.get('input[name="email"]').type('fabioadmin@gmail.com');
    cy.get('input[name="password"]').type('fabio1A@');
    cy.get('button').contains('Ingresar').click();

    cy.wait('@loginRequest');
    cy.contains('Hubo un error en el servidor. Intenta de nuevo más tarde.').should('be.visible');
  });

  // 4️⃣ Campos vacíos
  it('No permite enviar formulario con campos vacíos', () => {
    cy.get('button').contains('Ingresar').click();

    cy.get('input[name="email"]:invalid').should('exist');
    cy.get('input[name="password"]:invalid').should('exist');
  });

  // 5️⃣ Email inválido
  it('Muestra error si el email tiene formato inválido', () => {
    cy.get('input[name="email"]').type('correo-invalido');
    cy.get('input[name="password"]').type('fabio1A@');
    cy.get('button').contains('Ingresar').click();

    cy.get('input[name="email"]:invalid').should('exist');
  });

  // 6️⃣ Mostrar/ocultar contraseña
  it('Botón de mostrar/ocultar contraseña funciona', () => {
    cy.get('input[name="password"]').should('have.attr', 'type', 'password');
    cy.get('button').first().click(); // presiona el icono ojo
    cy.get('input[name="password"]').should('have.attr', 'type', 'text');
    cy.get('button').first().click();
    cy.get('input[name="password"]').should('have.attr', 'type', 'password');
  });

  // 7️⃣ Navegación con teclado
  it('Permite navegar entre inputs usando ArrowDown y ArrowUp', () => {
    cy.get('input[name="email"]').focus().type('{downarrow}');
    cy.focused().should('have.attr', 'name', 'password');

    cy.focused().type('{downarrow}');
    cy.focused().should('have.attr', 'name', 'email');

    cy.focused().type('{uparrow}');
    cy.focused().should('have.attr', 'name', 'password');
  });

  // 8️⃣ Mensaje de error desaparece al corregir inputs
  it('Limpia el mensaje de error al cambiar los valores de los inputs', () => {
    cy.get('input[name="email"]').type('fabioadmin@gmail.com');
    cy.get('input[name="password"]').type('WrongPass');
    cy.get('button').contains('Ingresar').click();

    cy.contains('Credenciales incorrectas').should('be.visible');

    cy.get('input[name="password"]').clear().type('fabio1A@');
    cy.contains('Credenciales incorrectas').should('not.exist');
  });
});
