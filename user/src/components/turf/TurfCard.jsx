import { useSelector } from "react-redux";
import { Link } from "react-router-dom";

const TurfCard = ({ turf }) => {
  const isLoggedIn = useSelector((state) => state.auth.isLoggedIn);

  // Support an array of images if available, otherwise fallback to the single image
  // const galleryImages = turf.images?.length > 0 ? turf.images : [turf.image || "/banner-1.png", "turf1.png", "turf2.png", "turf3.png"];

  return (
    <div className="text-center pb-10 md:pt md:pb scroll-animate">
      
      {/* Gallery Section */}
      {/* <section id="gallery" className="mb-6 px-4">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {galleryImages.slice(0, 4).map((img, index) => (
            <div key={index} className="scroll-animate flex justify-center">
              <img
                src={img}
                className="h-48 w-full max-w-sm object rounded-lg shadow-lg hover:shadow-2xl transition-all duration-300 cursor-pointer hover:-translate-y-2"
                alt={`${turf.name} Gallery ${index + 1}`}
                onError={(e) => {
                  e.target.onerror = null;
                  e.target.src = "/logo1.jpeg";
                }}
              />
            </div>
          ))}
        </div>
      </section> */}
      <div className="card-body">
        <h1 className="card-title text-3xl font-bold">{turf.name}</h1>
        {/* <div className="flex flex-wrap gap-2 mt-2">
          {turf.sportTypes.map((sport, index) => (
            <span key={index} className="badge badge-outline h-10 w-20 animate-zoom-in bg-green-500 text-black">
              {sport}
            </span>
          ))}
          <div className="w-full border-2 rounded-lg mt-4 bg-green-300">
            <p className="mt-4 mb-2 text-cente font-semibold">
              Open: {turf.openTime} - {turf.closeTime}
           </p>
          </div>
        </div> */}
        <div className="flex flex-wrap justify-center gap-2 mt-2">
            {turf.sportTypes.map((sport, index) => (
              <span
                key={index}
                className="badge badge-outline px-3 py-2 h-10 text-sm animate-zoom-in text-gray-500"
              >
                {sport}
              </span>
            ))}
            <div className="w-full rounded-lg mt-4 flex justify-center items-center">
              <p className="mt-4 mb-2 font-semibold text-center">
                Open: {turf.openTime} - {turf.closeTime}
              </p>
            </div>
            <div className="card-actions justify-center mt-6 mb-6">
                    <Link
                      to={isLoggedIn ? `/auth/turf/${turf._id}` : `/turf/${turf._id}`}
                      className="btn btn-primary w-40 bg-green-600 text-white hover:bg-blue-300 hover:text-white border-none"
                    >
                      Book Now
                    </Link>
            </div>
        </div>
        <h2 className="section-title text-black font-bold scroll-animate text-lg mt-4 mb-4">Amenities
          <p className="m-0 p-0 ">-----</p>
        </h2>
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 mb-4 mt-4 scroll-animate">
          <div className="text-center hover:shadow-2xl transition-all duration-300 group hover:-translate-y-2 scroll-animate p-2 rounded-xl">
            <div>
              <img src="/turf.png" className="w-24 h-24 mx-auto bg-base-200 object rounded-full mb-3 flex items-center justify-center text-gray-400" alt="Free Water" onError={(e) => { e.target.onerror = null; e.target.src = "/logo1.jpeg"; }} />
            </div>
            <p className="font-bold text-base">Artificial Turf</p>
            <p className="text-xs text-emerald-500 font-bold">Available</p>
          </div>
          <div className="text-center hover:shadow-2xl transition-all duration-300 group hover:-translate-y-2 scroll-animate p-2 rounded-xl">
            <div>
              <img src="/Floodlight.png" className="w-24 h-24 mx-auto bg-base-200 object rounded-full mb-3 flex items-center justify-center text-gray-400" alt="Free Water" onError={(e) => { e.target.onerror = null; e.target.src = "/logo1.jpeg"; }} />
            </div>
            <p className="font-bold text-base">Flood Light</p>
            <p className="text-xs text-emerald-500 font-bold">Available</p>
          </div>
          <div className="text-center hover:shadow-2xl transition-all duration-300 group hover:-translate-y-2 scroll-animate p-2 rounded-xl">
            <div>
              <img src="/water.png" className="w-24 h-24 mx-auto bg-base-200 object rounded-full mb-3 flex items-center justify-center text-gray-400" alt="Free Water" onError={(e) => { e.target.onerror = null; e.target.src = "/logo1.jpeg"; }} />
            </div>
            <p className="font-bold text-base">Purified.Water</p>
            <p className="text-xs text-emerald-500 font-bold">Available</p>
          </div>
          <div className="text-center hover:shadow-2xl transition-all duration-300 group hover:-translate-y-2 scroll-animate p-2 rounded-xl">
            <div>
              <img src="/washroom.png" className="w-24 h-24 mx-auto bg-base-200 object rounded-full mb-3 flex items-center justify-center text-gray-400" alt="Free Parking" onError={(e) => { e.target.onerror = null; e.target.src = "/logo1.jpeg"; }} />
            </div>
            <p className="font-bold text-base">Washroom</p>
            <p className="text-xs text-emerald-500 font-bold">Available</p>
          </div>
          <div className="text-center hover:shadow-2xl transition-all duration-300 group hover:-translate-y-2 scroll-animate p-2 rounded-xl">
            <div>
              <img src="/parking.png" className="w-24 h-24 mx-auto bg-base-200 object rounded-full mb-3 flex items-center justify-center text-gray-400" alt="Free Parking" onError={(e) => { e.target.onerror = null; e.target.src = "/logo1.jpeg"; }} />
            </div>
            <p className="font-bold text-base">Parking</p>
            <p className="text-xs text-emerald-500 font-bold">Available</p>
          </div>
          <div className="text-center hover:shadow-2xl transition-all duration-300 group hover:-translate-y-2 scroll-animate p-2 rounded-xl">
            <div>
              <img src="/Cafe.png" className="w-24 h-24 mx-auto bg-base-200 object-cover rounded-full mb-3 flex items-center justify-center text-gray-400" alt="Free Parking" onError={(e) => { e.target.onerror = null; e.target.src = "/logo1.jpeg"; }} />
            </div>
            <p className="font-bold text-base">Cafe</p>
            <p className="text-xs text-emerald-500 font-bold">Available</p>
          </div>
          <div className="text-center hover:shadow-2xl transition-all duration-300 group hover:-translate-y-2 scroll-animate p-2 rounded-xl">
            <div>
              <img src="/changing room.png" className="w-24 h-24 mx-auto bg-base-200 object rounded-full mb-3 flex items-center justify-center text-gray-400" alt="Free Parking" onError={(e) => { e.target.onerror = null; e.target.src = "/logo1.jpeg"; }} />
            </div>
            <p className="font-bold text-base">Changing Room</p>
            <p className="text-xs text-emerald-500 font-bold">Available</p>
          </div>
          <div className="text-center hover:shadow-2xl transition-all duration-300 group hover:-translate-y-2 scroll-animate p-2 rounded-xl">
            <div>
              <img src="/equiment.jpeg" className="w-24 h-24 mx-auto bg-base-200 object-cover rounded-full mb-3 flex items-center justify-center text-gray-400" alt="Free Parking" onError={(e) => { e.target.onerror = null; e.target.src = "/logo1.jpeg"; }} />
            </div>
            <p className="font-bold text-base">Sport Equipments</p>
            <p className="text-xs text-emerald-500 font-bold">Available</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default TurfCard;
