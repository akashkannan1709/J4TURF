import { format, addDays, isSameDay } from "date-fns";

const DateSelection = ({ selectedDate, handleDateChange }) => {
  const today = new Date();
  const dayNames = ["SUN", "MON", "TUE", "WED", "THU", "FRI", "SAT"];
  
  // Generate 7 days starting from today
  const days = Array.from({ length: 30 }, (_, i) => addDays(today, i));

  return (
    <div className="flex flex-col space-y-4 mb-6">
      {/* Calendar Grid */}
      <div className="overflow-x-auto bg-white p-4 rounded-lg border border-gray-200">
        {/* Days Header */}
        <div className="flex gap-2 mb-4">
          {days.map((date, idx) => {
            const isToday = isSameDay(date, today);
            const dayName = dayNames[date.getDay()];
            const day = format(date, "d");
            const month = format(date, "MMM");
            
            return (
              <button
                key={idx}
                onClick={() => handleDateChange(date)}
                className={`flex flex-col items-center justify-center p-2 rounded min-w-20 transition-all ${
                  isToday
                    ? "bg-gray-700 text-white"
                    : isSameDay(date, selectedDate)
                    ? "bg-green-600 text-white border-2 border-green-700"
                    : "bg-gray-100 hover:bg-gray-200"
                }`}
              >
                {isToday && (
                  <span className="text-xs font-bold mb-1">TODAY</span>
                )}
                <span className="text-xs font-semibold">{dayName}</span>
                <span className="text-lg font-bold">{day}</span>
                <span className="text-xs">{month}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Current Selection Display */}
      {/* <div className="flex items-center justify-center p-3 bg-blue-50 rounded-lg border border-blue-200">
        <span className="text-sm">
          <strong>Selected Date:</strong> {format(selectedDate, "EEEE, dd MMMM yyyy")}
        </span>
      </div> */}
    </div>
  );
};

export default DateSelection;
