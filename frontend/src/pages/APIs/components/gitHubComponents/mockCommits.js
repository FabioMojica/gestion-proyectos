function generateMockCommits(totalCommits = 500) {
  const commits = [];
  const startDate = new Date();
  startDate.setFullYear(startDate.getFullYear() - 1);
  let previousSha = "0000000000000000000000000000000000000000";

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
    },
    {
      login: "PabloJP",
      name: "Pablo JP",
      email: "pablo.jp@example.com",
      id: 6,
      avatar_url: "https://i.pravatar.cc/150?img=48"
    },
    {
      login: "LorenaX",
      name: "Lorena X",
      email: "lorena.x@example.com",
      id: 7,
      avatar_url: "https://i.pravatar.cc/150?img=48"
    },
    {
      login: "TeresaUnDosTres",
      name: "Teresa 123",
      email: "teresa.123@example.com",
      id: 8,
      avatar_url: "https://i.pravatar.cc/150?img=48"
    },
    {
      login: "LuisaR",
      name: "LuisaR",
      email: "luisaR@example.com",
      id: 9,
      avatar_url: "https://i.pravatar.cc/150?img=48"
    },
    {
      login: "Haccker1",
      name: "HackAnonimous",
      email: "anonimous@example.com",
      id: 10,
      avatar_url: "https://i.pravatar.cc/150?img=48"
    },
    {
      login: "FerCoder",
      name: "Fer Coder",
      email: "fer.coder@example.com",
      id: 11,
      avatar_url: "https://i.pravatar.cc/150?img=12"
    },
    {
      login: "Xavi",
      name: "Xavi Tech",
      email: "Xavi.tech@example.com",
      id: 12,
      avatar_url: "https://i.pravatar.cc/150?img=32"
    },
    {
      login: "Lola",
      name: "Lola sjjs",
      email: "lola.js@example.com",
      id: 13,
      avatar_url: "https://i.pravatar.cc/150?img=47"
    },
    {
      login: "Pierloa",
      name: "PierolaFFF",
      email: "pierola.fff@example.com",
      id: 14,
      avatar_url: "https://i.pravatar.cc/150?img=48"
    },
    {
      login: "DannaSmith",
      name: "Danna Smith",
      email: "danna.sm@example.com",
      id: 15,
      avatar_url: "https://i.pravatar.cc/150?img=48"
    },
    {
      login: "Ñoño",
      name: "Ñoño Code",
      email: "ñoño.12@example.com",
      id: 16,
      avatar_url: "https://i.pravatar.cc/150?img=48"
    },
    {
      login: "Wilson",
      name: "Wilson xd",
      email: "wilson.xd@example.com",
      id: 17,
      avatar_url: "https://i.pravatar.cc/150?img=48"
    },
    {
      login: "Uno Code",
      name: "Code X",
      email: "codex@example.com",
      id: 18,
      avatar_url: "https://i.pravatar.cc/150?img=48"
    },
    {
      login: "JAVIER",
      name: "Javi sd",
      email: "javi.sd@example.com",
      id: 19,
      avatar_url: "https://i.pravatar.cc/150?img=48"
    },
    {
      login: "KIKo",
      name: "Kiko 111",
      email: "kiko@example.com",
      id: 20,
      avatar_url: "https://i.pravatar.cc/150?img=48"
    }
  ];

  for (let i = 0; i < totalCommits; i++) {
    const author = authors[Math.floor(Math.random() * authors.length)];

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
