// mockStats.js
import { faker } from "@faker-js/faker";

const baseAuthors = [
  {
    login: "PatrickGQ",
    email: "patrick.gonzales@ucb.edu.bo",
    avatar: "https://avatars.githubusercontent.com/u/173976969?v=4",
  },
  {
    login: "FabioMojica",
    email: "fabioandremojicaarmaza@gmail.com",
    avatar: "https://avatars.githubusercontent.com/u/175567542?v=4",
  },
  {
    login: "AdolfoDev",
    email: "adolfo.dev@example.com",
    avatar: faker.image.avatarGitHub(),
  },
  {
    login: "CodeMaster",
    email: "codemaster@example.com",
    avatar: faker.image.avatarGitHub(),
  },
];


const pickAuthor = () => {
  if (faker.datatype.boolean()) {
    return faker.helpers.arrayElement(baseAuthors);
  }
  return {
    login: faker.internet.username(), // <-- corregido
    email: faker.internet.email(),
    avatar: faker.image.avatarGitHub(), // <-- corregido
  };
};


// Generador de commit individual
const generateCommit = () => {
  const sha = faker.string.alphanumeric(40);
  const nodeId = faker.string.alphanumeric(20);
  const author = pickAuthor();
  const date = faker.date.past().toISOString();

  return {
    sha,
    node_id: nodeId,
    commit: {
      author: {
        name: author.login,
        email: author.email,
        date,
      },
      committer: {
        name: author.login,
        email: author.email,
        date,
      },
      message: faker.hacker.phrase(),
      tree: {
        sha: faker.string.alphanumeric(40),
        url: faker.internet.url(),
      },
      url: faker.internet.url(),
      comment_count: faker.number.int({ min: 0, max: 10 }),
      verification: {
        verified: faker.datatype.boolean(),
        reason: "unsigned",
        signature: null,
        payload: null,
        verified_at: null,
      },
    },
    url: faker.internet.url(),
    html_url: faker.internet.url(),
    comments_url: faker.internet.url(),
    author: {
      login: author.login,
      id: faker.number.int({ min: 1000, max: 999999 }),
      node_id: faker.string.alphanumeric(12),
      avatar_url: author.avatar,
      gravatar_id: "",
      url: faker.internet.url(),
      html_url: faker.internet.url(),
      followers_url: faker.internet.url(),
      following_url: faker.internet.url(),
      gists_url: faker.internet.url(),
      starred_url: faker.internet.url(),
      subscriptions_url: faker.internet.url(),
      organizations_url: faker.internet.url(),
      repos_url: faker.internet.url(),
      events_url: faker.internet.url(),
      received_events_url: faker.internet.url(),
      type: "User",
      user_view_type: "public",
      site_admin: false,
    },
    committer: {
      login: author.login,
      id: faker.number.int({ min: 1000, max: 999999 }),
      node_id: faker.string.alphanumeric(12),
      avatar_url: author.avatar,
      gravatar_id: "",
      url: faker.internet.url(),
      html_url: faker.internet.url(),
      followers_url: faker.internet.url(),
      following_url: faker.internet.url(),
      gists_url: faker.internet.url(),
      starred_url: faker.internet.url(),
      subscriptions_url: faker.internet.url(),
      organizations_url: faker.internet.url(),
      repos_url: faker.internet.url(),
      events_url: faker.internet.url(),
      received_events_url: faker.internet.url(),
      type: "User",
      user_view_type: "public",
      site_admin: false,
    },
    parents: [
      {
        sha: faker.string.alphanumeric(40),
        url: faker.internet.url(),
        html_url: faker.internet.url(),
      },
    ],
  };
};

// Generador principal
export const generateMockStats = (n = 3) => {
  const commits = Array.from({ length: n }, () => generateCommit());

  return {
    commitsCount: commits.length,
    commits,
  };
};
