import { useEffect, useState } from "react";
import axiosInstance from "@hooks/useAxiosInstance";
import { format, isSameDay, parse } from "date-fns";
import OfflineDateSelection from "./OfflineDateSelection";
import OfflineTimeSelection from "./OfflineTimeSelection";

const OfflineBookings = () => {
  const [selectedDate, setSelectedDate] = useState(new Date());
  const [selectedSlots, setSelectedSlots] = useState([]);
  const [customerName, setCustomerName] = useState("");
  const [customerContact, setCustomerContact] = useState("");
  const [offlineSlots, setOfflineSlots] = useState([]);
  const [bookedSlots, setBookedSlots] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [turf, setTurf] = useState(null);

  // Generate time slots based on turf's opening and closing times
  const generateAvailableTimes = () => {
    if (!turf || !turf.openTime || !turf.closeTime) return [];

    try {
      const openTime = turf.openTime.trim();
      const closeTime = turf.closeTime.trim();

      // Parse time in 12-hour or 24-hour format
      const parseTime = (timeStr) => {
        const isPM = /PM/i.test(timeStr);
        const isAM = /AM/i.test(timeStr);
        
        // Remove "AM" or "PM" if present
        const cleanTime = timeStr.replace(/\s*(AM|PM)/i, "").trim();
        const [hourStr, minStr] = cleanTime.split(":");
        
        let hour = Number(hourStr);
        const min = Number(minStr || 0);

        // Convert 12-hour to 24-hour format
        if (isPM && hour !== 12) {
          hour += 12;
        } else if (isAM && hour === 12) {
          hour = 0;
        }

        return { hour, min };
      };

      const openParsed = parseTime(openTime);
      const closeParsed = parseTime(closeTime);

      if (isNaN(openParsed.hour) || isNaN(closeParsed.hour)) {
        console.error('Invalid time format:', openTime, closeTime);
        return [];
      }

      const times = [];
      let currentHour = openParsed.hour;
      let currentMin = openParsed.min;

      // Generate 1-hour slots from opening to closing time
      while (
        currentHour < closeParsed.hour ||
        (currentHour === closeParsed.hour && currentMin < closeParsed.min)
      ) {
        times.push(
          `${currentHour.toString().padStart(2, "0")}:${(currentMin || 0)
            .toString()
            .padStart(2, "0")}`
        );
        currentHour += 1;
      }

      console.log("Generated time slots:", times, "From:", openTime, "To:", closeTime);
      return times.length > 0 ? times : [];
    } catch (err) {
      console.error("Error generating time slots:", err);
      return [];
    }
  };

  const availableTimes = generateAvailableTimes();

  const loadTurfAndBookings = async () => {
    try {
      const turfResponse = await axiosInstance.get("/api/owner/turf/all");
      if (turfResponse.data && turfResponse.data.length > 0) {
        setTurf(turfResponse.data[0]);
      }

      // Get all bookings (both offline and online)
      try {
        const bookingsResponse = await axiosInstance.get("/api/owner/bookings");
        const allBookings = bookingsResponse.data || [];
        
        // Separate offline blocks and online bookings
        const offline = allBookings.filter(b => b.bookingType === "Offline");
        const booked = allBookings.filter(b => b.bookingType === "Online");
        
        setOfflineSlots(offline);
        setBookedSlots(booked);
      } catch (err) {
        console.error("Error loading bookings:", err);
        setOfflineSlots([]);
        setBookedSlots([]);
      }
    } catch (err) {
      setError("Unable to load turf data");
      console.error(err);
    }
  };

  useEffect(() => {
    loadTurfAndBookings();
  }, []);

  const handleSubmit = async (e) => {
    if (e && e.preventDefault) e.preventDefault();
    setError("");
    setSuccess("");

    if (!selectedDate || selectedSlots.length === 0) {
      setError("Please select date and at least one time slot.");
      return;
    }

    if (!turf) {
      setError("No turf found. Please set up your turf first.");
      return;
    }

    try {
      setLoading(true);
      // Create an offline booking for each selected slot
      for (const slot of selectedSlots) {
        await axiosInstance.post("/api/owner/bookings/offline", {
          turfId: turf._id,
          selectedTurfDate: format(selectedDate, "yyyy-MM-dd"),
          startTime: slot,
          endTime: getNextHourTime(slot),
          customerName,
          customerContact,
        });
      }
      setSuccess(`Offline reservation created for ${selectedSlots.length} slot(s) successfully!`);
      setSelectedSlots([]);
      setCustomerName("");
      setCustomerContact("");
      await loadTurfAndBookings();
    } catch (err) {
      setError(err?.response?.data?.message || "Unable to create offline reservation.");
    } finally {
      setLoading(false);
    }
  };

  const handleDateChange = (date) => {
    setSelectedDate(date);
    setSelectedSlots([]);
  };

  const handleSlotToggle = (time) => {
    setSelectedSlots((prev) => {
      if (prev.includes(time)) {
        return prev.filter((slot) => slot !== time);
      } else {
        return [...prev, time].sort((a, b) => a.localeCompare(b));
      }
    });
  };

  const getOfflineSlotsForDate = () => {
    // Get offline blocks
    const offlineTimes = offlineSlots
      .filter((slot) => isSameDay(new Date(slot.startTime), selectedDate))
      .map((slot) => format(new Date(slot.startTime), "HH:mm"));
    
    // Get booked slots from online bookings
    const bookedTimes = bookedSlots
      .filter((slot) => isSameDay(new Date(slot.startTime), selectedDate))
      .map((slot) => format(new Date(slot.startTime), "HH:mm"));
    
    // Combine both
    return [...offlineTimes, ...bookedTimes];
  };

  const handleClear = () => {
    setSelectedSlots([]);
    setCustomerName("");
    setCustomerContact("");
    setError("");
    setSuccess("");
  };

  const getNextHourTime = (time24) => {
    const [h, m] = time24.split(":");
    const hour = (Number(h) + 1) % 24;
    return `${hour.toString().padStart(2, "0")}:${m}`;
  };

  const calculatePrice = (slots) => {
    if (!turf || !turf.pricing || !slots || slots.length === 0) return 0;
    
    try {
      let totalPrice = 0;
      
      // Calculate price for each selected slot individually
      slots.forEach((timeSlot) => {
        const startDate = new Date(selectedDate);
        const [hour, min] = timeSlot.split(":").map(Number);
        startDate.setHours(hour, min || 0, 0);
        
        const slotHour = startDate.getHours();
        const dayOfWeek = startDate.getDay();
        const isWeekend = dayOfWeek === 0 || dayOfWeek === 6;
        
        let hourlyRate;
        if (slotHour >= 6 && slotHour < 17) {
          hourlyRate = isWeekend ? turf.pricing.weekendMorning : turf.pricing.weekdayMorning;
        } else if (slotHour >= 17 && slotHour < 23) {
          hourlyRate = isWeekend ? turf.pricing.weekendEvening : turf.pricing.weekdayEvening;
        } else {
          hourlyRate = isWeekend ? turf.pricing.weekendMorning : turf.pricing.weekdayMorning;
        }
        
        totalPrice += hourlyRate;
      });
      
      console.log("Price Calculation - Selected Slots:", slots, "Total Price:", totalPrice);
      return totalPrice;
    } catch (err) {
      console.error("Error calculating price:", err);
      return 0;
    }
  };

  const getReservationSummary = () => {
    if (selectedSlots.length === 0) return null;

    const sortedSlots = [...selectedSlots].sort();
    const startTime = sortedSlots[0];
    const endTime = availableTimes[availableTimes.indexOf(sortedSlots[sortedSlots.length - 1]) + 1] || sortedSlots[sortedSlots.length - 1];
    
    const formatTo12h = (time24) => {
      const [h, m] = time24.split(":");
      const hour = Number(h);
      const suffix = hour >= 12 ? "PM" : "AM";
      const hour12 = hour % 12 === 0 ? 12 : hour % 12;
      return `${hour12.toString().padStart(2, "0")}:${m} ${suffix}`;
    };

    const totalPrice = calculatePrice(selectedSlots);

    return {
      date: format(selectedDate, "dd-MM-yyyy"),
      startTime: formatTo12h(startTime),
      endTime: endTime ? formatTo12h(endTime) : formatTo12h(sortedSlots[sortedSlots.length - 1]),
      duration: selectedSlots.length,
      totalPrice: totalPrice,
    };
  };

  return (
    <div className="bg-base-100 min-h-screen p-4 md:p-8">
      <div className="max-w-6xl mx-auto space-y-6">
        {/* Header */}
        <div>
          <h1 className="text-3xl md:text-4xl font-bold text-base-content mb-2">
            Reserve Turf
          </h1>
          <p className="text-base-content/60">
            {turf ? `Turf: ${turf.name}` : "Loading..."}
          </p>
        </div>

        {/* Date Selection */}
        <OfflineDateSelection
          selectedDate={selectedDate}
          handleDateChange={handleDateChange}
        />

        {/* Time Selection */}
        <div className="bg-base-100 rounded-lg border border-base-300 p-6">
          <OfflineTimeSelection
            availableTimes={availableTimes}
            selectedSlots={selectedSlots}
            handleSlotToggle={handleSlotToggle}
            bookedSlots={bookedSlots
              .filter((slot) => isSameDay(new Date(slot.startTime), selectedDate))
              .map((slot) => format(new Date(slot.startTime), "HH:mm"))}
            offlineSlots={offlineSlots
              .filter((slot) => isSameDay(new Date(slot.startTime), selectedDate))
              .map((slot) => format(new Date(slot.startTime), "HH:mm"))}
          />
        </div>

        {/* Reservation Summary */}
        {selectedSlots.length > 0 && (
          <div className="bg-base-200 rounded-lg p-6 text-base-content border border-base-300">
            <h3 className="text-lg font-bold mb-4 text-base-content">Your Reservation</h3>
            <div className="space-y-3">
              <div>
                <p className="text-base-content/60 text-sm font-medium">Date</p>
                <p className="font-semibold text-lg text-base-content">{getReservationSummary().date}</p>
              </div>
              <div>
                <p className="text-base-content/60 text-sm font-medium">Time</p>
                <p className="font-semibold text-lg text-base-content">
                  {getReservationSummary().startTime} to {getReservationSummary().endTime}
                </p>
              </div>
              <div>
                <p className="text-base-content/60 text-sm font-medium">Duration</p>
                <p className="font-semibold text-lg text-base-content">{getReservationSummary().duration} hour{getReservationSummary().duration > 1 ? 's' : ''}</p>
              </div>
              <div className="border-t border-base-300 pt-3">
                <p className="text-base-content/60 text-sm font-medium">Total Price</p>
                <p className="font-bold text-xl text-primary">₹{getReservationSummary().totalPrice} INR</p>
              </div>
            </div>
          </div>
        )}

        {/* Customer Information Section */}
        <div className="bg-base-100 rounded-lg border border-base-300 p-6">
          <h3 className="text-lg font-semibold mb-4 text-base-content">
            Customer Information (Optional)
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <input
              type="text"
              value={customerName}
              onChange={(e) => setCustomerName(e.target.value)}
              className="bg-base-100 border border-base-300 rounded-lg p-3 text-base-content placeholder-base-content/50 focus:outline-none focus:border-green-500 focus:ring-1 focus:ring-green-500"
              placeholder="Customer Name"
            />
            <input
              type="tel"
              value={customerContact}
              onChange={(e) => setCustomerContact(e.target.value)}
              className="bg-base-100 border border-base-300 rounded-lg p-3 text-base-content placeholder-base-content/50 focus:outline-none focus:border-green-500 focus:ring-1 focus:ring-green-500"
              placeholder="Contact Number"
            />
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex gap-3">
          <button
            onClick={handleSubmit}
            disabled={loading || selectedSlots.length === 0}
            className={`flex-1 py-3 px-6 rounded-lg font-semibold transition-all ${
              loading || selectedSlots.length === 0
                ? "btn-disabled"
                : "btn btn-primary"
            }`}
          >
            {loading ? "Creating..." : `Confirm Reservation (${selectedSlots.length})`}
          </button>
          <button
            onClick={handleClear}
            className="py-3 px-6 rounded-lg font-semibold border-2 border-base-300 text-base-content hover:bg-base-200 transition-all"
          >
            Clear
          </button>
        </div>

        {/* Messages */}
        {error && (
          <div className="bg-error/20 border border-error/50 rounded-lg p-4 text-error">
            {error}
          </div>
        )}
        {success && (
          <div className="bg-success/20 border border-success/50 rounded-lg p-4 text-success">
            {success}
          </div>
        )}

        {/* Offline Reservations List */}
        <div className="bg-base-100 rounded-lg border border-base-300 p-6">
          <h2 className="text-xl font-bold mb-4 text-base-content">
            Current Offline Reservations
          </h2>
          {offlineSlots.length === 0 ? (
            <div className="text-base-content/50 text-center py-8">
              No offline reservations yet. Create one above!
            </div>
          ) : (
            <div className="space-y-3">
              {[...offlineSlots]
                .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
                .map((slot) => (
                <div
                  key={slot._id}
                  className="bg-base-200 border border-base-300 rounded-lg p-4 grid grid-cols-1 md:grid-cols-5 gap-4"
                >
                  <div>
                    <p className="text-xs text-base-content/60 uppercase tracking-wide font-medium">
                      Date
                    </p>
                    <p className="text-base-content font-medium">
                      {format(new Date(slot.startTime), "dd MMM yyyy")}
                    </p>
                  </div>
                  <div>
                    <p className="text-xs text-base-content/60 uppercase tracking-wide font-medium">
                      Start Time
                    </p>
                    <p className="text-base-content font-medium">
                      {format(new Date(slot.startTime), "hh:mm a")}
                    </p>
                  </div>
                  <div>
                    <p className="text-xs text-base-content/60 uppercase tracking-wide font-medium">
                      End Time
                    </p>
                    <p className="text-base-content font-medium">
                      {format(new Date(slot.endTime), "hh:mm a")}
                    </p>
                  </div>
                  <div className="md:col-span-2">
                    <p className="text-xs text-base-content/60 uppercase tracking-wide font-medium">
                      Customer Name
                    </p>
                    <p className="text-base-content font-medium truncate">
                      {slot.customerName || "—"}
                    </p>
                  </div>
                  <div>
                    <p className="text-xs text-base-content/60 uppercase tracking-wide font-medium">
                      Contact Number
                    </p>
                    <p className="text-base-content font-medium">
                      {slot.customerContact || "—"}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default OfflineBookings;
