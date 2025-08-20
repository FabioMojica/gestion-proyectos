export const getIntegrationsDiff = (current = {}, original = {}) => {
  const toCreate = [];
  const toUpdate = [];
  const toDelete = [];

  Object.entries(current).forEach(([platform, data]) => {
    if (!data) return; 

    const orig = original[platform];

    if (!orig) {
      toCreate.push({
        platform,
        integration_id: data.id ? data.id.toString() : null,
        name: data.name || '',
        url: data.url || '',
      });
    } else {
      if ((data.name || '') !== (orig.name || '') || (data.url || '') !== (orig.url || '')) {
        toUpdate.push({
          id: data.id,
          platform,
          name: data.name || '',
          url: data.url || '',
        });
      }
    }
  });

  Object.entries(original).forEach(([platform, orig]) => {
    if (!orig) return;
    if (!current[platform] || current[platform] === null) {
      toDelete.push({
        id: orig.id,
        platform,
      });
    }
  });

  return { toCreate, toUpdate, toDelete };
};
