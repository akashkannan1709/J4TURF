const OfflineTimeSelection = ({
  availableTimes,
  selectedSlots,
  handleSlotToggle,
  bookedSlots,
  offlineSlots,
}) => {
  console.log("\n========== OFFLINE TIME SELECTION RENDER ==========");
  console.log("Available times:", availableTimes);
  console.log("Booked slots received:", bookedSlots);
  console.log("Offline slots received:", offlineSlots);
  
  const isTimeSlotSelected = (time) => {
    return selectedSlots?.includes(time);
  };

  const isTimeSlotBooked = (time) => {
    const result = bookedSlots?.includes(time);
    console.log(`[CHECK BOOKED] Time: ${time}, Result: ${result}, Array: [${bookedSlots?.join(', ')}]`);
    return result;
  };

  const isTimeSlotOffline = (time) => {
    const result = offlineSlots?.includes(time);
    console.log(`[CHECK OFFLINE] Time: ${time}, Result: ${result}, Array: [${offlineSlots?.join(', ')}]`);
    return result;
  };

  const formatTo12h = (time24) => {
    if (!time24 || typeof time24 !== 'string') {
      console.error('Invalid time format:', time24);
      return 'Invalid';
    }

    const parts = time24.trim().split(":");
    if (parts.length < 2) {
      console.error('Time format error:', time24);
      return 'Invalid';
    }

    const hour = Number(parts[0]);
    const minute = parts[1] || "00";
    
    if (isNaN(hour)) {
      console.error('Hour is NaN:', parts[0]);
      return 'Invalid';
    }

    const suffix = hour >= 12 ? "PM" : "AM";
    const hour12 = hour % 12 === 0 ? 12 : hour % 12;
    return `${hour12.toString().padStart(2, "0")}:${minute} ${suffix}`;
  };

  const isTimeSlotDisabled = (time) => {
    return isTimeSlotBooked(time) || isTimeSlotOffline(time);
  };

  return (
    <div>
      <div className="mb-4">
        <h3 className="text-lg font-semibold mb-3 text-base-content">Select Time Slot</h3>
        <div className="flex flex-wrap gap-3 text-sm text-base-content/70">
          <div className="flex items-center gap-2">
            <span className="w-3 h-3 rounded-sm bg-white border border-green-400"></span>
            Available
          </div>
          <div className="flex items-center gap-2">
            <span className="w-3 h-3 rounded-sm bg-green-500"></span>
            Selected
          </div>
          <div className="flex items-center gap-2">
            <span className="w-3 h-3 rounded-sm bg-red-100 border border-red-300"></span>
            Booked
          </div>
        </div>
      </div>

      <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-6 gap-2 sm:gap-4">
        {availableTimes.map((time) => {
          const selected = isTimeSlotSelected(time);
          const disabled = isTimeSlotDisabled(time);

          return (
            <button
              key={time}
              style={{
                backgroundColor: selected ? "#22c55e" : disabled ? "#dc2626" : "transparent",
                borderColor: selected ? "#16a34a" : disabled ? "#991b1b" : "#4ade80",
                color: selected || disabled ? "white" : "#16a34a",
              }}
              className={`btn btn-sm border-2 transition-colors cursor-${
                disabled ? "not-allowed" : "pointer"
              }`}
              onClick={() => handleSlotToggle(time)}
              disabled={disabled}
            >
              {formatTo12h(time)}
            </button>
          );
        })}
      </div>
    </div>
  );
};

export default OfflineTimeSelection;
