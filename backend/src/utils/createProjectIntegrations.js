export const createProjectIntegrations = async (
  integrations,
  savedProject,
  integrationRepository
) => {
  if (!integrations || typeof integrations !== "object") return [];

  const integrationsToCreate = [];

  Object.entries(integrations).forEach(([platform, data]) => {
    if (data?.id) {
      integrationsToCreate.push(
        integrationRepository.create({
          platform,
          integration_id: data.id,   // <-- Guardamos el ID real de la integración
          url: data.url || "",        // <-- Guardamos la URL pública
          name: data.name || "",
          project: savedProject,
        })
      );
    }
  });

  if (integrationsToCreate.length) {
    await integrationRepository.save(integrationsToCreate);
  }

  return integrationsToCreate;
};
