// @ts-nocheck
import express from "express";
import * as database from "../controller/postController";
import { ensureAuthenticated } from "../middleware/checkAuth";

const router = express.Router();

/* ================================
   SHOW RECENT POSTS
================================ */
router.get("/", async (req, res) => {
  const posts = await database.getPosts(20);
  const user = req.user;
  res.render("posts", { posts, user });
});

/* ================================
   CREATE POST (FORM)
================================ */
router.get("/create", ensureAuthenticated, (req, res) => {
  res.render("createPosts", {
    user: req.user,
    mode: "create",
    error: null,
    form: { title: "", link: "", description: "", subgroup: "" },
  });
});

/* ================================
   CREATE POST (ACTION)
================================ */
router.post("/create", ensureAuthenticated, async (req, res) => {
  const user = req.user;
  const { title, link, description, subgroup } = req.body;

  if (!link.trim() && !description.trim()) {
    return res.status(400).render("createPosts", {
      user,
      mode: "create",
      error: "Please provide at least a link or a description.",
      form: { title, link, description, subgroup },
    });
  }

  if (!subgroup.trim()) {
    return res.status(400).render("createPosts", {
      user,
      mode: "create",
      error: "Please enter a subgroup for this post.",
      form: { title, link, description, subgroup },
    });
  }

  // FIXED: USE addPost INSTEAD OF createPost
  const newPost = await database.addPost(
    title.trim() || "(no title)",
    link.trim() || "",
    user.id,
    description.trim() || "",
    subgroup.trim()
  );

  res.redirect(`/posts/show/${newPost.id}`);
});

/* ================================
   SHOW SINGLE POST
================================ */
router.get("/show/:postid", async (req, res) => {
  const postId = Number(req.params.postid);
  const post = await database.getPost(postId);
  const user = req.user;

  if (!post) return res.status(404).send("Post not found");

  let userVote = 0;
  if (user && post.votes) {
    const existing = post.votes.find((v) => v.user_id === user.id);
    userVote = existing ? existing.value : 0;
  }

  res.render("individualPost", { post, user, userVote });
});

/* ================================
   EDIT FORM
================================ */
router.get("/edit/:postid", ensureAuthenticated, async (req, res) => {
  const postId = Number(req.params.postid);
  const post = await database.getPost(postId);
  const user = req.user;

  if (!post) return res.status(404).send("Post not found");
  if (!user || post.creator.id !== user.id)
    return res.redirect(`/posts/show/${postId}`);

  res.render("createPosts", {
    user,
    mode: "edit",
    postId,
    error: null,
    form: {
      title: post.title,
      link: post.link,
      description: post.description,
      subgroup: post.subgroup,
    },
  });
});

/* ================================
   EDIT ACTION
================================ */
router.post("/edit/:postid", ensureAuthenticated, async (req, res) => {
  const postId = Number(req.params.postid);
  const post = await database.getPost(postId);
  const user = req.user;

  if (!post) return res.status(404).send("Post not found");
  if (post.creator.id !== user.id) return res.redirect(`/posts/show/${postId}`);

  const { title, link, description, subgroup } = req.body;

  // FIXED: USE editPost INSTEAD OF updatePost
  await database.editPost(postId, {
    title: title.trim(),
    link: link.trim(),
    description: description.trim(),
    subgroup: subgroup.trim(),
  });

  res.redirect(`/posts/show/${postId}`);
});

/* ================================
   DELETE CONFIRMATION
================================ */
router.get("/deleteconfirm/:postid", ensureAuthenticated, async (req, res) => {
  const postId = Number(req.params.postid);
  const post = await database.getPost(postId);
  const user = req.user;

  if (!post) return res.status(404).send("Post not found");
  if (post.creator.id !== user.id) return res.redirect(`/posts/show/${postId}`);

  res.render("deletePost", { post, user });
});

/* ================================
   DELETE ACTION
================================ */
router.post("/delete/:postid", ensureAuthenticated, async (req, res) => {
  const postId = Number(req.params.postid);
  const post = await database.getPost(postId);
  const user = req.user;

  if (!post) return res.status(404).send("Post not found");
  if (post.creator.id !== user.id) return res.redirect(`/posts/show/${postId}`);

  if (req.body.action === "cancel")
    return res.redirect(`/posts/show/${postId}`);

  const sub = post.subgroup;
  await database.deletePost(postId);

  res.redirect(`/subs/show/${encodeURIComponent(sub)}`);
});

/* ================================
   ADD COMMENT
================================ */
router.post("/comment-create/:postid", ensureAuthenticated, async (req, res) => {
  const postId = Number(req.params.postid);
  const user = req.user;

  if (req.body.description?.trim()) {
    await database.addComment(postId, user.id, req.body.description.trim());
  }

  res.redirect(`/posts/show/${postId}`);
});

/* ================================
   VOTE
================================ */
router.post("/vote/:postid", ensureAuthenticated, async (req, res) => {
  const postId = Number(req.params.postid);
  const user = req.user;
  const value = Number(req.body.setvoteto);

  const safeValue = [-1, 0, 1].includes(value) ? value : 0;

  await database.setVote(postId, user.id, safeValue);

  res.redirect(`/posts/show/${postId}`);
});

export default router;
