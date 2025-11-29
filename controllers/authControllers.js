import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import gravatar from "gravatar";
import fs from "fs/promises";
import path from "path";
import User from "../models/user.js";

const { JWT_SECRET } = process.env;

const avatarsDir = path.resolve("public", "avatars");

export const register = async (req, res, next) => {
  try {
    const { email, password, subscription } = req.body;

    const existingUser = await User.findOne({
      where: { email },
    });

    if (existingUser) {
      return res.status(409).json({ message: "Email in use" });
    }

    const hashPassword = await bcrypt.hash(password, 10);

    const avatarURL = gravatar.url(email, {
      s: "250",
      d: "identicon",
      protocol: "https",
    });

    const result = await User.create({
      email,
      password: hashPassword,
      subscription: subscription || "starter",
      avatarURL,
      token: null,
    });

    res.status(201).json({
      user: {
        email: result.email,
        subscription: result.subscription,
      },
    });
  } catch (e) {
    next(e);
  }
};

export const login = async (req, res, next) => {
  try {
    const { email, password } = req.body;

    const user = await User.findOne({
      where: { email },
    });

    if (!user) {
      return res.status(401).json({ message: "Email or password is wrong" });
    }

    const isMatch = await bcrypt.compare(password, user.password);

    if (!isMatch) {
      return res.status(401).json({ message: "Email or password is wrong" });
    }

    const payload = {
      id: user.id,
    };

    const token = jwt.sign(payload, JWT_SECRET, { expiresIn: "1h" });

    user.token = token;
    await user.save();

    res.json({
      token,
      user: {
        email: user.email,
        subscription: user.subscription,
      },
    });
  } catch (e) {
    next(e);
  }
};

export const getCurrent = async (req, res, next) => {
  try {
    const { email, subscription } = req.user;

    res.json({
      email,
      subscription,
    });
  } catch (e) {
    next(e);
  }
};

export const logout = async (req, res, next) => {
  try {
    await User.update(
      { token: null },
      { where: { id: req.user.id } }
    );

    res.status(204).end();
  } catch (error) {
    next(error);
  }
};

export const updateAvatar = async (req, res, next) => {
  try {
    const { path: tempPath, originalname } = req.file;

    const filename = `${req.user.id}_${originalname}`;
    const avatarPath = path.join(avatarsDir, filename);

    await fs.rename(tempPath, avatarPath);

    const avatarURL = `/avatars/${filename}`;

    await User.update(
      { avatarURL },
      { where: { id: req.user.id } }
    );

    res.json({ avatarURL });
  } catch (e) {
    try {
      if (req.file?.path) {
        await fs.unlink(req.file.path);
      }
    } catch {}
    next(e);
  }
};
