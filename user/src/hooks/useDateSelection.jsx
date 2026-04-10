const useDateSelection = (
  setSelectedDate,
  setSelectedStartTime,
  setSelectedEndTime
) => {
  const handleDateChange = (date) => {
    setSelectedDate(date);
    setSelectedStartTime(null);
    setSelectedEndTime(null);
  };

  return {
    handleDateChange,
  };
};

export default useDateSelection;
