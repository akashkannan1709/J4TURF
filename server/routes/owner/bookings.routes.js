import express from "express";
import {
  getOwnerBookings,
  createOwnerOfflineSlot,
  getOwnerOfflineSlots,
  deleteOwnerBooking,
  deleteOwnerOfflineSlot,
} from "../../controllers/owner/booking.controller.js";
import verifyOwnerToken from "../../middleware/jwt/owner.middleware.js";

const bookingsRouter = express.Router();
bookingsRouter.get("/", verifyOwnerToken, getOwnerBookings);
bookingsRouter.get("/offline", verifyOwnerToken, getOwnerOfflineSlots);
bookingsRouter.post("/offline", verifyOwnerToken, createOwnerOfflineSlot);
bookingsRouter.delete("/:bookingId", verifyOwnerToken, deleteOwnerBooking);
bookingsRouter.delete("/offline/:offlineSlotId", verifyOwnerToken, deleteOwnerOfflineSlot);

export default bookingsRouter;