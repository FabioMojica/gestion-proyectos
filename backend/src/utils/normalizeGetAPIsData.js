export const normalizeGetAPIsData = (platform, data) => {
  switch (platform) {
    case 'github':
      return (Array.isArray(data) ? data : []).map((repo) => ({
        id: repo.id,
        name: repo.name,
        url: `https://github.com/${repo.full_name || repo.name}`,
      }));

    case 'facebook':
      return (data?.pages || []).map((page) => ({
        id: page.id,
        name: page.name,
        url: page.link,
      }));

    case 'instagram':
      return (data?.pages || []).map((page) => ({
        id: page.id,
        name: page.name,
        url: page.url
      }));

    default:
      return [];
  }
};
