const express = require("express");
const { body } = require("express-validator");
const {
  getUsers,
  getUserById,
  updateUser,
  deleteUser,
} = require("../controllers/userController");
const { protect } = require("../middleware/authMiddleware");
const { authorize } = require("../middleware/roleMiddleware");
const validate = require("../middleware/validateMiddleware");

const router = express.Router();

router.use(protect);
router.use(authorize("Admin"));

router.route("/").get(getUsers);

router
  .route("/:id")
  .get(getUserById)
  .put(
    [
      body("email").optional().isEmail().withMessage("Valid email is required"),
      body("role")
        .optional()
        .isIn(["Admin", "Manager", "Employee", "Recruiter"])
        .withMessage("Invalid role"),
    ],
    validate,
    updateUser
  )
  .delete(deleteUser);

module.exports = router;
