
describe('Flujo: Crear y eliminar usuario dinámicamente', () => {
  it('Debe crear un usuario y luego eliminarlo', () => {
    cy.loginAndGoToUsuarios('fabioadmin@gmail.com', 'fabio1A@');

    cy.contains('Añadir nuevo usuario').click();
    cy.get('[data-cy=create-user-form]').should('be.visible');

    const firstName = 'Test';
    const lastName = 'Usuario';
    const email = `testuser${Date.now()}@mail.com`;
    const password = 'Password1@';

    cy.get('input[name="Nombre"]').type(firstName);
    cy.get('input[name="Apellido"]').type(lastName);
    cy.get('input[name="Email"]').type(email);
    cy.get('input[name="Password"]').type(password);

    cy.get('[data-cy=input-role]').click();
    cy.get('ul[role="listbox"] li').contains('Coordinador de Proyecto').click();

    cy.get('[data-cy=input-state]').click();
    cy.get('ul[role="listbox"] li').contains('Habilitado').click();

    cy.contains('Crear Usuario').click();
    cy.contains('Usuario creado exitosamente').should('be.visible');

    cy.get('[data-cy=input-search-user]').clear().type(firstName);
    cy.wait(500);
    cy.contains(firstName).should('be.visible');

    cy.get('div[data-testid="user-card"]').contains(email).click();

    cy.get('[data-cy=btn-delete-user]').should('be.visible').click();

    cy.get('[data-cy=delete-user-dialog]').within(() => {
      cy.get('[data-cy=email]').type(email);
      cy.get('[data-cy=password]').type(password);
      cy.get('[data-cy=confirm-delete-user]').click();
    });

    cy.get('[data-cy=input-search-user]').type(firstName);
    cy.contains(firstName).should('not.exist');
  });
});


//--- Test de creación y edición con limpieza ---
describe('Flujo: Crear y editar usuario dinámicamente', () => {
  it('Debe crear un usuario, editarlo y luego eliminarlo', () => {
    cy.loginAndGoToUsuarios('fabioadmin@gmail.com', 'fabio1A@');

    cy.contains('Añadir nuevo usuario').click();
    cy.get('[data-cy=create-user-form]').should('be.visible');

    const firstName = 'Editar';
    const lastName = 'Usuario';
    const email = `edituserXXX@mail.com`;
    const password = 'Password1@';

    cy.get('input[name="Nombre"]').type(firstName);
    cy.get('input[name="Apellido"]').type(lastName);
    cy.get('input[name="Email"]').type(email);
    cy.get('input[name="Password"]').type(password);

    cy.get('[data-cy=input-role]').click();
    cy.get('ul[role="listbox"] li').contains('Coordinador de Proyecto').click();

    cy.get('[data-cy=input-state]').click();
    cy.get('ul[role="listbox"] li').contains('Habilitado').click();

    cy.contains('Crear Usuario').click();
    cy.contains('Usuario creado exitosamente').should('be.visible');

    cy.get('[data-cy=input-search-user]').type(firstName);
    cy.wait(500);
    cy.contains(firstName).should('be.visible');
    cy.get('div[data-testid="user-card"]').contains(firstName).click();

    cy.get('button[aria-label="editar imagen"]').should('not.exist');
    cy.get('button').find('svg[data-testid="EditIcon"]').click();

    const newFirstName = 'Editado Usuario';
    const newLastName = 'Correcto';

    cy.get('[data-cy=input-firstName]').clear().type(newFirstName);
    cy.get('[data-cy=input-lastName]').clear().type(newLastName);

    cy.contains('Guardar').click();
    cy.contains('Usuario actualizado correctamente.').should('be.visible');

    cy.visit('/usuarios');
    cy.get('[data-cy=input-search-user]').type(newFirstName);
    cy.wait(500);
    cy.contains(newFirstName).should('be.visible');

    cy.deleteUser(newFirstName, email, password);
  });
});


describe('Flujo: Crear usuario y login con el mismo', () => {
  it('Debe crear un usuario, cerrar sesión, iniciar sesión con él y cerrar sesión', () => {
    // --- 1) Login como admin y crear usuario ---
    cy.loginAndGoToUsuarios('fabioadmin@gmail.com', 'fabio1A@');
    cy.contains('Añadir nuevo usuario').click();
    cy.get('[data-cy=create-user-form]').should('be.visible');

    const firstName = 'Dynamic';
    const lastName = 'User';
    const email = `duser${Date.now()}@mail.com`;
    const password = 'Password1@';

    cy.get('input[name="Nombre"]').type(firstName);
    cy.get('input[name="Apellido"]').type(lastName);
    cy.get('input[name="Email"]').type(email);
    cy.get('input[name="Password"]').type(password);
    cy.get('[data-cy=input-role]').click();
    cy.get('ul[role="listbox"] li').contains('Coordinador de Proyecto').click();
    cy.get('[data-cy=input-state]').click();
    cy.get('ul[role="listbox"] li').contains('Habilitado').click();
    cy.contains('Crear Usuario').click();
    cy.contains('Usuario creado exitosamente').should('be.visible');

    // --- 2) Cerrar sesión de admin ---
    cy.logout(); // Asumiendo que tienes un comando custom para logout

    // --- 3) Login con el usuario recién creado ---
    cy.loginAndGoToUsuarios(email, password); // Asumiendo que tienes un comando custom para login
    cy.contains('Bienvenid@').should('be.visible'); // Validación básica de login exitoso

    // --- 4) Cerrar sesión del usuario recién creado ---
    cy.logout();
  });
});
