import { useEffect, useState } from "react";
import axiosInstance from "@hooks/useAxiosInstance";
import { format, isSameDay, subMinutes, subHours } from "date-fns";
import OfflineDateSelection from "./OfflineDateSelection";
import OfflineTimeSelection from "./OfflineTimeSelection";

const OfflineBookings = () => {
  const [selectedDate, setSelectedDate] = useState(new Date());
  const [selectedSlots, setSelectedSlots] = useState([]);
  const [customerName, setCustomerName] = useState("");
  const [customerContact, setCustomerContact] = useState("");
  const [offlineSlots, setOfflineSlots] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [turf, setTurf] = useState(null);

  const availableTimes = [
    "05:00",
    "06:00",
    "07:00",
    "08:00",
    "09:00",
    "10:00",
    "11:00",
    "12:00",
    "13:00",
    "14:00",
    "15:00",
    "16:00",
    "17:00",
    "18:00",
    "19:00",
    "20:00",
    "21:00",
    "22:00",
  ];

  const loadTurfAndBookings = async () => {
    try {
      const turfResponse = await axiosInstance.get("/api/owner/turf/all");
      if (turfResponse.data && turfResponse.data.length > 0) {
        setTurf(turfResponse.data[0]);
      }

      // Get offline slots
      try {
        const offlineResponse = await axiosInstance.get("/api/owner/bookings/offline");
        setOfflineSlots(offlineResponse.data.offlineSlots || []);
      } catch (err) {
        console.error("Error loading offline slots:", err);
        setOfflineSlots([]);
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
    return offlineSlots
      .filter((slot) => isSameDay(new Date(slot.startTime), selectedDate))
      .map((slot) => {
        // Reverse the 5:30 hour adjustment to get the original time selected by owner
        const adjustedTime = new Date(slot.startTime);
        const originalTime = subMinutes(subHours(adjustedTime, 5), 30);
        return format(originalTime, "HH:mm");
      });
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

    return {
      date: format(selectedDate, "dd-MM-yyyy"),
      startTime: formatTo12h(startTime),
      endTime: endTime ? formatTo12h(endTime) : formatTo12h(sortedSlots[sortedSlots.length - 1]),
      duration: selectedSlots.length,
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
            bookedSlots={[]}
            offlineSlots={getOfflineSlotsForDate()}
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
                      {format(subMinutes(subHours(new Date(slot.startTime), 5), 30), "hh:mm a")}
                    </p>
                  </div>
                  <div>
                    <p className="text-xs text-base-content/60 uppercase tracking-wide font-medium">
                      End Time
                    </p>
                    <p className="text-base-content font-medium">
                      {format(subMinutes(subHours(new Date(slot.endTime), 5), 30), "hh:mm a")}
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
