import useOwnerBookings from "@hooks/owner/useOwnerBookings";
import BookingsSkeleton from "./BookingsSkeleton";
import { format, subHours, subMinutes } from "date-fns";
import { ArrowUpDown, Calendar, Clock, User, IndianRupee, Search, X, Trash2 } from "lucide-react";
import Avatar from "react-avatar";
import { useState, useMemo } from "react";
import axiosInstance from "@hooks/useAxiosInstance";

const OwnerBookings = () => {
  const {
    bookings,
    loading,
    error,
    filterDays,
    setFilterDays,
    sortConfig,
    requestSort,
    fetchBookings,
  } = useOwnerBookings();

  const [searchTerm, setSearchTerm] = useState("");
  const [searchFilter, setSearchFilter] = useState("all"); // all, user, turf, date, contact
  const [deletingId, setDeletingId] = useState(null);

  const getSortDirection = (name) => {
    if (!sortConfig) {
      return;
    }
    return sortConfig.key === name ? sortConfig.direction : undefined;
  };

  const formatTime = (dateString) => {
    // Subtract 5 hours and 30 minutes from the time
    const adjustedDate = subMinutes(subHours(new Date(dateString), 5), 30);
    return format(adjustedDate, "h:mm aa");
  };

  // Filter bookings based on search
  const filteredBookings = useMemo(() => {
    if (!searchTerm.trim()) return bookings;

    const term = searchTerm.toLowerCase();
    return bookings.filter((booking) => {
      switch (searchFilter) {
        case "user":
          return booking.userName.toLowerCase().includes(term);
        case "turf":
          return booking.turfName.toLowerCase().includes(term);
        case "date":
          const formattedDate = format(new Date(booking.startTime), "dd MMM yyyy").toLowerCase();
          return formattedDate.includes(term);
        case "contact":
          return booking.customerContact?.toLowerCase().includes(term) || false;
        default: // all
          return (
            booking.userName.toLowerCase().includes(term) ||
            booking.turfName.toLowerCase().includes(term) ||
            format(new Date(booking.startTime), "dd MMM yyyy").toLowerCase().includes(term) ||
            booking.totalPrice.toString().includes(term) ||
            booking.customerContact?.toLowerCase().includes(term) ||
            false
          );
      }
    });
  }, [bookings, searchTerm, searchFilter]);

  const handleCancelBooking = async (bookingId) => {
    if (!window.confirm("Are you sure you want to cancel this booking?")) {
      return;
    }

    try {
      setDeletingId(bookingId);
      const booking = bookings.find((b) => b.id === bookingId);

      if (booking.bookingType === "Offline") {
        // Delete offline booking (TimeSlot)
        await axiosInstance.delete(`/api/owner/bookings/offline/${bookingId}`);
      } else {
        // Delete online booking
        await axiosInstance.delete(`/api/owner/bookings/${bookingId}`);
      }

      // Reload bookings
      await fetchBookings();
      setDeletingId(null);
    } catch (err) {
      alert("Error canceling booking: " + (err.response?.data?.message || err.message));
      setDeletingId(null);
    }
  };

  if (loading) return <BookingsSkeleton />;
  if (error) return <div className="alert alert-error shadow-lg">{error}</div>;

  // Show message if no turfs or no bookings
  if (bookings.length === 0) {
    return (
      <div className="p-4 md:p-6 bg-base-200 min-h-screen">
        <div className="max-w-7xl mx-auto">
          <h1 className="text-2xl md:text-3xl font-bold mb-6 text-primary">
            Bookings Overview
          </h1>
          <div className="alert alert-info shadow-lg">
            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" className="stroke-current shrink-0 w-6 h-6"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"></path></svg>
            <div>
              <h3 className="font-bold">No Bookings Yet</h3>
              <div className="text-sm">Add a turf first to start receiving bookings from users.</div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="p-4 md:p-6 bg-base-200 min-h-screen">
      <div className="max-w-7xl mx-auto">
        <h1 className="text-2xl md:text-3xl font-bold mb-4 md:mb-6 text-primary">
          Bookings Overview
        </h1>

        <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-4 md:mb-6 gap-4">
          <select
            className="select select-primary w-full md:w-auto max-w-xs"
            value={filterDays}
            onChange={(e) => setFilterDays(Number(e.target.value))}
          >
            <option value={7}>Last 7 days</option>
            <option value={15}>Last 15 days</option>
            <option value={30}>Last 30 days</option>
          </select>

          <div className="stats shadow w-full md:w-auto">
            <div className="stat">
              <div className="stat-figure text-secondary">
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  fill="none"
                  viewBox="0 0 24 24"
                  className="inline-block w-8 h-8 stroke-current"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth="2"
                    d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
                  ></path>
                </svg>
              </div>
              <div className="stat-title">Total Bookings</div>
              <div className="stat-value">{filteredBookings.length}</div>
              <div className="stat-desc">From last {filterDays} days</div>
            </div>
          </div>
        </div>

        {/* Search Bar */}
        <div className="bg-base-100 rounded-lg shadow-lg p-4 md:p-6 mb-6">
          <div className="flex flex-col md:flex-row gap-4">
            <div className="flex-1 relative">
              <Search className="absolute left-3 top-3 text-base-content/50" size={20} />
              <input
                type="text"
                placeholder="Search bookings..."
                className="input input-bordered w-full pl-10"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
              {searchTerm && (
                <button
                  onClick={() => setSearchTerm("")}
                  className="absolute right-3 top-3 text-base-content/50 hover:text-base-content"
                >
                  <X size={20} />
                </button>
              )}
            </div>
            <select
              className="select select-bordered md:w-56"
              value={searchFilter}
              onChange={(e) => setSearchFilter(e.target.value)}
            >
              <option value="all">Search in All</option>
              <option value="user">Search by User</option>
              <option value="turf">Search by Turf</option>
              <option value="date">Search by Date</option>
              <option value="contact">Search by Contact</option>
            </select>
          </div>
        </div>

        {filteredBookings.length === 0 && searchTerm ? (
          <div className="alert alert-info shadow-lg">
            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" className="stroke-current shrink-0 w-6 h-6"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"></path></svg>
            <span>No bookings found matching your search.</span>
          </div>
        ) : (
          <div className="overflow-x-auto bg-base-100 rounded-lg shadow-xl">
            <table className="table w-full">
              <thead>
                <tr>
                  <th>Status</th>
                  <th>Turf</th>
                  <th>User</th>
                  <th>Phone</th>
                  <th
                    onClick={() => requestSort("startTime")}
                    className="cursor-pointer"
                  >
                    Start Time{" "}
                    {getSortDirection("startTime") && (
                      <ArrowUpDown size={16} className="inline" />
                    )}
                  </th>
                  <th
                    onClick={() => requestSort("endTime")}
                    className="cursor-pointer"
                  >
                    End Time{" "}
                    {getSortDirection("endTime") && (
                      <ArrowUpDown size={16} className="inline" />
                    )}
                  </th>
                  <th
                    onClick={() => requestSort("bookingDate")}
                    className="cursor-pointer"
                  >
                    Date{" "}
                    {getSortDirection("bookingDate") && (
                      <ArrowUpDown className="inline" size={16} />
                    )}
                  </th>
                  <th>Duration</th>
                  <th>Payment</th>
                  <th
                    onClick={() => requestSort("totalPrice")}
                    className="cursor-pointer"
                  >
                    Price{" "}
                    {getSortDirection("totalPrice") && (
                      <ArrowUpDown size={16} className="inline" />
                    )}
                  </th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {filteredBookings.map((booking) => (
                  <tr key={booking.id} className="hover">
                    <td>
                      <span className={`badge badge-sm ${booking.bookingType === "Offline" ? "badge-warning" : "badge-success"}`}>
                        {booking.bookingType === "Offline" ? "Offline" : "Confirmed"}
                      </span>
                    </td>
                    <td className="whitespace-nowrap">{booking.turfName}</td>
                    <td>
                      <div className="flex items-center space-x-3">
                        <Avatar name={booking.userName} size="32" round={true} />
                        <div className="hidden md:block font-bold max-w-xs truncate">
                          {booking.userName}
                        </div>
                      </div>
                    </td>
                    <td className="whitespace-nowrap text-sm">
                      {booking.customerContact || "-"}
                    </td>
                    <td className="whitespace-nowrap">
                      <Clock size={16} className="inline mr-1" />
                      {formatTime(booking.startTime)}
                    </td>
                    <td className="whitespace-nowrap">
                      <Clock size={16} className="inline mr-1" />
                      {formatTime(booking.endTime)}
                    </td>
                    <td className="whitespace-nowrap">
                      <Calendar size={16} className="inline mr-1" />
                      {format(new Date(booking.startTime), "dd MMM yyyy")}
                    </td>
                    <td>{booking.duration.toFixed(2)} hrs</td>
                    <td>
                      <span className={`badge badge-sm ${booking.paymentMethod === "Offline" ? "badge-warning" : "badge-info"}`}>
                        {booking.paymentMethod}
                      </span>
                    </td>
                    <td>
                      {booking.bookingType === "Offline" ? (
                        <span className="badge badge-warning badge-lg">
                          <IndianRupee size={16} className="inline mr-1" />
                          600
                        </span>
                      ) : (
                        <span className="badge badge-accent badge-lg">
                          <IndianRupee size={16} className="inline mr-1" />
                          {booking.totalPrice}
                        </span>
                      )}
                    </td>
                    <td>
                      <button
                        onClick={() => handleCancelBooking(booking.id)}
                        disabled={deletingId === booking.id}
                        className="btn btn-sm btn-error btn-outline"
                        title="Cancel this booking"
                      >
                        {deletingId === booking.id ? (
                          <span className="loading loading-spinner loading-xs"></span>
                        ) : (
                          <>
                            <Trash2 size={16} />
                            Cancel
                          </>
                        )}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        <div className="mt-4 md:mt-6 text-sm text-base-content opacity-70">
          Showing {filteredBookings.length} of {bookings.length} bookings from the last {filterDays} days
        </div>
      </div>
    </div>
  );
};

export default OwnerBookings;
