import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import gravatar from "gravatar";
import fs from "fs/promises";
import path from "path";
import User from "../models/user.js";
import { nanoid } from "nanoid";
import { sendVerificationEmail } from "../services/emailService.js";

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

    const verificationToken = nanoid();

    const newUser = await User.create({
      email,
      password: hashPassword,
      subscription: subscription || "starter",
      avatarURL,
      token: null,
      verify: false,
      verificationToken,
    });

    await sendVerificationEmail(email, verificationToken);

    res.status(201).json({
      user: {
        email: newUser.email,
        subscription: newUser.subscription,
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

    if (!user.verify) {
      return res.status(401).json({ message: "Email is not verified" });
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
    await User.update({ token: null }, { where: { id: req.user.id } });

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

    await User.update({ avatarURL }, { where: { id: req.user.id } });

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

export const verifyEmail = async (req, res, next) => {
  try {
    const { verificationToken } = req.params;

    const user = await User.findOne({
      where: { verificationToken },
    });

    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    await user.update({
      verify: true,
      verificationToken: null,
    });

    res.status(200).json({
      message: "Verification successful",
    });
  } catch (e) {
    next(e);
  }
};

export const resendVerifyEmail = async (req, res, next) => {
  try {
    const { email } = req.body;

    if (!email) {
      return res.status(400).json({
        message: "missing required field email",
      });
    }

    const user = await User.findOne({
      where: { email },
    });

    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    if (user.verify) {
      return res
        .status(400)
        .json({ message: "Verification has already been passed" });
    }

    let { verificationToken } = user;

    if (!verificationToken) {
      verificationToken = nanoid();
      await user.update({ verificationToken });
    }

    await sendVerificationEmail(email, verificationToken);

    res.status(200).json({
      message: "Verification email sent",
    });
  } catch (e) {
    next(e);
  }
};
