import express from "express";

import {
  register,
  login,
  getCurrent,
  logout,
} from "../controllers/authControllers.js";

import validateBody from "../helpers/validateBody.js";
import {
  registerSchema,
  loginSchema,
} from "../schemas/authSchemas.js";

import authenticate from "../middlewares/authenticate.js";

const router = express.Router();

router.post("/register", validateBody(registerSchema), register);
router.post("/login", validateBody(loginSchema), login);
router.get("/current", authenticate, getCurrent);
router.post("/logout", authenticate, logout);

export default router;
