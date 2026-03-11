const User = require("../models/User");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");

/* ========= REGISTER ========= */

exports.registerUser = async (req, res) => {

  try {

    const { name, email, password } = req.body;

    if (!name || !email || !password) {
      return res.status(400).json({
        message: "Name, email, and password are required"
      });
    }

    // check existing user
    const existingUser = await User.findOne({ email });

    if (existingUser) {
      return res.status(400).json({
        message: "User already exists"
      });
    }

    // hash password
    const hashedPassword = await bcrypt.hash(password, 10);

    // save user in MongoDB
    const user = await User.create({
      name,
      email,
      password: hashedPassword,
      role: "user"
    });

    res.status(201).json({
      message: "User Registered Successfully",
      user: {
        _id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
      }
    });

  } catch (error) {

    console.log(error);

    res.status(500).json({
      message: "Register Error"
    });

  }
};


/* ========= LOGIN ========= */

const authenticateUser = async ({ email, password, requiredRole }) => {
  const user = await User.findOne({ email });

  if (!user) {
    return { status: 400, body: { message: "User not found" } };
  }

  const isMatch = await bcrypt.compare(password, user.password);

  if (!isMatch) {
    return { status: 400, body: { message: "Invalid Password" } };
  }

  if (requiredRole && user.role !== requiredRole) {
    return {
      status: 403,
      body: { message: "You do not have permission to access the admin portal" }
    };
  }

  const token = jwt.sign(
    { id: user._id, role: user.role },
    process.env.JWT_SECRET || "secret",
    { expiresIn: "1d" }
  );

  return {
    status: 200,
    body: {
      message: "Login Successful",
      token,
      user: {
        _id: user._id,
        name: user.name,
        email: user.email,
        role: user.role
      }
    }
  };
};

exports.loginUser = async (req, res) => {

  try {

    const { email, password } = req.body;
    const result = await authenticateUser({ email, password });

    res.status(result.status).json(result.body);

  } catch (error) {

    console.log(error);

    res.status(500).json({
      message: "Login Error"
    });

  }

};

exports.loginAdminUser = async (req, res) => {

  try {

    const { email, password } = req.body;
    const result = await authenticateUser({
      email,
      password,
      requiredRole: "admin"
    });

    res.status(result.status).json(result.body);

  } catch (error) {

    console.log(error);

    res.status(500).json({
      message: "Admin Login Error"
    });

  }

};

// exports.registerUser = (req, res) => {

//   const { name, email, password } = req.body;

//   res.json({
//     message: "Register API working",
//     user: { name, email }
//   });

// };


// exports.loginUser = (req, res) => {

//   const { email, password } = req.body;

//   res.json({
//     message: "Login API working",
//     token: "dummy-jwt-token"
//   });

// };