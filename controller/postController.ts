// @ts-nocheck
import {
  addPost as dbAddPost,
  editPost as dbEditPost,
  getPost as dbGetPost,
  getPosts as dbGetPosts,
  deletePost as dbDeletePost,
  addComment as dbAddComment,
  getSubs as dbGetSubs,
  setVote as dbSetVote,
} from "../fake-db";

/* GET MULTIPLE POSTS */
export async function getPosts(limit = 20, sub = undefined) {
  return dbGetPosts(limit, sub);
}

/* GET SINGLE POST */
export async function getPost(postId) {
  return dbGetPost(postId);
}

/* CREATE POST */
export async function addPost(title, link, creatorId, description, subgroup) {
  return dbAddPost(title, link, creatorId, description, subgroup);
}

/* UPDATE POST */
export async function editPost(postId, changes) {
  return dbEditPost(postId, changes);
}

/* DELETE POST */
export async function deletePost(postId) {
  return dbDeletePost(postId);
}

/* ADD COMMENT */
export async function addComment(postId, creatorId, description) {
  return dbAddComment(postId, creatorId, description);
}

export async function getSubs() {
  return dbGetSubs();
}

/* SET VOTE */
export async function setVote(postId, userId, value) {
  return dbSetVote(postId, userId, value);
}
