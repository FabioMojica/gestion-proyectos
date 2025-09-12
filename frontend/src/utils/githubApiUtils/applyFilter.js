export const applyFilter = (commits, filter) => {
  if (filter === "all") return commits;

  const now = new Date();
  if (filter === "week") {
    const oneWeekAgo = new Date();
    oneWeekAgo.setDate(now.getDate() - 7);
    return commits.filter(c => new Date(c.commit.author.date) >= oneWeekAgo);
  }
  if (filter === "6months") {
    const sixMonthsAgo = new Date();
    sixMonthsAgo.setMonth(now.getMonth() - 6);
    return commits.filter(c => new Date(c.commit.author.date) >= sixMonthsAgo);
  }
  return commits;
};

export const countCommitsByUser = (commits) => {
  const commitCounts = commits.reduce((acc, c) => {
    const user = c.author?.login || "Desconocido";
    acc[user] = (acc[user] || 0) + 1;
    return acc;
  }, {});
  return Object.entries(commitCounts).map(([name, value]) => ({ name, value }));
};

