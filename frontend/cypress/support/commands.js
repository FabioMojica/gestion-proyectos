Cypress.Commands.add('loginAndGoToUsuarios', (email, password) => {
  cy.visit('/');

  cy.get('input[name="email"]').type(email);
  cy.get('input[name="password"]').type(password);

  cy.get('button[type="submit"]').click();

  cy.url().should('not.include', '/login');
  cy.get('header').should('be.visible');

  cy.get('[data-cy=toggle-navbar]').click();
  cy.get('[data-cy=main-drawer]', { timeout: 10000 }).should('be.visible');

  // Verificar si existe "Usuarios" antes de clic
  cy.get('[data-cy=main-drawer]').then($drawer => {
    if ($drawer.find(':contains("Usuarios")').length) {
      cy.wrap($drawer).contains('Usuarios').click();
      cy.url().should('include', '/usuarios');
    } else {
      cy.log('El rol no tiene acceso a Usuarios, se salta el paso');
    }
  });
});


Cypress.Commands.add('deleteUser', (firstName, email, password) => {
  // Buscar usuario por nombre
  cy.get('[data-cy=input-search-user]').clear().type(firstName);
  cy.wait(500);
  cy.contains(firstName).should('be.visible').click();

  // Abrir modal
  cy.get('[data-cy=btn-delete-user]').should('be.visible').click();
  cy.get('[data-cy=delete-user-dialog]').should('be.visible');
  cy.wait(200); // espera al reset de los inputs

  // Escribir credenciales
  cy.get('[data-cy=delete-user-dialog]').within(() => {
    cy.get('[data-cy=email]').type(email);
    cy.get('[data-cy=password]').type(password);
    cy.get('[data-cy=confirm-delete-user]').click();
  });
  
  // Validar eliminación
  cy.get('[data-cy=input-search-user]').clear().type(firstName);
  cy.contains(firstName).should('not.exist');
});


Cypress.Commands.add('logout', () => {
  // Abrir menú del usuario
  cy.get('[data-cy="user-menu-button"]').click();

  // Hacer clic en "Cerrar sesión"
  cy.contains('Cerrar sesión').click();

  // Validar que volvió al login
  cy.url().should('eq', Cypress.config().baseUrl + '/');
});
