import Booking from "../../models/booking.model.js";
import TimeSlot from "../../models/timeSlot.model.js";
import Turf from "../../models/turf.model.js";
import calculatePrice from "../../utils/calculatePrice.js";

export const getOwnerBookings = async (req, res) => {
  try {
    const ownerId = req.owner.id;
    const ownedTurfs = await Turf.find({ owner: ownerId }).select("_id");
    const turfIds = ownedTurfs.map((turf) => turf._id);

    // Get online bookings with better error handling
    const onlineBookings = await Booking.find({ turf: { $in: turfIds } })
      .populate("user", "name phone email")
      .populate("turf", "name location")
      .populate("timeSlot")
      .lean();

    const formattedOnline = onlineBookings
      .filter(b => b.timeSlot) // Only include bookings with valid timeSlot
      .map(booking => ({
        id: booking._id,
        turfName: booking.turf.name,
        userName: booking.user?.name || "Unknown User",
        totalPrice: booking.totalPrice,
        bookingDate: booking.createdAt,
        startTime: booking.timeSlot.startTime,
        endTime: booking.timeSlot.endTime,
        duration: (booking.timeSlot.endTime - booking.timeSlot.startTime) / 3600000,
        paymentMethod: "Online",
        bookingType: "Online",
        customerContact: booking.user?.phone || booking.user?.email || "N/A"
      }));

    // Get offline bookings
    const offlineBookings = await TimeSlot.find({ turf: { $in: turfIds }, isOffline: true })
      .populate("turf", "name location pricing")
      .lean();
    
    const formattedOffline = offlineBookings.map(slot => ({
      id: slot._id,
      turfName: slot.turf?.name,
      userName: slot.customerName || "Offline User",
      totalPrice: calculatePrice(slot.startTime, slot.endTime, slot.turf?.pricing),
      bookingDate: slot.createdAt,
      startTime: slot.startTime,
      endTime: slot.endTime,
      duration: (slot.endTime - slot.startTime) / 3600000,
      paymentMethod: "Offline",
      bookingType: "Offline",
      customerContact: slot.customerContact || "N/A"
    }));

    const allBookings = [...formattedOnline, ...formattedOffline].sort((a, b) => b.bookingDate - a.bookingDate);
    return res.status(200).json(allBookings);
  } catch (error) {
    console.error("Error fetching bookings:", error);
    res.status(500).json({ message: "Error fetching bookings", error: error.message });
  }
};

export const createOwnerOfflineSlot = async (req, res) => {
  try {
    const ownerId = req.owner.id;
    const { turfId, startTime, endTime, selectedTurfDate, customerName, customerContact } = req.body;

    // Verify owner owns this turf
    const turf = await Turf.findOne({ _id: turfId, owner: ownerId });
    if (!turf) {
      return res.status(403).json({ message: "Unauthorized: This turf doesn't belong to you" });
    }

    // Combine date and time strings into ISO datetime
    const startDateTime = new Date(`${selectedTurfDate}T${startTime}:00`);
    const endDateTime = new Date(`${selectedTurfDate}T${endTime}:00`);

    if (isNaN(startDateTime.getTime()) || isNaN(endDateTime.getTime())) {
      return res.status(400).json({ message: "Invalid date or time format" });
    }

    // Check for conflicting slots (both online and offline)
    const conflictSlot = await TimeSlot.findOne({
      turf: turfId,
      $or: [
        { startTime: { $lt: endDateTime }, endTime: { $gt: startDateTime } },
      ],
    });

    if (conflictSlot) {
      return res.status(409).json({ message: "Slot conflicts with an existing booking" });
    }

    const offlineSlot = await TimeSlot.create({
      turf: turfId,
      startTime: startDateTime,
      endTime: endDateTime,
      isOffline: true,
      customerName,
      customerContact,
    });

    return res.status(201).json({ success: true, message: "Offline slot created", slot: offlineSlot });
  } catch (error) {
    console.error("Error creating offline slot:", error);
    res.status(500).json({ message: "Error creating offline slot", error: error.message });
  }
};

export const getOwnerOfflineSlots = async (req, res) => {
  try {
    const ownerId = req.owner.id;
    const ownedTurfs = await Turf.find({ owner: ownerId }).select("_id");
    const turfIds = ownedTurfs.map((turf) => turf._id);

    const offlineSlots = await TimeSlot.find({ turf: { $in: turfIds }, isOffline: true })
      .populate("turf", "name location")
      .sort({ startTime: -1 });

    const formatted = offlineSlots.map(slot => ({
      id: slot._id,
      turfId: slot.turf._id,
      turfName: slot.turf.name,
      location: slot.turf.location,
      customerName: slot.customerName || "N/A",
      customerContact: slot.customerContact || "N/A",
      startTime: slot.startTime,
      endTime: slot.endTime,
      duration: (slot.endTime - slot.startTime) / 3600000,
    }));

    return res.status(200).json(formatted);
  } catch (error) {
    console.error("Error fetching offline slots:", error);
    res.status(500).json({ message: "Error fetching offline slots", error: error.message });
  }
};

export const deleteOwnerBooking = async (req, res) => {
  try {
    const ownerId = req.owner.id;
    const { bookingId } = req.params;

    // Verify the booking belongs to owner's turf
    const booking = await Booking.findById(bookingId).populate("turf");
    if (!booking) {
      return res.status(404).json({ message: "Booking not found" });
    }

    if (booking.turf.owner.toString() !== ownerId) {
      return res.status(403).json({ message: "Unauthorized: Can only delete your own bookings" });
    }

    // Delete the booking and associated time slot
    await TimeSlot.deleteOne({ _id: booking.timeSlot });
    await Booking.deleteOne({ _id: bookingId });

    return res.status(200).json({ success: true, message: "Booking deleted successfully" });
  } catch (error) {
    console.error("Error deleting booking:", error);
    res.status(500).json({ message: "Error deleting booking", error: error.message });
  }
};

export const deleteOwnerOfflineSlot = async (req, res) => {
  try {
    const ownerId = req.owner.id;
    const { offlineSlotId } = req.params;

    // Verify the slot belongs to owner's turf
    const slot = await TimeSlot.findById(offlineSlotId).populate("turf");
    if (!slot) {
      return res.status(404).json({ message: "Offline slot not found" });
    }

    if (!slot.isOffline) {
      return res.status(400).json({ message: "This is not an offline slot" });
    }

    if (slot.turf.owner.toString() !== ownerId) {
      return res.status(403).json({ message: "Unauthorized: Can only delete your own slots" });
    }

    await TimeSlot.deleteOne({ _id: offlineSlotId });

    return res.status(200).json({ success: true, message: "Offline slot deleted successfully" });
  } catch (error) {
    console.error("Error deleting offline slot:", error);
    res.status(500).json({ message: "Error deleting offline slot", error: error.message });
  }
};