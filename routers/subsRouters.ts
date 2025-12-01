// @ts-nocheck
import express from "express";
import * as database from "../controller/postController";

const router = express.Router();

// List all subs that have at least one post
router.get("/list", async (req, res) => {
  const subs = await database.getSubs();
  const user = req.user;

  // sort alphabetically to keep things predictable
  subs.sort((a: string, b: string) => a.localeCompare(b));

  res.render("subs", { subs, user });
});

// Show posts for a single sub
router.get("/show/:subname", async (req, res) => {
  const subname = req.params.subname;
  const posts = await database.getPosts(20, subname);
  const user = req.user;

  res.render("sub", { subname, posts, user });
});

export default router;
