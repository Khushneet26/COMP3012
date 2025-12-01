// @ts-nocheck

/** USERS ***************************************************************/
const users = {
  1: { id: 1, uname: "alice", password: "alpha" },
  2: { id: 2, uname: "theo", password: "123" },
  3: { id: 3, uname: "prime", password: "123" },
  4: { id: 4, uname: "leerob", password: "123" },
};

/** POSTS ***************************************************************/
const posts = {
  101: {
    id: 101,
    title: "Mochido opens its new location in Coquitlam this week",
    link: "https://dailyhive.com/vancouver/mochido-coquitlam-open",
    description: "New mochi donut shop, Mochido, is set to open later this week.",
    creator: 1,
    subgroup: "food",
    timestamp: 1643648446955,
  },
  102: {
    id: 102,
    title: "2023 State of Databases for Serverless & Edge",
    link: "https://leerob.io/blog/backend",
    description: "An overview of databases that pair well with modern application and compute providers.",
    creator: 4,
    subgroup: "coding",
    timestamp: 1642611742010,
  },
};

/** COMMENTS ************************************************************/
const comments = {
  9001: {
    id: 9001,
    post_id: 102,
    creator: 1,
    description: "Actually I learned a lot :pepega:",
    timestamp: 1642691742010,
  },
};

/** VOTES ***************************************************************/
const votes = [
  { user_id: 2, post_id: 101, value: +1 },
  { user_id: 3, post_id: 101, value: +1 },
  { user_id: 4, post_id: 101, value: +1 },
  { user_id: 3, post_id: 102, value: -1 },
];

/** DEBUG ***************************************************************/
function debug() {
  console.log("==== DB DEBUG ====");
  console.log("users", users);
  console.log("posts", posts);
  console.log("comments", comments);
  console.log("votes", votes);
  console.log("==== DB DEBUG ====");
}

/** GET USER ************************************************************/
function getUser(id) {
  return users[id] || null;
}

function getUserByUsername(uname) {
  const match = Object.values(users).find((u) => u.uname === uname);
  return match || null;
}

/** VOTES UTILS *********************************************************/
function getVotesForPost(post_id) {
  return votes.filter((vote) => vote.post_id === post_id);
}

/** DECORATION LOGIC ****************************************************/
function decoratePost(post) {
  const postVotes = getVotesForPost(post.id);
  const score = postVotes.reduce((sum, v) => sum + v.value, 0);

  return {
    ...post,
    creator: users[post.creator] || { id: post.creator, uname: "Unknown" },
    votes: postVotes,
    score,
    comments: Object.values(comments)
      .filter((c) => c.post_id === post.id)
      .map((c) => ({
        ...c,
        creator: users[c.creator] || { id: c.creator, uname: "Unknown" },
      })),
  };
}

/** GET POSTS ***********************************************************/
function getPosts(n = 5, sub = undefined) {
  let all = Object.values(posts);
  if (sub) {
    all = all.filter((p) => p.subgroup === sub);
  }
  all.sort((a, b) => b.timestamp - a.timestamp);
  return all.slice(0, n).map((p) => decoratePost(p));
}

/** GET ONE POST ********************************************************/
function getPost(id) {
  const post = posts[id];
  if (!post) return null;
  return decoratePost(post);
}

/** CREATE POST *********************************************************/
function addPost(title, link, creator, description, subgroup) {
  const id = Math.max(...Object.keys(posts).map(Number)) + 1;

  const post = {
    id,
    title,
    link,
    description,
    creator: Number(creator),
    subgroup,
    timestamp: Date.now(),
  };

  posts[id] = post;

  // ALWAYS return decorated so delete/edit buttons show
  return decoratePost(post);
}

/** EDIT POST ***********************************************************/
function editPost(post_id, changes = {}) {
  let post = posts[post_id];
  if (!post) return;

  if (changes.title !== undefined) post.title = changes.title;
  if (changes.link !== undefined) post.link = changes.link;
  if (changes.description !== undefined) post.description = changes.description;
  if (changes.subgroup !== undefined) post.subgroup = changes.subgroup;
}

/** DELETE POST *********************************************************/
function deletePost(post_id) {
  delete posts[post_id];
}

/** SUBS ***************************************************************/
function getSubs() {
  return Array.from(new Set(Object.values(posts).map((p) => p.subgroup)));
}

/** ADD COMMENT *********************************************************/
function addComment(post_id, creator, description) {
  const id = Math.max(...Object.keys(comments).map(Number)) + 1;

  const comment = {
    id,
    post_id: Number(post_id),
    creator: Number(creator),
    description,
    timestamp: Date.now(),
  };

  comments[id] = comment;

  return {
    ...comment,
    creator: users[comment.creator] || { id: comment.creator, uname: "Unknown" },
  };
}

/** VOTING **************************************************************/
function setVote(post_id, user_id, value) {
  if (![ -1, 0, 1 ].includes(value)) return;

  const idx = votes.findIndex(
    (v) => v.post_id === post_id && v.user_id === user_id
  );

  if (idx === -1) {
    if (value !== 0) votes.push({ user_id, post_id, value });
  } else {
    if (value === 0) votes.splice(idx, 1);
    else votes[idx].value = value;
  }
}

/** EXPORTS *************************************************************/
export {
  debug,
  getUser,
  getUserByUsername,
  getPosts,
  getPost,
  addPost,
  editPost,
  deletePost,
  getSubs,
  addComment,
  decoratePost,
  setVote,
};
