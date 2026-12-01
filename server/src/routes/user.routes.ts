import { Router } from "express";
import {
  changeCurrentPassword,
  deleteCustomer,
  getAllUsers,
  getCurrentUser,
  loginUser,
  logOutUser,
  refreshAccessToken,
  registerUser,
} from "../controllers/user.controller";
import {
  addUserAddress,
  deleteUserAddress,
  getUserAddresses,
  setDefaultUserAddress,
  updateUserAddress,
} from "../controllers/userAddress.controller";
import { isAuthenticated } from "../middlewares/auth.middleware";
import { authorizeRoles } from "../middlewares/role.middleware";
import { registerSchema } from "../middlewares/user.validator";
import { validate } from "../middlewares/validate.middleware";

const router = Router();

router.route("/register").post(validate(registerSchema), registerUser);
router.route("/login").post(loginUser);

//secure route
router.route("/logout").post(isAuthenticated, logOutUser);
router.route("/refresh/token").post(refreshAccessToken);
router.route("/change/password").patch(isAuthenticated, changeCurrentPassword);
router.route("/current/user").get(isAuthenticated, getCurrentUser);
router.route("/").get(isAuthenticated, authorizeRoles("ADMIN"), getAllUsers);
router
  .route("/:id")
  .delete(isAuthenticated, authorizeRoles("ADMIN"), deleteCustomer);

// User shipping addresses
router
  .route("/addresses")
  .get(isAuthenticated, getUserAddresses)
  .post(isAuthenticated, addUserAddress);

router
  .route("/addresses/:addressId")
  .patch(isAuthenticated, updateUserAddress)
  .delete(isAuthenticated, deleteUserAddress);

router
  .route("/addresses/:addressId/default")
  .patch(isAuthenticated, setDefaultUserAddress);

export default router;
