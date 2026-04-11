import { parse, isAfter } from "date-fns";

const TimeSelection = ({
  availableTimes,
  selectedStartTime,
  selectedEndTime,
  handleTimeSelection,
  isTimeSlotBooked,
  timeSlots,
}) => {
  // Logic to determine if a slot is within the user's selected range
  const isTimeSlotSelected = (time) => {
    if (!selectedStartTime) return false;

    const current = parse(time, "hh:mm a", new Date());
    const start = parse(selectedStartTime, "hh:mm a", new Date());

    if (!selectedEndTime) {
      return current.getTime() === start.getTime();
    }

    const end = parse(selectedEndTime, "hh:mm a", new Date());
    return current >= start && current < end;
  };

  const isTimeSlotDisabled = (time) => {
    const closeTime = parse(timeSlots.closeTime, "hh:mm a", new Date());
    const currentTime = parse(time, "hh:mm a", new Date());

    // Disable if the time is after closing or already booked
    return isAfter(currentTime, closeTime) || isTimeSlotBooked(time);
  };

  return (
    <div className="animate-fadeIn">
      <div className="mb-6">
        <h3 className="text-lg font-bold mb-4 text-base-content">Select Your Time Slot</h3>
        
        {/* Updated Legend to match Owner Offline style */}
        <div className="flex flex-wrap gap-4 text-sm font-medium text-base-content/70">
          <div className="flex items-center gap-2">
            <span className="w-4 h-4 rounded-md bg-white border-2 border-green-400"></span>
            Available
          </div>
          <div className="flex items-center gap-2">
            <span className="w-4 h-4 rounded-md bg-green-500"></span>
            Selected
          </div>
          <div className="flex items-center gap-2">
            <span className="w-4 h-4 rounded-md bg-red-100 border-2 border-red-300"></span>
            Booked
          </div>
        </div>
      </div>

      {/* Grid layout matching the owner's responsive behavior */}
      <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-6 gap-3">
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
              className={`btn btn-sm h-12 border-2 rounded-xl transition-all active:scale-95 cursor-${
                disabled ? "not-allowed" : "pointer"
              }`}
              onClick={() => handleTimeSelection(time)}
              disabled={disabled}
            >
              <div className="flex flex-col items-center">
                <span className="text-[10px] uppercase opacity-70 leading-none mb-1">
                  {selected ? "Selected" : disabled ? "Booked" : "Slot"}
                </span>
                <span className="font-bold text-xs leading-none">{time}</span>
              </div>
            </button>
          );
        })}
      </div>
      
      {!selectedStartTime && (
        <p className="mt-4 text-sm text-info flex items-center gap-2">
          <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" className="w-4 h-4 stroke-current"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"></path></svg>
          Tip: Select a start time and an end time to book multiple hours.
        </p>
      )}
    </div>
  );
};

export default TimeSelection;