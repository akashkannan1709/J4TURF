import { useForm } from "react-hook-form";
import * as Yup from "yup";
import { yupResolver } from "@hookform/resolvers/yup";
import { parse } from "date-fns";

export const useEditTurfForm = (turf) => {
  const validationSchema = Yup.object().shape({
    name: Yup.string().required("Name is required"),
    description: Yup.string().required("Description is required"),
    location: Yup.string().required("Location is required"),
    pricing: Yup.object().shape({
      weekdayMorning: Yup.number()
        .typeError("Must be a number")
        .positive("Price must be positive")
        .min(100, "Min ₹100")
        .max(10000, "Max ₹10000"),
      weekdayEvening: Yup.number()
        .typeError("Must be a number")
        .positive("Price must be positive")
        .min(100, "Min ₹100")
        .max(10000, "Max ₹10000"),
      weekendMorning: Yup.number()
        .typeError("Must be a number")
        .positive("Price must be positive")
        .min(100, "Min ₹100")
        .max(10000, "Max ₹10000"),
      weekendEvening: Yup.number()
        .typeError("Must be a number")
        .positive("Price must be positive")
        .min(100, "Min ₹100")
        .max(10000, "Max ₹10000"),
    }),
    openTime: Yup.date().required("Open Time is required"),
    closeTime: Yup.date()
      .required("Close Time is required")
      .min(Yup.ref("openTime"), "Close Time must be after Open Time"),
  });

  const {
    register,
    handleSubmit,
    control,
    setValue,
    getValues,
    watch,
    formState: { errors },
  } = useForm({
    resolver: yupResolver(validationSchema),
    defaultValues: {
      name: turf.name || "",
      description: turf.description || "",
      location: turf.location || "",
      pricing: turf.pricing || {
        weekdayMorning: 600,
        weekdayEvening: 800,
        weekendMorning: 800,
        weekendEvening: 1000,
      },
      openTime: turf.openTime ? parse(turf.openTime, 'hh:mm a', new Date()) : null,
      closeTime: turf.closeTime ? parse(turf.closeTime, 'hh:mm a', new Date()) : null,
    },
  });

  return {
    register,
    handleSubmit,
    control,
    setValue,
    getValues,
    watch,
    errors,
  };
};

export default useEditTurfForm;