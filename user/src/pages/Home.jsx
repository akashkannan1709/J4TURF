import { Link } from "react-router-dom";
import Carousel from "../components/common/Carousel";
import Footer from "../components/layout/Footer";
import useTurfData from "../hooks/useTurfData";
import TurfCard from "../components/turf/TurfCard";
import TurfCardSkeleton from "../components/ui/TurfCardSkeleton";
import { useSelector } from "react-redux";
import banner1 from "/banner-1.jpeg"
import banner2 from "/banner-2.jpeg"
import banner3 from "/banner-3.png"
 
const Home = () => {
  const isLoggedIn = useSelector((state) => state.auth.isLoggedIn);
  const { turfs, loading } = useTurfData();
  const slides = [ banner1, banner2, banner3];


  return (
    <div className="min-h-screen bg-base-100 text-base-content mt-10">
      <div className="hero min-h-[70vh] bg-base-200">
        <div className="hero-content flex-col lg:flex-row-reverse animate-slide-in-right">
          <div className="w-full lg:w-[100%]">
            <Carousel slides={slides} />
          </div>
          <div className="w-full lg:w-1/2 animate-zoom-in">
            <h1 className="text-5xl font-bold text-center ">"Play Smart and Book Easy."</h1>
            <p className="py-6 text-center">
              Play your game at J4 Turf, Pamban Premium artificial turf with top facilities Book your slot anytime, hassle-free
            </p>
            {/* <Link
              to={isLoggedIn ? "/auth/turfs" : "/signup"}
              className="btn btn-accent"
            >
              Get Started
            </Link> */}
          </div>
        </div>
      </div>
      <div className="container mx-auto  p-4 animate-slide-in-left">
        {/* <h2 className="text-3xl font-bold mb-6">Featured Turfs</h2> */}
        <div className="grid grid-cols-1">
          {loading
            ? Array.from({ length: 3 }).map((_, index) => (
                <TurfCardSkeleton key={`skeleton-${index}`} />
              ))
            : turfs
                .slice(0, 3)
                .map((turf) => <TurfCard key={turf._id} turf={turf} />)}
        </div>
        {/* <div className="text-center mt-8">
          <Link
            to={isLoggedIn ? "/auth/turfs" : "/turfs"}
            className="btn btn-primary"
          >
            View More Turfs
          </Link>
        </div> */}
      </div>
      <Footer />
    </div>
  );
};

export default Home;
