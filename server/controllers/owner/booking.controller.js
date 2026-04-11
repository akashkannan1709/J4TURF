import Booking from "../../models/booking.model.js";
import Turf from "../../models/turf.model.js";
import TimeSlot from "../../models/timeSlot.model.js";
import calculatePrice from "../../utils/calculatePrice.js";
import { format } from "date-fns";

const formatToHHmmA = (date) => {
  if (!date) return "N/A";
  try {
    const dateObj = new Date(date);
    const hours = dateObj.getHours();
    const minutes = dateObj.getMinutes();
    const ampm = hours >= 12 ? 'PM' : 'AM';
    const hour12 = hours % 12 || 12;
    const minutesStr = String(minutes).padStart(2, '0');
    const hourStr = String(hour12).padStart(2, '0');
    return `${hourStr}:${minutesStr} ${ampm}`;
  } catch (err) {
    console.error("Error formatting time:", err);
    return "N/A";
  }
};

export const getOwnerBookings = async (req, res) => {
  try {
    const ownerId = req.owner.id;

    // Find turfs owned by this owner
    const ownedTurfs = await Turf.find({ owner: ownerId }).select("_id");
    console.log(ownedTurfs.length, "ownedTurfs");

    if (ownedTurfs.length === 0) {
      console.log("No turfs found for this owner");
      return res.status(200).json([]);
    }

    const turfIds = ownedTurfs.map((turf) => turf._id);

    try {
      // Get online bookings
      const onlineBookings = await Booking.aggregate([
        {
          $match: {
            turf: { $in: turfIds },
          },
        },
        {
          $lookup: {
            from: "users",
            localField: "user",
            foreignField: "_id",
            as: "user",
          },
        },
        {
          $lookup: {
            from: "turves",
            localField: "turf",
            foreignField: "_id",
            as: "turf",
          },
        },
        {
          $lookup: {
            from: "timeslots",
            localField: "timeSlot",
            foreignField: "_id",
            as: "timeSlot",
          },
        },
        { $unwind: { path: "$user", preserveNullAndEmptyArrays: true } },
        { $unwind: { path: "$turf", preserveNullAndEmptyArrays: true } },
        { $unwind: { path: "$timeSlot", preserveNullAndEmptyArrays: true } },
        {
          $project: {
            id: "$_id",
            turfName: { $ifNull: ["$turf.name", "Unknown Turf"] },
            userName: { $ifNull: ["$user.name", "Unknown User"] },
            totalPrice: 1,
            bookingDate: "$createdAt",
            duration: {
              $cond: [
                { $and: ["$timeSlot.startTime", "$timeSlot.endTime"] },
                {
                  $divide: [
                    { $subtract: ["$timeSlot.endTime", "$timeSlot.startTime"] },
                    1000 * 60 * 60,
                  ],
                },
                0,
              ],
            },
            startTime: { $ifNull: ["$timeSlot.startTime", new Date()] },
            endTime: { $ifNull: ["$timeSlot.endTime", new Date()] },
            paymentMethod: "Online",
            bookingType: "Online",
            customerContact: { $ifNull: ["$timeSlot.customerContact", ""] },
          },
        },
      ]);

      // Format online booking times
      const formattedOnlineBookings = onlineBookings.map((booking) => ({
        ...booking,
        startTimeFormatted: formatToHHmmA(booking.startTime),
        endTimeFormatted: formatToHHmmA(booking.endTime),
      }));

      console.log("Online bookings:", onlineBookings.length);

      // Get offline bookings separately
      let offlineBookings = [];
      try {
        offlineBookings = await TimeSlot.find({
          turf: { $in: turfIds },
          isOffline: true,
        })
          .populate("turf", "name pricing pricePerHour")
          .lean();

        offlineBookings = offlineBookings.map((slot) => {
          const duration = (slot.endTime - slot.startTime) / (1000 * 60 * 60);
          // Use the new pricing structure with calculatePrice
          const totalPrice = calculatePrice(slot.startTime, slot.endTime, slot.turf?.pricing);
          
          return {
            id: slot._id,
            turfName: slot.turf?.name || "Unknown Turf",
            userName: slot.customerName || "Offline Booking",
            totalPrice: totalPrice,
            bookingDate: slot.createdAt,
            duration: duration,
            startTime: slot.startTime,
            endTime: slot.endTime,
            startTimeFormatted: formatToHHmmA(slot.startTime),
            endTimeFormatted: formatToHHmmA(slot.endTime),
            paymentMethod: "Offline",
            bookingType: "Offline",
            customerContact: slot.customerContact || "",
          };
        });

        console.log("Offline bookings:", offlineBookings.length);
      } catch (offlineErr) {
        console.error("Error fetching offline bookings:", offlineErr);
      }

      // Combine and sort by date
      const allBookings = [...formattedOnlineBookings, ...offlineBookings].sort(
        (a, b) => new Date(b.bookingDate) - new Date(a.bookingDate)
      );

      return res.status(200).json(allBookings);
    } catch (aggregateErr) {
      console.error("Error in aggregation:", aggregateErr);
      // Fallback: return empty array with proper error handling
      return res.status(200).json([]);
    }
  } catch (error) {
    console.error("Error in getOwnerBookings:", error);
    res
      .status(500)
      .json({ message: "Error fetching bookings", error: error.message });
  }
};

export const createOwnerOfflineSlot = async (req, res) => {
  try {
    const ownerId = req.owner.id;
    const { turfId, selectedTurfDate, startTime, endTime, customerName = "", customerContact = "" } = req.body;

    if (!turfId || !selectedTurfDate || !startTime || !endTime) {
      return res
        .status(400)
        .json({ message: "turfId, selectedTurfDate, startTime and endTime are required" });
    }

    const turf = await Turf.findOne({ _id: turfId, owner: ownerId });
    if (!turf) {
      return res.status(404).json({ message: "Turf not found or unauthorized" });
    }

    // Parse times without adding adjustment offset
    const turfDate = new Date(selectedTurfDate);
    const [startHour, startMinute] = startTime.split(":").map(Number);
    const [endHour, endMinute] = endTime.split(":").map(Number);
    
    const adjustedStartTime = new Date(turfDate);
    adjustedStartTime.setHours(startHour, startMinute, 0);
    
    const adjustedEndTime = new Date(turfDate);
    adjustedEndTime.setHours(endHour, endMinute, 0);

    if (adjustedEndTime <= adjustedStartTime) {
      return res.status(400).json({ message: "End time must be after start time" });
    }

    // Check for conflicts with both offline blocks AND user bookings
    const conflictWithOffline = await TimeSlot.findOne({
      turf: turfId,
      isOffline: true,
      startTime: { $lt: adjustedEndTime },
      endTime: { $gt: adjustedStartTime },
    });

    // Also check for conflicts with user bookings (check timeSlots that are NOT isOffline)
    const bookingConflict = await TimeSlot.findOne({
      turf: turfId,
      isOffline: { $ne: true },
      startTime: { $lt: adjustedEndTime },
      endTime: { $gt: adjustedStartTime },
    });

    if (conflictWithOffline || bookingConflict) {
      console.log("Conflict found:", { 
        conflictWithOffline: conflictWithOffline ? { startTime: conflictWithOffline.startTime, endTime: conflictWithOffline.endTime } : null,
        bookingConflict: bookingConflict ? { startTime: bookingConflict.startTime, endTime: bookingConflict.endTime } : null,
        requestTime: { startTime: adjustedStartTime, endTime: adjustedEndTime }
      });
      return res.status(409).json({ message: "Time slot overlaps an existing booking or offline block" });
    }

    const offlineSlot = await TimeSlot.create({
      turf: turfId,
      startTime: adjustedStartTime,
      endTime: adjustedEndTime,
      isOffline: true,
      customerName,
      customerContact,
    });

    return res.status(201).json({ message: "Offline slot created", offlineSlot });
  } catch (error) {
    console.error("Error in createOwnerOfflineSlot:", error);
    return res.status(500).json({ message: error.message });
  }
};

export const getOwnerOfflineSlots = async (req, res) => {
  try {
    const ownerId = req.owner.id;
    const ownedTurfs = await Turf.find({ owner: ownerId }).select("_id");
    const turfIds = ownedTurfs.map((t) => t._id);

    const offlineSlots = await TimeSlot.find({ turf: { $in: turfIds }, isOffline: true })
      .populate("turf", "name")
      .sort({ startTime: 1 });

    return res.status(200).json({ offlineSlots });
  } catch (error) {
    console.error("Error in getOwnerOfflineSlots:", error);
    return res.status(500).json({ message: error.message });
  }
};

export const deleteOwnerBooking = async (req, res) => {
  try {
    const ownerId = req.owner.id;
    const { bookingId } = req.params;

    // Find the booking
    const booking = await Booking.findById(bookingId).populate("turf");

    if (!booking) {
      return res.status(404).json({ message: "Booking not found" });
    }

    // Verify ownership
    if (booking.turf.owner.toString() !== ownerId) {
      return res.status(403).json({ message: "Unauthorized" });
    }

    // Delete the booking and its timeslot
    await Booking.deleteOne({ _id: bookingId });
    await TimeSlot.deleteOne({ _id: booking.timeSlot });

    return res.status(200).json({ message: "Booking canceled successfully" });
  } catch (error) {
    console.error("Error in deleteOwnerBooking:", error);
    return res.status(500).json({ message: error.message });
  }
};

export const deleteOwnerOfflineSlot = async (req, res) => {
  try {
    const ownerId = req.owner.id;
    const { offlineSlotId } = req.params;

    // Find the offline slot
    const slot = await TimeSlot.findById(offlineSlotId).populate("turf");

    if (!slot) {
      return res.status(404).json({ message: "Offline slot not found" });
    }

    // Verify it's an offline slot
    if (!slot.isOffline) {
      return res.status(400).json({ message: "This is not an offline slot" });
    }

    // Verify ownership
    if (slot.turf.owner.toString() !== ownerId) {
      return res.status(403).json({ message: "Unauthorized" });
    }

    // Delete the offline slot
    await TimeSlot.deleteOne({ _id: offlineSlotId });

    return res.status(200).json({ message: "Offline slot canceled successfully" });
  } catch (error) {
    console.error("Error in deleteOwnerOfflineSlot:", error);
    return res.status(500).json({ message: error.message });
  }
};
