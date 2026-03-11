const express = require("express");
const router = express.Router();

const { registerUser, loginUser, loginAdminUser } = require("../controllers/authController");

router.post("/register", registerUser);
router.post("/login", loginUser);
router.post("/admin/login", loginAdminUser);

module.exports = router;