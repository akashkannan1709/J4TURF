import { useState } from "react";
import axiosInstance from "../useAxiosInstance";

const useTurfManagement = () => {
  const [turfs, setTurfs] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);

  const fetchTurfs = async () => {
    setIsLoading(true);
    try {
      const response = await axiosInstance.get("/api/owner/turf/all");
      const result = await response.data;
      setTurfs(result);
    } catch (err) {
      setError("Failed to fetch turfs");
    } finally {
      setIsLoading(false);
    }
  };

  const addTurf = async (newTurf) => {
    try {
      const response = await fetch("/api/turfs", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(newTurf),
      });
      const addedTurf = await response.json();
      setTurfs((prev) => [...prev, addedTurf]);
    } catch (err) {
      setError("Failed to add turf");
    }
  };

  const editTurf = async (updatedTurf, turfId) => {
    try {
      // Check if there's a file object (image) in the data
      const hasImageFile = updatedTurf.image instanceof File;
      
      let formData;
      if (hasImageFile) {
        // Use FormData for multipart/form-data when image is present
        formData = new FormData();
        
        // Add all fields except image first
        Object.keys(updatedTurf).forEach((key) => {
          if (key === 'image') {
            // Add the file
            formData.append('image', updatedTurf[key]);
          } else if (key === 'sportTypes' && Array.isArray(updatedTurf[key])) {
            // Add array items
            updatedTurf[key].forEach((sport, index) => {
              formData.append(`sportTypes[${index}]`, sport);
            });
          } else if (typeof updatedTurf[key] === 'object' && updatedTurf[key] !== null) {
            // Handle nested objects like pricing
            Object.keys(updatedTurf[key]).forEach((nestedKey) => {
              formData.append(`${key}[${nestedKey}]`, updatedTurf[key][nestedKey]);
            });
          } else {
            formData.append(key, updatedTurf[key]);
          }
        });

        const response = await axiosInstance.put(
          `/api/owner/turf/${turfId}`,
          formData,
          {
            headers: {
              'Content-Type': 'multipart/form-data',
            },
          }
        );
        setTurfs(response.data.allTurfs);
      } else {
        // Use JSON for regular updates without image
        const response = await axiosInstance.put(
          `/api/owner/turf/${turfId}`,
          updatedTurf
        );
        setTurfs(response.data.allTurfs);
      }
    } catch (error) {
      console.log(error, "error in edit turf");
      setError(error.response?.data?.message || "Failed to edit turf");
    }
  };

  const deleteTurf = async (id) => {
    try {
      await fetch(`/api/turfs/${id}`, { method: "DELETE" });
      setTurfs((prev) => prev.filter((turf) => turf.id !== id));
    } catch (err) {
      setError("Failed to delete turf");
    }
  };

  return {
    turfs,
    isLoading,
    error,
    fetchTurfs,
    addTurf,
    editTurf,
    deleteTurf,
  };
};

export default useTurfManagement;
