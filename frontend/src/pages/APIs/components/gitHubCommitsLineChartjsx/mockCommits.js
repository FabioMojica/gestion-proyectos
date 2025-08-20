function generateMockCommits(totalCommits = 500) {
  const commits = [];
  const startDate = new Date();
  startDate.setFullYear(startDate.getFullYear() - 1); // hace 1 año desde hoy
  let previousSha = "0000000000000000000000000000000000000000";

  // Lista de autores simulados
  const authors = [
    {
      login: "FabioMojica",
      name: "Fabio Mojica",
      email: "fabioandremojicaarmaza@gmail.com",
      id: 175567542,
      avatar_url: "https://avatars.githubusercontent.com/u/175567542?v=4"
    },
    {
      login: "AnaDev",
      name: "Ana Developer",
      email: "ana.dev@example.com",
      id: 2,
      avatar_url: "https://i.pravatar.cc/150?img=5"
    },
    {
      login: "CarlosCoder",
      name: "Carlos Coder",
      email: "carlos.coder@example.com",
      id: 3,
      avatar_url: "https://i.pravatar.cc/150?img=12"
    },
    {
      login: "LuisaTech",
      name: "Luisa Tech",
      email: "luisa.tech@example.com",
      id: 4,
      avatar_url: "https://i.pravatar.cc/150?img=32"
    },
    {
      login: "PedroJS",
      name: "Pedro JS",
      email: "pedro.js@example.com",
      id: 5,
      avatar_url: "https://i.pravatar.cc/150?img=47"
    }
  ];

  for (let i = 0; i < totalCommits; i++) {
    // Usuario aleatorio
    const author = authors[Math.floor(Math.random() * authors.length)];

    // Fecha aleatoria en el último año
    const randomTime =
      startDate.getTime() + Math.random() * (Date.now() - startDate.getTime());
    const timestamp = new Date(randomTime).toISOString();

    const sha = Math.random().toString(16).substring(2, 42);
    const node_id = `C_kwDOMZDpn9oAK${sha}`;

    const commit = {
      sha,
      node_id,
      commit: {
        author: {
          name: author.name,
          email: author.email,
          date: timestamp
        },
        committer: {
          name: "GitHub",
          email: "noreply@github.com",
          date: timestamp
        },
        message: `Mock commit #${i + 1}`,
        tree: {
          sha: Math.random().toString(16).substring(2, 42),
          url: "https://api.github.com/repos/mock/project/git/trees/mock"
        },
        url: `https://api.github.com/repos/mock/project/git/commits/${sha}`,
        comment_count: 0,
        verification: {
          verified: true,
          reason: "valid",
          signature: "-----BEGIN PGP SIGNATURE-----\nMOCKSIGNATURE\n-----END PGP SIGNATURE-----\n",
          payload: `tree mock\nauthor ${author.name} <${author.email}> ${Math.floor(
            randomTime / 1000
          )} -0400\ncommitter GitHub <noreply@github.com> ${Math.floor(
            randomTime / 1000
          )} -0400\n\nMock commit`,
          verified_at: timestamp
        }
      },
      url: `https://api.github.com/repos/mock/project/commits/${sha}`,
      html_url: `https://github.com/mock/project/commit/${sha}`,
      comments_url: `https://api.github.com/repos/mock/project/commits/${sha}/comments`,
      author: {
        login: author.login,
        id: author.id,
        avatar_url: author.avatar_url,
        html_url: `https://github.com/${author.login}`,
        type: "User",
        site_admin: false
      },
      committer: {
        login: "web-flow",
        id: 19864447,
        avatar_url: "https://avatars.githubusercontent.com/u/19864447?v=4",
        html_url: "https://github.com/web-flow",
        type: "User",
        site_admin: false
      },
      parents: [
        {
          sha: previousSha,
          url: `https://api.github.com/repos/mock/project/commits/${previousSha}`,
          html_url: `https://github.com/mock/project/commit/${previousSha}`
        }
      ]
    };

    previousSha = sha;
    commits.push(commit);
  }

  return {
    commitsCount: totalCommits,
    commits
  };
}

export const mockCommits = generateMockCommits(500);
