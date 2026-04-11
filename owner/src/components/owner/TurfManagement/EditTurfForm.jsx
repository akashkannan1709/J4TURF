import React, { useState } from "react";
import { Controller } from "react-hook-form";
import DatePicker from 'react-datepicker';
import 'react-datepicker/dist/react-datepicker.css';
import { format, setHours, setMinutes } from 'date-fns';
import { Camera, Clock, DollarSign, MapPin, Tag, X, Info } from 'lucide-react';
import useEditTurfForm from "@hooks/owner/useEditTurfForm";

const EditTurfForm = ({ turf, onSave, onCancel, turfId }) => {
  const [sportTypes, setSportTypes] = useState(turf.sportTypes || []);
  const [newSportType, setNewSportType] = useState("");
  const [imagePreview, setImagePreview] = useState(turf.image || null);
  const [activeTab, setActiveTab] = useState("basic");

  const { register, handleSubmit, control, setValue, getValues, watch, errors } = useEditTurfForm(turf);
  const openTime = watch("openTime");

  const addSportType = () => {
    if (newSportType.trim() && !sportTypes.includes(newSportType.trim())) {
      setSportTypes([...sportTypes, newSportType.trim()]);
      setNewSportType("");
    }
  };

  const removeSportType = (type) => setSportTypes(sportTypes.filter(t => t !== type));

  const onSubmit = (data) => {
    if (sportTypes.length === 0) {
      alert("Please add at least one sport type");
      return;
    }
    onSave({
      ...data,
      sportTypes,
      openTime: data.openTime ? format(data.openTime, 'hh:mm a') : null,
      closeTime: data.closeTime ? format(data.closeTime, 'hh:mm a') : null,
    }, turfId);
  };

  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => setImagePreview(reader.result);
      reader.readAsDataURL(file);
      setValue("image", file);
    }
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="w-full h-screen bg-base-100 overflow-hidden flex flex-col">
      {/* Dynamic Header */}
      <div className="bg-gradient-to-r from-primary via-primary/90 to-secondary p-6 md:p-10 text-primary-content flex-shrink-0">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
          <div>
            <h2 className="text-3xl md:text-4xl font-black tracking-tight">Edit Turf Details</h2>
            <p className="opacity-90 mt-1 flex items-center gap-2 font-medium">
              <Info size={18} /> Managing: <span className="underline decoration-2 underline-offset-4">{turf.name}</span>
            </p>
          </div>
          <div className="flex gap-2">
             <button type="button" onClick={onCancel} className="btn btn-sm btn-ghost bg-white/10 hover:bg-white/20 text-white">Cancel</button>
             <button type="submit" className="btn btn-sm btn-white bg-white text-primary border-none hover:bg-base-200">Save Changes</button>
          </div>
        </div>
      </div>

      {/* Modern Tab Navigation */}
      <div className="flex bg-base-200 p-1 gap-1 flex-shrink-0 overflow-x-auto">
        {["basic", "pricing", "sports"].map((tab) => (
          <button
            key={tab}
            type="button"
            className={`flex-1 py-3 text-sm font-bold uppercase tracking-wider rounded-xl transition-all ${
              activeTab === tab ? "bg-base-100 text-primary shadow-sm" : "text-base-content/50 hover:text-base-content"
            }`}
            onClick={() => setActiveTab(tab)}
          >
            {tab.replace("-", " ")}
          </button>
        ))}
      </div>

      <div className="p-6 md:p-10 min-h-[500px] max-w-7xl mx-auto w-full overflow-y-auto flex-grow">
        {/* BASIC INFO - Grid Layout */}
        {activeTab === "basic" && (
          <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
              <div className="form-control">
                <label className="label-text font-bold mb-2 flex items-center gap-2"><Tag size={16}/> Turf Display Name</label>
                <input
                  type="text"
                  {...register('name')}
                  className={`input input-bordered input-lg w-full focus:ring-2 ring-primary/20 ${errors.name ? 'input-error' : ''}`}
                  placeholder="e.g., J4 Arena"
                />
                {errors.name && <p className="text-error text-xs mt-1">{errors.name.message}</p>}
              </div>

              <div className="form-control">
                <label className="label-text font-bold mb-2 flex items-center gap-2"><MapPin size={16}/> Location Address</label>
                <input
                  type="text"
                  {...register('location')}
                  className={`input input-bordered input-lg w-full ${errors.location ? 'input-error' : ''}`}
                  placeholder="Area, City"
                />
                {errors.location && <p className="text-error text-xs mt-1">{errors.location.message}</p>}
              </div>
            </div>

            <div className="form-control">
              <label className="label-text font-bold mb-2">Detailed Description</label>
              <textarea
                {...register('description')}
                className={`textarea textarea-bordered textarea-lg w-full h-48 leading-relaxed ${errors.description ? 'textarea-error' : ''}`}
                placeholder="Tell users about your turf, facilities, and rules..."
              ></textarea>
              {errors.description && <p className="text-error text-xs mt-1">{errors.description.message}</p>}
            </div>
          </div>
        )}

        {/* PRICING & HOURS - Visual Sections */}
        {activeTab === "pricing" && (
          <div className="space-y-10 animate-in fade-in slide-in-from-bottom-4 duration-500">
            <section>
              <h3 className="text-xl font-bold mb-4 flex items-center gap-2 text-primary">
                <Clock size={24} /> Availability Hours
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 bg-base-200/50 p-6 rounded-2xl border border-base-300">
                <div className="form-control">
                  <label className="label-text font-semibold mb-2 text-sm uppercase">Opens At</label>
                  <Controller
                    name="openTime"
                    control={control}
                    render={({ field }) => (
                      <DatePicker
                        selected={field.value}
                        onChange={(date) => { field.onChange(date); setValue("closeTime", null); }}
                        showTimeSelect showTimeSelectOnly timeIntervals={60} dateFormat="h:mm aa"
                        className="input input-bordered input-lg w-full font-bold text-center"
                      />
                    )}
                  />
                </div>
                <div className="form-control">
                  <label className="label-text font-semibold mb-2 text-sm uppercase">Closes At</label>
                  <Controller
                    name="closeTime"
                    control={control}
                    render={({ field }) => (
                      <DatePicker
                        selected={field.value}
                        onChange={field.onChange}
                        showTimeSelect showTimeSelectOnly timeIntervals={60} dateFormat="h:mm aa"
                        minTime={openTime || setHours(setMinutes(new Date(), 0), 0)}
                        maxTime={setHours(setMinutes(new Date(), 30), 23)}
                        className="input input-bordered input-lg w-full font-bold text-center"
                        disabled={!openTime}
                      />
                    )}
                  />
                </div>
              </div>
            </section>

            <section>
              <h3 className="text-xl font-bold mb-4 flex items-center gap-2 text-primary">
                <DollarSign size={24} /> Dynamic Pricing
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                {[
                  { name: 'weekdayMorning', label: 'Mon-Fri (Day)', sub: '6 AM - 5 PM', color: 'primary' },
                  { name: 'weekdayEvening', label: 'Mon-Fri (Night)', sub: '6 PM - 11 PM', color: 'primary' },
                  { name: 'weekendMorning', label: 'Sat-Sun (Day)', sub: '6 AM - 5 PM', color: 'secondary' },
                  { name: 'weekendEvening', label: 'Sat-Sun (Night)', sub: '6 PM - 11 PM', color: 'secondary' },
                ].map((item) => (
                  <div key={item.name} className={`bg-base-100 border-2 border-${item.color}/10 hover:border-${item.color}/40 p-5 rounded-2xl shadow-sm transition-all group`}>
                    <div className="mb-4">
                       <p className={`text-xs font-black text-${item.color} uppercase`}>{item.label}</p>
                       <p className="text-[10px] opacity-50 font-bold">{item.sub}</p>
                    </div>
                    <div className="relative">
                      <span className="absolute left-4 top-1/2 -translate-y-1/2 font-bold opacity-40">₹</span>
                      <input
                        type="number"
                        {...register(`pricing.${item.name}`, { valueAsNumber: true })}
                        className="input input-bordered w-full pl-8 font-black text-lg focus:input-primary"
                        placeholder="0"
                      />
                    </div>
                  </div>
                ))}
              </div>
            </section>
          </div>
        )}

        {/* SPORTS & MEDIA - Two Column Desktop Layout */}
        {activeTab === "sports" && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-10 animate-in fade-in slide-in-from-bottom-4 duration-500">
            {/* Media Section */}
            <div className="space-y-4">
              <h3 className="text-xl font-bold flex items-center gap-2"><Camera size={24} /> Cover Media</h3>
              <div className="relative group rounded-3xl overflow-hidden aspect-video border-4 border-base-200 bg-base-200">
                {imagePreview ? (
                  <img src={imagePreview} alt="Turf" className="w-full h-full object-cover transition-transform group-hover:scale-105" />
                ) : (
                  <div className="flex flex-col items-center justify-center h-full opacity-40">
                    <Camera size={64} />
                    <p>No Image Uploaded</p>
                  </div>
                )}
                <label className="absolute inset-0 flex items-center justify-center bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer">
                  <span className="btn btn-sm btn-white">Change Photo</span>
                  <input type="file" accept="image/*" onChange={handleImageChange} className="hidden" />
                </label>
              </div>
            </div>

            {/* Sports Section */}
            <div className="space-y-6 bg-base-200/30 p-6 rounded-3xl border border-base-300">
              <h3 className="text-xl font-bold flex items-center gap-2"><Tag size={24} /> Available Sports</h3>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={newSportType}
                  onChange={(e) => setNewSportType(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && (e.preventDefault(), addSportType())}
                  className="input input-bordered flex-1"
                  placeholder="e.g. Football"
                />
                <button type="button" onClick={addSportType} className="btn btn-primary">Add</button>
              </div>
              <div className="flex flex-wrap gap-2">
                {sportTypes.map((type, index) => (
                  <div key={index} className="badge badge-lg badge-secondary p-4 gap-2 font-bold">
                    {type}
                    <X size={14} className="cursor-pointer" onClick={() => removeSportType(type)} />
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Persistent Desktop Actions */}
      <div className="p-6 bg-base-200 border-t border-base-300 flex justify-between items-center flex-shrink-0">
        <p className="text-xs opacity-50 hidden md:block">*All fields are securely updated in real-time</p>
        <div className="flex gap-4 w-full md:w-auto ml-auto">
          <button type="button" onClick={onCancel} className="btn btn-ghost flex-1 md:flex-none">Cancel Changes</button>
          <button type="submit" className="btn btn-primary px-10 flex-1 md:flex-none shadow-lg shadow-primary/30">Save All Changes</button>
        </div>
      </div>
    </form>
  );
};

export default EditTurfForm;