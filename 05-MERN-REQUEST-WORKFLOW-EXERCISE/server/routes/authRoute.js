const router = require("express").Router();
const controller = require("../controller/authController");
const { protect } = require("../middleware/authMiddleware");
router.post("/register", controller.register);
router.post("/login", controller.login);
router.post("/logout", controller.logout);
router.get("/me", protect, controller.me);
module.exports = router;