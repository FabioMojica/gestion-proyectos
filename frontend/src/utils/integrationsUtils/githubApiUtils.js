export const getTopCollaborators = (commits) => {
    const counter = {};

    commits.forEach(commit => {
        const authorName = commit.commit.author.name;
        if (counter[authorName]) {
            counter[authorName] += 1;
        } else {
            counter[authorName] = 1;
        }
    });

    return Object.entries(counter).map(([name, commits]) => ({ name, commits }));
};

export const getTopContributors = (commits, maxTop = 3) => {
  if (!commits || commits.length === 0) return [];

  // Contar commits por autor
  const commitsByAuthor = {};

  commits.forEach((c) => {
    const login = c.author?.login || c.commit?.author?.name || "Desconocido";
    const avatarUrl = c.author?.avatar_url || "";
    if (!commitsByAuthor[login]) {
      commitsByAuthor[login] = { name: login, avatarUrl, commits: 0 };
    }
    commitsByAuthor[login].commits += 1;
  });

  // Convertir a array y ordenar de mayor a menor
  const sorted = Object.values(commitsByAuthor).sort((a, b) => b.commits - a.commits);

  // Tomar los top N
  const topCount = Math.max(1, Math.min(sorted.length, maxTop));
  return sorted.slice(0, topCount);
};
