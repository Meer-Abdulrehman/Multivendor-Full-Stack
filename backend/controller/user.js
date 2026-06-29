const express = require("express");
const path = require("path");
const router = express.Router();
const fs = require("fs");
const ErrorHandler = require("../utils/ErrorHandler");
const upload = require("../multer");
const User = require("../model/user");
const jwt = require("jsonwebtoken");
const sendMail = require("../utils/sendMail");
const catchAsyncError = require("../middleware/catchAsyncError");
const sendToken = require("../utils/jwtToken");
const { isAuthenticated, isAdmin } = require("../middleware/auth");
const uploadToCloudinary = require("../utils/uploadToCloudinary");
const getDefaultAvatarUrl = require("../utils/defaultAvatar");

const getFrontendUrl = () => process.env.FRONTEND_URL || "http://localhost:5173";

const buildActivationEmail = (name, activationUrl) => ({
  subject: "Activate Your Multivendor Account",
  message: `Hello ${name},

Please activate your account using the link below:
${activationUrl}

This link expires in 15 minutes.

If you did not create this account, you can ignore this email.`,
  html: `
    <div style="font-family: Arial, sans-serif; line-height: 1.6; color: #111;">
      <p>Hello ${name},</p>
      <p>Please activate your account by clicking the button below:</p>
      <p>
        <a href="${activationUrl}" style="display:inline-block;padding:12px 20px;background:#2563eb;color:#fff;text-decoration:none;border-radius:6px;">
          Activate Account
        </a>
      </p>
      <p>If the button does not work, copy and paste this link into your browser:</p>
      <p style="word-break:break-all;">${activationUrl}</p>
      <p>This link expires in 15 minutes.</p>
    </div>
  `,
});

//  !!!!!!!!!!Create User Route!!!!!!!!!!!!!
router.post("/create-user", upload.single("file"), async (req, res, next) => {
  try {
    const { name, email, password } = req.body;
    const normalizedEmail = (email || "").trim().toLowerCase();

    if (!name || !normalizedEmail || !password) {
      return next(new ErrorHandler("Please provide name, email, and password", 400));
    }

    const userEmail = await User.findOne({ email: normalizedEmail });
    if (userEmail) return next(new ErrorHandler("User already exists", 400));

    let avatarUrl = getDefaultAvatarUrl(name);
    let usedDefaultAvatar = !req.file;

    if (req.file) {
      try {
        const result = await uploadToCloudinary(
          req.file.buffer,
          { folder: "user_avatars" },
          req.file.mimetype
        );
        avatarUrl = result.secure_url;
        usedDefaultAvatar = false;
      } catch (cloudError) {
        usedDefaultAvatar = true;
      }
    }

    const user = {
      name,
      email: normalizedEmail,
      password,
      avatar: avatarUrl,
    };

    const activationToken = createActivationToken(user);
    const activationUrl = `${getFrontendUrl()}/activation?token=${encodeURIComponent(activationToken)}`;
    const emailContent = buildActivationEmail(user.name, activationUrl);

    try {
      await sendMail({
        email: user.email,
        subject: emailContent.subject,
        message: emailContent.message,
        html: emailContent.html,
      });
    } catch (emailError) {
      return next(
        new ErrorHandler(
          emailError.message || "Failed to send activation email",
          500
        )
      );
    }

    return res.status(201).json({
      success: true,
      message: usedDefaultAvatar
        ? `Account created! Please check your email (${normalizedEmail}) to activate your account. A default avatar was used because image upload is currently unavailable.`
        : `Please check your email (${normalizedEmail}) to activate your account!`,
      avatar: avatarUrl,
    });
  } catch (err) {
    return next(new ErrorHandler(err.message, 500));
  }
});

//  Create Activation Token function
const createActivationToken = (user) => {
  if (!process.env.ACTIVATION_SECRET) {
    throw new Error("ACTIVATION_SECRET is missing in .env");
  }

  return jwt.sign(user, process.env.ACTIVATION_SECRET, {
    expiresIn: "15m",
  });
};

// ========== Activate User Route ==========
router.post(
  "/activation",
  catchAsyncError(async (req, res, next) => {
    const { activation_token } = req.body;

    if (!activation_token) {
      return next(new ErrorHandler("Activation token is required", 400));
    }

    let newUser;
    try {
      newUser = jwt.verify(activation_token, process.env.ACTIVATION_SECRET);
    } catch (err) {
      return next(new ErrorHandler("Activation token expired or invalid", 400));
    }

    const { name, email, password, avatar } = newUser;

    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return next(new ErrorHandler("User already exists", 400));
    }

    try {
      const user = await User.create({ name, email, avatar, password });
      sendToken(user, 201, res);
    } catch (createErr) {
      return next(
        new ErrorHandler(createErr.message || "Failed to create user", 500)
      );
    }
  })
);

//login API

router.post(
  "/login-user",
  catchAsyncError(async (req, res, next) => {
    try {
      const { email, password } = req.body;
      if (!email || !password) {
        return next(new ErrorHandler("Please provide the all fields!", 400));
      }

      const user = await User.findOne({ email }).select("+password");
      if (!user) {
        return next(new ErrorHandler("User does not exist", 400));
      }

      const isPasswordValid = await user.comparePassword(password);

      if (!isPasswordValid) {
        return next(
          new ErrorHandler("Please provide the correct information", 400)
        );
      }

      sendToken(user, 201, res);
    } catch (error) {
      return next(new ErrorHandler(error.message, 500));
    }
  })
);

//load user
router.get(
  "/getuser",
  isAuthenticated,
  catchAsyncError(async (req, res, next) => {
    try {
      const user = await User.findById(req.user.id);

      if (!user) {
        return next(new ErrorHandler("User doesn't exists", 400));
      }

      res.status(200).json({
        success: true,
        user,
      });
    } catch (error) {
      return next(new ErrorHandler(error.message, 500));
    }
  })
);

//logoout user

// logout user
router.get(
  "/logout",
  catchAsyncError(async (req, res, next) => {
    try {
      res.cookie("token", null, {
        expires: new Date(Date.now()),
        httpOnly: true,
        sameSite: "none", // must match login cookie
        secure: true, // must match login cookie
      });

      res.status(200).json({
        success: true,
        message: "Logged out successfully",
      });
    } catch (error) {
      return next(new ErrorHandler(error.message, 500));
    }
  })
);

//update User InFo
router.put(
  "/update-user-info",
  isAuthenticated,
  catchAsyncError(async (req, res, next) => {
    try {
      const { name, email, password, phoneNumber } = req.body;
      const user = await User.findOne({ email }).select("+password");
      if (!user) {
        return next(new ErrorHandler(error.message, 400));
      }

      const ValidPassword = await user.comparePassword(password);
      if (!ValidPassword) {
        return next(
          new ErrorHandler("Please,Provide the correct information!", 400)
        );
      }
      user.name = name;
      user.email = email;
      user.password = password;
      user.phoneNumber = phoneNumber;
      await user.save();
      res.status(201).json({
        success: true,
        user,
      });
    } catch (error) {
      return next(new ErrorHandler(error.message, 500));
    }
  })
);

//update user avatar
router.put(
  "/update-avatar",
  isAuthenticated,
  upload.single("avatar"),
  catchAsyncError(async (req, res, next) => {
    try {
      const user = await User.findById(req.user.id);
      if (!user) return next(new ErrorHandler("User not found", 404));

      if (!req.file) return next(new ErrorHandler("No file uploaded", 400));

      const result = await uploadToCloudinary(req.file.buffer, {
        folder: "users_avatars",
        width: 150,
        crop: "scale",
      }, req.file.mimetype);

      user.avatar = result.secure_url;
      await user.save();

      res.status(200).json({ success: true, user });
    } catch (error) {
      return next(
        new ErrorHandler(error.message || "Avatar upload failed", 500)
      );
    }
  })
);

//update user address

router.put(
  "/update-user-addresses",
  isAuthenticated,
  catchAsyncError(async (req, res, next) => {
    try {
      const user = await User.findById(req.user.id);

      const sameTypeAddress = user.addresses.find(
        (address) => address.addressType === req.body.addressType
      );
      if (sameTypeAddress) {
        return next(
          new ErrorHandler(`${req.body.addressType} address already exists`)
        );
      }

      const existsAddress = user.addresses.find(
        (address) => address._id === req.body._id
      );

      if (existsAddress) {
        Object.assign(existsAddress, req.body);
      } else {
        // add the new address to the array
        user.addresses.push(req.body);
      }

      await user.save();

      res.status(200).json({
        success: true,
        user,
      });
    } catch (error) {
      return next(new ErrorHandler(error.message, 500));
    }
  })
);

// delete user address
router.delete(
  "/delete-user-address/:id",
  isAuthenticated,
  catchAsyncError(async (req, res, next) => {
    try {
      const userId = req.user._id;
      const addressId = req.params.id;

      await User.updateOne(
        {
          _id: userId,
        },
        { $pull: { addresses: { _id: addressId } } }
      );

      const user = await User.findById(userId);

      res.status(200).json({ success: true, user });
    } catch (error) {
      return next(new ErrorHandler(error.message, 500));
    }
  })
);

// update user password
router.put(
  "/update-user-password",
  isAuthenticated,
  catchAsyncError(async (req, res, next) => {
    try {
      const user = await User.findById(req.user.id).select("+password");

      const isPasswordMatched = await user.comparePassword(
        req.body.oldPassword
      );

      if (!isPasswordMatched) {
        return next(new ErrorHandler("Old password is incorrect!", 400));
      }

      if (req.body.newPassword !== req.body.confirmPassword) {
        return next(
          new ErrorHandler("Password doesn't matched with each other!", 400)
        );
      }
      user.password = req.body.newPassword;

      await user.save();

      res.status(200).json({
        success: true,
        message: "Password updated successfully!",
      });
    } catch (error) {
      return next(new ErrorHandler(error.message, 500));
    }
  })
);

// find user infoormation with the userId
router.get(
  "/user-info/:id",
  catchAsyncError(async (req, res, next) => {
    try {
      const user = await User.findById(req.params.id);

      res.status(201).json({
        success: true,
        user,
      });
    } catch (error) {
      return next(new ErrorHandler(error.message, 500));
    }
  })
);

//get all Users ----> (Admin)
router.get(
  "/admin-all-users",
  isAuthenticated,
  isAdmin("Admin"),
  catchAsyncError(async (req, res, next) => {
    try {
      const users = await User.find().sort({
        createdAt: -1,
      });
      res.status(200).json({
        success: true,
        users,
      });
    } catch (error) {
      return next(new ErrorHandler(error.message, 500));
    }
  })
);
//DeleteUser ---admin
router.delete(
  "/admin-delete-user/:id",
  isAuthenticated,
  isAdmin("Admin"),
  catchAsyncError(async (req, res, next) => {
    try {
      const user = await User.findById(req.params.id);
      if (!user) {
        return next(
          new ErrorHandler(`User is not available with this ${id}!`, 400)
        );
      }
      await User.findByIdAndDelete(req.params.id);
      res.status(200).json({
        success: true,
        message: "User Deleted Successfully!",
      });
    } catch (error) {
      return next(new ErrorHandler(error.message, 500));
    }
  })
);
module.exports = router;
