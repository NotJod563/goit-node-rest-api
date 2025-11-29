import express from "express";

import {
  register,
  login,
  getCurrent,
  logout,
  updateAvatar,
} from "../controllers/authControllers.js";

import validateBody from "../helpers/validateBody.js";
import {
  registerSchema,
  loginSchema,
} from "../schemas/authSchemas.js";

import authenticate from "../middlewares/authenticate.js";
import upload from "../middlewares/upload.js";

const router = express.Router();

router.post("/register", validateBody(registerSchema), register);

router.post("/login", validateBody(loginSchema), login);

router.get("/current", authenticate, getCurrent);

router.post("/logout", authenticate, logout);

router.patch(
  "/avatars",
  authenticate,
  upload.single("avatar"),
  updateAvatar
);

export default router;
