export const transformCommits = (commits) => {
  const grouped = {};

  commits.forEach((c) => {
    const dateObj = new Date(c.commit.author.date);
    const day = dateObj.toLocaleDateString('es-BO'); // "22/11/2025"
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

  // Convertimos en un array de puntos con Y = índice+1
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
