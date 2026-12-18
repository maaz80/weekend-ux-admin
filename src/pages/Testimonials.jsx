import { useEffect, useMemo, useState } from "react";
import Breadcrumb from "../components/BreadCrumb";
import { HiOutlineTrash, HiOutlinePlus, HiOutlinePhotograph, HiOutlinePencil } from "react-icons/hi";
import { FaStar, FaStarHalfStroke, FaRegStar } from "react-icons/fa6";
import { getAdminToken } from "../utils/auth";
import { useToast } from "../context/ToastContext";
import ImageUploader from "../components/ImageUploader.jsx";

const API = import.meta.env.VITE_BACKEND_URL || 'http://localhost:5000/api';

export default function Testimonials() {
     const { showToast } = useToast();
     const [testimonials, setTestimonials] = useState([]);
     const [loading, setLoading] = useState(true);
     const [saving, setSaving] = useState(false);
     const [showModal, setShowModal] = useState(false);

     const [name, setName] = useState("");
     const [quote, setQuote] = useState("");
     const [rating, setRating] = useState("5");
     const [avatar, setAvatar] = useState(null);
     const [editingId, setEditingId] = useState(null);
     const [homeTestimonialsConf, setHomeTestimonialsConf] = useState({});
     const [reviewCountInput, setReviewCountInput] = useState("");
     const [savingCount, setSavingCount] = useState(false);

     const ratingSummary = useMemo(() => {
          const count = testimonials.length;
          if (count === 0) return { avg: "5.0", count: 0 };
          const sum = testimonials.reduce((acc, item) => {
               const val = Number(item.rating);
               return acc + (Number.isFinite(val) && val > 0 ? Math.min(5, Math.max(1, val)) : 5);
          }, 0);
          return { avg: (sum / count).toFixed(1), count };
     }, [testimonials]);

     const getInitials = (nameStr) => {
          if (!nameStr) return "";
          const parts = nameStr.trim().split(/\s+/);
          if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
          return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
     };

     const fetchTestimonials = async () => {
          try {
               setLoading(true);
               const res = await fetch(`${API}/testimonials`);
               if (res.ok) {
                    const data = await res.json();
                    setTestimonials(Array.isArray(data) ? data : []);
               }
          } catch (err) {
               console.error("Error fetching testimonials data:", err);
          } finally {
               setLoading(false);
          }
     };

     const fetchHomeTestimonialSettings = async () => {
          try {
               const res = await fetch(`${API}/home`);
               if (res.ok) {
                    const homeData = await res.json();
                    const conf = homeData?.testimonials || {};
                    setHomeTestimonialsConf(conf);
                    setReviewCountInput(conf.ratingCountText || "");
               }
          } catch (err) {
               console.error("Error fetching review count config:", err);
          }
     };

     useEffect(() => {
          fetchTestimonials();
          fetchHomeTestimonialSettings();
     }, []);

     const handleSaveReviewCount = async (e) => {
          e.preventDefault();
          if (savingCount) return;
          setSavingCount(true);
          try {
               const res = await fetch(`${API}/home`, {
                    method: "PUT",
                    headers: {
                         "Content-Type": "application/json",
                         "Authorization": `Bearer ${getAdminToken()}`
                    },
                    body: JSON.stringify({
                         testimonials: {
                              ...homeTestimonialsConf,
                              ratingCountText: reviewCountInput.trim(),
                         }
                    })
               });
               if (res.ok) {
                    const updated = await res.json();
                    setHomeTestimonialsConf(updated?.testimonials || {});
                    showToast("Review count updated!", "success");
               } else {
                    const err = await res.json().catch(() => ({}));
                    showToast(err.error || "Failed to update review count.", "error");
               }
          } catch {
               showToast("Error updating review count.", "error");
          } finally {
               setSavingCount(false);
          }
     };

     const openAddModal = () => {
          setEditingId(null);
          setName("");
          setQuote("");
          setRating("5");
          setAvatar(null);
          setShowModal(true);
     };

     const openEditModal = (t) => {
          setEditingId(t._id);
          setName(t.name || "");
          setQuote(t.quote || "");
          setRating(t.rating !== undefined && t.rating !== null ? String(t.rating) : "5");
          setAvatar(t.avatar || null);
          setShowModal(true);
     };

     const handleSave = async (e) => {
          e.preventDefault();
          if (!name || !quote) {
               showToast("Please fill in name and quote.", "error");
               return;
          }

          setSaving(true);
          try {
               const formData = new FormData();
               formData.append("name", name);
               formData.append("quote", quote);
               formData.append("rating", rating || "5");
               if (avatar instanceof File) {
                    formData.append("avatar", avatar);
               } else if (editingId && avatar === null) {
                    formData.append("removeAvatar", "true");
               }

               let url = `${API}/testimonials`;
               let method = "POST";

               if (editingId) {
                    url = `${API}/testimonials/${editingId}`;
                    method = "PUT";
               }

               const res = await fetch(url, {
                    method,
                    headers: {
                         "Authorization": `Bearer ${getAdminToken()}`
                    },
                    body: formData
               });

               if (res.ok) {
                    showToast("Testimonial saved successfully!", "success");
                    setShowModal(false);
                    fetchTestimonials();
               } else {
                    const err = await res.json().catch(() => ({}));
                    showToast(err.error || "Failed to save testimonial.", "error");
               }
          } catch (err) {
               console.error("Save testimonial error:", err);
               showToast("An error occurred while saving.", "error");
          } finally {
               setSaving(false);
          }
     };

     const handleDelete = async (id) => {
          if (!window.confirm("Are you sure you want to delete this testimonial?")) return;

          try {
               const res = await fetch(`${API}/testimonials/${id}`, {
                    method: "DELETE",
                    headers: {
                         "Authorization": `Bearer ${getAdminToken()}`
                    }
               });

               if (res.ok) {
                    fetchTestimonials();
               } else {
                    showToast("Failed to delete testimonial.", "error");
               }
          } catch (err) {
               console.error("Delete testimonial error:", err);
               showToast("An error occurred while deleting.", "error");
          }
     };

     const inputClass = "w-full px-4 py-2.5 rounded-xl border border-gray-200 bg-gray-50 text-sm text-gray-800 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-orange-500/20 focus:border-orange-500 focus:bg-white transition-all duration-200";
     const labelClass = "block text-xs font-bold text-gray-400 uppercase tracking-wider mb-1.5";

     return (
          <div className="bg-gray-50/50 min-h-screen pb-12 font-sans">
               <Breadcrumb />

               <div className="max-w-7xl mx-auto px-6 lg:px-10">
                    {/* Header */}
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
                         <div>
                              <h1 className="text-2xl font-bold text-gray-900 tracking-tight">Testimonials Manager</h1>
                              <p className="text-sm text-gray-500 mt-1">
                                   Manage reviews displayed on the website.
                                   {testimonials.length > 0 && (
                                        <span className="ml-2 inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-amber-50 border border-amber-200 text-xs font-semibold text-amber-800">
                                             ★ {ratingSummary.avg} / 5 ({ratingSummary.count} {ratingSummary.count === 1 ? "review" : "reviews"})
                                        </span>
                                   )}
                              </p>
                         </div>
                         <button
                              onClick={openAddModal}
                              className="flex items-center gap-2 bg-orange-500 hover:bg-orange-600 text-white text-sm font-semibold px-5 py-2.5 rounded-xl shadow-md shadow-orange-200 transition-all duration-200 hover:-translate-y-0.5 cursor-pointer shrink-0"
                         >
                              <HiOutlinePlus className="w-4 h-4" />
                              Add Testimonial
                         </button>
                    </div>

                    {/* Displayed Review Count Setting (User Pill) */}
                    <form
                         onSubmit={handleSaveReviewCount}
                         className="mb-6 bg-white rounded-2xl p-4 sm:p-5 border border-gray-200/80 shadow-xs flex flex-col sm:flex-row sm:items-end justify-between gap-4"
                    >
                         <div className="flex-1 max-w-md space-y-1">
                              <label className={labelClass}>
                                   Displayed Google Review Count (User Side)
                              </label>
                              <input
                                   type="text"
                                   value={reviewCountInput}
                                   onChange={(e) => setReviewCountInput(e.target.value)}
                                   placeholder="e.g. 55+ reviews (or 120+)"
                                   className={inputClass}
                              />
                         </div>
                         <button
                              type="submit"
                              disabled={savingCount}
                              className="px-5 py-2.5 bg-slate-900 hover:bg-slate-800 text-white text-xs sm:text-sm font-semibold rounded-xl shadow-xs transition-colors cursor-pointer disabled:opacity-60 shrink-0"
                         >
                              {savingCount ? "Saving..." : "Save Review Count"}
                         </button>
                    </form>

                    {loading ? (
                         <div className="h-64 rounded-2xl border border-gray-200 bg-white flex flex-col items-center justify-center text-gray-400 shadow-sm">
                              <div className="w-8 h-8 border-2 border-orange-500 border-t-transparent rounded-full animate-spin mb-3"></div>
                              <span className="text-sm font-medium">Loading Testimonials...</span>
                         </div>
                    ) : testimonials.length === 0 ? (
                         <div className="flex flex-col items-center justify-center py-24 bg-white rounded-2xl p-6 shadow-md shadow-gray-200/40 text-center">
                              <div className="w-14 h-14 bg-gray-50 rounded-2xl shadow-sm shadow-gray-150/40 flex items-center justify-center text-gray-400 mb-4">
                                   <HiOutlinePhotograph className="w-6 h-6" />
                              </div>
                              <p className="text-gray-900 text-base font-semibold">No testimonials found</p>
                              <p className="text-gray-400 text-xs mt-1">Click "Add Testimonial" to create your first review.</p>
                         </div>
                    ) : (
                         <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                              {testimonials.map((t) => (
                                   <div key={t._id} className="bg-white rounded-2xl p-6 shadow-md shadow-gray-200/50 hover:shadow-md transition-all duration-200 flex flex-col justify-between">
                                        <div className="space-y-4">
                                             <div className="flex items-center justify-between gap-2">
                                                  <div className="flex items-center gap-1 text-amber-400">
                                                       {[1, 2, 3, 4, 5].map((pos) => {
                                                            const val = Number(t.rating) || 5;
                                                            if (val >= pos) return <FaStar key={pos} className="w-3.5 h-3.5" />;
                                                            if (val >= pos - 0.5) return <FaStarHalfStroke key={pos} className="w-3.5 h-3.5" />;
                                                            return <FaRegStar key={pos} className="w-3.5 h-3.5 text-gray-300" />;
                                                       })}
                                                  </div>
                                                  <span className="text-xs font-bold text-gray-600 bg-gray-100 px-2 py-0.5 rounded-full">
                                                       {(Number(t.rating) || 5).toFixed(1)} ★
                                                  </span>
                                             </div>
                                             <p className="text-gray-600 text-sm italic leading-relaxed">
                                                  "{t.quote}"
                                             </p>
                                             <div className="flex items-center gap-3 pt-2">
                                                  <div className="w-11 h-11 rounded-full bg-orange-500 text-white flex items-center justify-center font-bold text-sm shrink-0 select-none overflow-hidden">
                                                       {t.avatar ? (
                                                            <img src={t.avatar} alt={`${t.name} testimonial`} className="w-full h-full object-cover" />
                                                       ) : getInitials(t.name)}
                                                  </div>
                                                  <div className="min-w-0">
                                                       <h3 className="font-bold text-gray-900 text-sm truncate">{t.name}</h3>
                                                  </div>
                                             </div>
                                        </div>

                                        <div className="flex gap-2.5 pt-6 border-t border-gray-100 mt-6">
                                             <button
                                                  onClick={() => openEditModal(t)}
                                                  className="flex-1 flex items-center justify-center gap-1.5 bg-orange-50 hover:bg-orange-100 text-orange-600 text-xs font-bold py-2.5 rounded-xl transition-colors duration-200 cursor-pointer"
                                             >
                                                  <HiOutlinePencil className="w-4.5 h-4.5" />
                                                  Edit
                                             </button>
                                             <button
                                                  onClick={() => handleDelete(t._id)}
                                                  className="flex-1 flex items-center justify-center gap-1.5 bg-red-50 hover:bg-red-100 text-red-500 text-xs font-bold py-2.5 rounded-xl transition-colors duration-200 cursor-pointer"
                                             >
                                                  <HiOutlineTrash className="w-4.5 h-4.5" />
                                                  Delete
                                             </button>
                                        </div>
                                   </div>
                              ))}
                         </div>
                    )}
               </div>

               {/* Modal Form */}
               {showModal && (
                    <div className="fixed inset-0 bg-black/40 backdrop-blur-sm flex items-center justify-center z-50 p-4">
                         <div className="bg-white w-full max-w-lg rounded-2xl shadow-2xl overflow-hidden flex flex-col justify-between">
                              <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100 sticky top-0 bg-white z-10">
                                   <h2 className="text-lg font-bold text-gray-900">
                                        {editingId ? "Edit Testimonial" : "Add Testimonial"}
                                   </h2>
                                   <button
                                        onClick={() => setShowModal(false)}
                                        className="w-8 h-8 flex items-center justify-center rounded-full bg-gray-100 hover:bg-gray-200 text-gray-500 transition-colors cursor-pointer"
                                   >
                                        ✕
                                   </button>
                              </div>

                              <form onSubmit={handleSave} className="p-6 space-y-4">
                                   <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                        <div className="space-y-1.5">
                                             <label className={labelClass}>Full Name</label>
                                             <input
                                                  value={name}
                                                  onChange={(e) => setName(e.target.value)}
                                                  placeholder="e.g. Sarah Connor"
                                                  className={inputClass}
                                                  required
                                             />
                                        </div>
                                        <div className="space-y-1.5">
                                             <label className={labelClass}>Star Rating (1 – 5)</label>
                                             <input
                                                  type="number"
                                                  step="0.5"
                                                  min="1"
                                                  max="5"
                                                  value={rating}
                                                  onChange={(e) => setRating(e.target.value)}
                                                  placeholder="e.g. 4.5"
                                                  className={inputClass}
                                                  required
                                             />
                                             <div className="flex flex-wrap gap-1.5 pt-1">
                                                  {["5", "4.5", "4", "3.5", "3"].map((preset) => (
                                                       <button
                                                            key={preset}
                                                            type="button"
                                                            onClick={() => setRating(preset)}
                                                            className={`px-2 py-0.5 rounded-full text-[11px] font-semibold border cursor-pointer transition-colors ${
                                                                 String(rating) === preset
                                                                      ? "bg-orange-500 text-white border-orange-500"
                                                                      : "bg-gray-50 text-gray-600 border-gray-200 hover:bg-gray-100"
                                                            }`}
                                                       >
                                                            {preset} ★
                                                       </button>
                                                  ))}
                                             </div>
                                        </div>
                                   </div>

                                   <div className="space-y-1.5">
                                        <label className={labelClass}>Profile Image</label>
                                        <ImageUploader
                                             setImage={setAvatar}
                                             initialImage={avatar}
                                        />
                                   </div>

                                   <div className="space-y-1.5">
                                        <label className={labelClass}>Feedback Quote</label>
                                        <textarea
                                             value={quote}
                                             onChange={(e) => setQuote(e.target.value)}
                                             placeholder="Enter feedback testimonial content..."
                                             rows={4}
                                             className={`${inputClass} resize-none`}
                                             required
                                        />
                                   </div>

                                   <div className="flex items-center justify-end gap-3 pt-4 border-t border-gray-100">
                                        <button
                                             type="button"
                                             onClick={() => setShowModal(false)}
                                             className="px-5 py-2.5 text-sm font-semibold text-gray-500 hover:text-gray-700 bg-gray-100 hover:bg-gray-200 rounded-xl transition-colors cursor-pointer"
                                        >
                                             Cancel
                                        </button>
                                        <button
                                             type="submit"
                                             disabled={saving}
                                             className={`px-6 py-2.5 text-sm font-semibold text-white rounded-xl shadow-md transition-all duration-200 hover:-translate-y-0.5 cursor-pointer flex items-center gap-2 ${
                                                  saving ? "bg-gray-300 text-gray-500 cursor-not-allowed shadow-none" : "bg-orange-500 hover:bg-orange-400 shadow-orange-200"
                                             }`}
                                        >
                                             {saving ? "Saving..." : "Save Testimonial"}
                                        </button>
                                   </div>
                              </form>
                         </div>
                    </div>
               )}
          </div>
     );
}
