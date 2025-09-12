export const transformCommits = (commits) => {
  const grouped = {};

  commits.forEach((c) => {
    const dateObj = new Date(c.commit.author.date);
    const day = dateObj.toLocaleDateString('es-BO'); 
    const seconds = dateObj.getHours() * 3600 + dateObj.getMinutes() * 60 + dateObj.getSeconds();

    if (!grouped[day]) grouped[day] = [];

    grouped[day].push({
      day,
      timeInSeconds: seconds,
      datetime: c.commit.author.date,
      author: {
        name: c.commit.author.name,
        email: c.commit.author.email,
        avatar: c.author?.avatar_url
      },
      message: c.commit.message
    });
  });

  const points = [];
  Object.keys(grouped).forEach((day) => {
    grouped[day].forEach((commit, idx) => {
      points.push({
        ...commit,
        y: idx + 1
      });
    });
  });

  return points;
};

export const transformCommitsToUserHeatmap = (commits) => {
  const map = {};

  commits.forEach((c) => {
    const user = c.author?.login || "Unknown";
    const date = c.commit?.author?.date?.slice(0, 10); // YYYY-MM-DD

    if (!map[user]) map[user] = {};
    if (!map[user][date]) map[user][date] = 0;
    map[user][date]++;
  });

  return Object.entries(map).map(([user, dates]) => ({
    user,
    values: Object.entries(dates).map(([date, commits]) => ({
      date,
      commits,
    })),
  }));
};
