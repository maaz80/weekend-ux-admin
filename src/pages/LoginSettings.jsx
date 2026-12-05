import { useEffect, useMemo, useRef, useState } from "react";
import {
     HiOutlineCloudUpload,
     HiOutlineDesktopComputer,
     HiOutlineDeviceMobile,
     HiOutlineRefresh,
     HiOutlineSave,
     HiOutlineTrash,
} from "react-icons/hi";
import Breadcrumb from "../components/BreadCrumb";
import { getAdminToken } from "../utils/auth";

const API_URL = import.meta.env.VITE_BACKEND_URL || "http://localhost:5000/api";

/**
 * Compact upload slot that renders the live preview inside the dropzone itself
 * and reveals Replace / Delete actions on hover.
 */
function ImageUploadSlot({
     label,
     recommendedSize,
     hint,
     variant = "desktop",
     file,
     currentUrl,
     onFileChange,
     onDelete,
}) {
     const inputRef = useRef(null);
     const [isDragActive, setIsDragActive] = useState(false);

     const objectUrl = useMemo(() => (file ? URL.createObjectURL(file) : ""), [file]);
     useEffect(() => {
          return () => {
               if (objectUrl) URL.revokeObjectURL(objectUrl);
          };
     }, [objectUrl]);

     const previewUrl = objectUrl || currentUrl;
     const DeviceIcon = variant === "mobile" ? HiOutlineDeviceMobile : HiOutlineDesktopComputer;

     const handleSelectedFile = (selected) => {
          if (!selected) return;
          if (!selected.type.startsWith("image/")) return;
          onFileChange(selected);
     };

     const handleDrag = (e) => {
          e.preventDefault();
          e.stopPropagation();
          if (e.type === "dragenter" || e.type === "dragover") {
               setIsDragActive(true);
          } else if (e.type === "dragleave") {
               setIsDragActive(false);
          }
     };

     const handleDrop = (e) => {
          e.preventDefault();
          e.stopPropagation();
          setIsDragActive(false);
          const dropped = e.dataTransfer?.files?.[0];
          if (dropped) handleSelectedFile(dropped);
     };

     const triggerBrowse = (e) => {
          e?.stopPropagation();
          inputRef.current?.click();
     };

     const handleDelete = (e) => {
          e.stopPropagation();
          if (inputRef.current) inputRef.current.value = "";
          onDelete();
     };

     return (
          <div className="space-y-2">
               <div className="flex items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-1.5 text-xs font-bold text-gray-700">
                         <DeviceIcon className="w-4 h-4 text-orange-500 shrink-0" />
                         {label}
                    </span>
                    <span className="text-[10px] font-semibold text-gray-400 bg-gray-100 px-2 py-0.5 rounded-full">
                         {recommendedSize}
                    </span>
               </div>

               <input
                    ref={inputRef}
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={(e) => handleSelectedFile(e.target.files?.[0] || null)}
               />

               <div
                    onDragEnter={handleDrag}
                    onDragOver={handleDrag}
                    onDragLeave={handleDrag}
                    onDrop={handleDrop}
                    onClick={!previewUrl ? triggerBrowse : undefined}
                    className={`relative h-56 w-full rounded-xl overflow-hidden transition-all duration-200 group ${
                         previewUrl
                              ? `border border-gray-200 bg-gray-950 shadow-sm ${
                                     isDragActive ? "ring-2 ring-orange-500" : ""
                                }`
                              : `border-2 border-dashed cursor-pointer flex flex-col items-center justify-center text-center p-4 ${
                                     isDragActive
                                          ? "border-orange-500 bg-orange-50/40"
                                          : "border-gray-200 bg-gray-50/60 hover:border-orange-400 hover:bg-orange-50/15"
                                }`
                    }`}
               >
                    {previewUrl ? (
                         <>
                              <img
                                   src={previewUrl}
                                   alt={`${label} preview`}
                                   className="w-full h-full object-cover object-center transition-transform duration-300 group-hover:scale-105"
                              />

                              {/* Status badge */}
                              <div className="absolute top-2.5 left-2.5 px-2 py-0.5 rounded-full text-[10px] font-semibold bg-black/65 text-white backdrop-blur-sm border border-white/10 pointer-events-none">
                                   {file ? "Ready to save" : "Active"}
                              </div>

                              {/* Hover overlay with Replace & Delete */}
                              <div className="absolute inset-0 bg-black/60 backdrop-blur-[2px] opacity-0 group-hover:opacity-100 focus-within:opacity-100 transition-opacity duration-200 flex items-center justify-center gap-2.5 p-3">
                                   <button
                                        type="button"
                                        onClick={triggerBrowse}
                                        className="inline-flex items-center gap-1.5 bg-white hover:bg-gray-50 text-gray-900 font-semibold px-3.5 py-2 rounded-lg shadow-md text-xs transition-transform hover:scale-105 active:scale-95 cursor-pointer"
                                   >
                                        <HiOutlineRefresh className="w-3.5 h-3.5 text-orange-600" />
                                        <span>Replace</span>
                                   </button>
                                   <button
                                        type="button"
                                        onClick={handleDelete}
                                        className="inline-flex items-center gap-1.5 bg-red-600 hover:bg-red-700 text-white font-semibold px-3.5 py-2 rounded-lg shadow-md text-xs transition-transform hover:scale-105 active:scale-95 cursor-pointer"
                                   >
                                        <HiOutlineTrash className="w-3.5 h-3.5" />
                                        <span>Delete</span>
                                   </button>
                              </div>
                         </>
                    ) : (
                         <div className="flex flex-col items-center gap-2.5 select-none">
                              <div
                                   className={`w-10 h-10 rounded-xl flex items-center justify-center border transition-colors ${
                                        isDragActive
                                             ? "bg-orange-500 border-orange-500 text-white"
                                             : "bg-white border-gray-200 text-gray-400 group-hover:text-orange-500 group-hover:border-orange-200"
                                   }`}
                              >
                                   <HiOutlineCloudUpload className="w-5 h-5" />
                              </div>
                              <div className="space-y-0.5">
                                   <p className="text-xs font-semibold text-gray-700">
                                        Drop image or{" "}
                                        <span className="text-orange-600 underline">browse</span>
                                   </p>
                                   <p className="text-[11px] text-gray-400">
                                        PNG, JPG, JPEG, WEBP
                                   </p>
                              </div>
                         </div>
                    )}
               </div>

               <p className="text-[11px] text-gray-400 leading-snug">{hint}</p>
          </div>
     );
}

export default function LoginSettings() {
     const [loading, setLoading] = useState(true);
     const [saving, setSaving] = useState(false);

     const [currentLoginDesktopUrl, setCurrentLoginDesktopUrl] = useState("");
     const [currentLoginMobileUrl, setCurrentLoginMobileUrl] = useState("");
     const [currentSignupDesktopUrl, setCurrentSignupDesktopUrl] = useState("");
     const [currentSignupMobileUrl, setCurrentSignupMobileUrl] = useState("");

     const [loginDesktopFile, setLoginDesktopFile] = useState(null);
     const [loginMobileFile, setLoginMobileFile] = useState(null);
     const [signupDesktopFile, setSignupDesktopFile] = useState(null);
     const [signupMobileFile, setSignupMobileFile] = useState(null);

     const [toast, setToast] = useState({ show: false, message: "" });

     const displayToast = (message) => {
          setToast({ show: true, message });
          setTimeout(() => setToast({ show: false, message: "" }), 3000);
     };

     const applyNavbarImages = (data) => {
          if (!data) return;
          setCurrentLoginDesktopUrl(data.authDecorativeImage || "");
          setCurrentLoginMobileUrl(data.authMobileDecorativeImage || "");
          setCurrentSignupDesktopUrl(data.authSignupDecorativeImage || "");
          setCurrentSignupMobileUrl(data.authSignupMobileDecorativeImage || "");
     };

     useEffect(() => {
          let active = true;
          const loadInitialSettings = async () => {
               try {
                    const res = await fetch(`${API_URL}/navbar`);
                    if (res.ok && active) {
                         const data = await res.json();
                         applyNavbarImages(data);
                    }
               } catch (err) {
                    console.error("Error fetching login settings:", err);
               } finally {
                    if (active) setLoading(false);
               }
          };
          loadInitialSettings();
          return () => {
               active = false;
          };
     }, []);

     const handleSave = async (e) => {
          if (e) e.preventDefault();

          try {
               setSaving(true);
               const formData = new FormData();

               formData.append("authDecorativeImage", loginDesktopFile || currentLoginDesktopUrl || "");
               formData.append("authMobileDecorativeImage", loginMobileFile || currentLoginMobileUrl || "");
               formData.append("authSignupDecorativeImage", signupDesktopFile || currentSignupDesktopUrl || "");
               formData.append("authSignupMobileDecorativeImage", signupMobileFile || currentSignupMobileUrl || "");

               const res = await fetch(`${API_URL}/navbar`, {
                    method: "PUT",
                    headers: {
                         Authorization: `Bearer ${getAdminToken()}`,
                    },
                    body: formData,
               });

               if (res.ok) {
                    const updated = await res.json().catch(() => null);
                    if (updated) applyNavbarImages(updated);
                    setLoginDesktopFile(null);
                    setLoginMobileFile(null);
                    setSignupDesktopFile(null);
                    setSignupMobileFile(null);
                    displayToast("Login & Signup Modal Images Saved Successfully!");
               } else {
                    const data = await res.json().catch(() => ({}));
                    displayToast(data.error || "Failed to save login settings.");
               }
          } catch (err) {
               console.error("Error saving login settings:", err);
               displayToast("Server error occurred.");
          } finally {
               setSaving(false);
          }
     };

     const sections = [
          {
               key: "login",
               title: "Login Modal",
               subtitle: "Displayed when the user is on the Sign In view.",
               slots: [
                    {
                         key: "login-desktop",
                         label: "Desktop View",
                         variant: "desktop",
                         recommendedSize: "800 × 1000 px",
                         hint: "Left portrait panel on desktop. Uses default if empty.",
                         file: loginDesktopFile,
                         currentUrl: currentLoginDesktopUrl,
                         onFileChange: setLoginDesktopFile,
                         onDelete: () => {
                              setLoginDesktopFile(null);
                              setCurrentLoginDesktopUrl("");
                         },
                    },
                    {
                         key: "login-mobile",
                         label: "Mobile View",
                         variant: "mobile",
                         recommendedSize: "800 × 400 px",
                         hint: "Top banner on mobile. Falls back to Desktop image if empty.",
                         file: loginMobileFile,
                         currentUrl: currentLoginMobileUrl,
                         onFileChange: setLoginMobileFile,
                         onDelete: () => {
                              setLoginMobileFile(null);
                              setCurrentLoginMobileUrl("");
                         },
                    },
               ],
          },
          {
               key: "signup",
               title: "Signup Modal",
               subtitle: "Displayed when the user is on the Create Account view.",
               slots: [
                    {
                         key: "signup-desktop",
                         label: "Desktop View",
                         variant: "desktop",
                         recommendedSize: "800 × 1000 px",
                         hint: "Left portrait panel on desktop. Falls back to Login image if empty.",
                         file: signupDesktopFile,
                         currentUrl: currentSignupDesktopUrl,
                         onFileChange: setSignupDesktopFile,
                         onDelete: () => {
                              setSignupDesktopFile(null);
                              setCurrentSignupDesktopUrl("");
                         },
                    },
                    {
                         key: "signup-mobile",
                         label: "Mobile View",
                         variant: "mobile",
                         recommendedSize: "800 × 400 px",
                         hint: "Top banner on mobile. Falls back to Desktop/Login image if empty.",
                         file: signupMobileFile,
                         currentUrl: currentSignupMobileUrl,
                         onFileChange: setSignupMobileFile,
                         onDelete: () => {
                              setSignupMobileFile(null);
                              setCurrentSignupMobileUrl("");
                         },
                    },
               ],
          },
     ];

     return (
          <div className="bg-gray-50/50 min-h-screen pb-10 font-sans">
               <Breadcrumb />

               <div className="max-w-6xl mx-auto px-6 lg:px-8">
                    {/* Header */}
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
                         <div>
                              <h1 className="text-2xl font-bold text-gray-900 tracking-tight">
                                   User Login &amp; Signup Modal Images
                              </h1>
                              <p className="text-sm text-gray-500 mt-0.5">
                                   Configure desktop and mobile illustrations for the Login and Sign Up modals. Hover any image to replace or delete it.
                              </p>
                         </div>

                         <button
                              onClick={handleSave}
                              disabled={saving || loading}
                              className="inline-flex items-center gap-2 bg-orange-500 hover:bg-orange-600 disabled:bg-orange-300 text-white text-sm font-semibold px-5 py-2.5 rounded-xl shadow-md shadow-orange-200 transition-all duration-200 hover:-translate-y-0.5 cursor-pointer disabled:cursor-not-allowed shrink-0"
                         >
                              <HiOutlineSave className="w-4 h-4" />
                              <span>{saving ? "Saving..." : "Save Settings"}</span>
                         </button>
                    </div>

                    {loading ? (
                         <div className="h-64 rounded-2xl border border-gray-200 bg-white flex flex-col items-center justify-center text-gray-400 shadow-sm">
                              <div className="w-8 h-8 border-2 border-orange-500 border-t-transparent rounded-full animate-spin mb-3"></div>
                              <span className="text-sm font-medium">Loading Settings...</span>
                         </div>
                    ) : (
                         <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                              {sections.map((section) => (
                                   <div
                                        key={section.key}
                                        className="bg-white rounded-2xl p-5 shadow-md shadow-gray-200/50 border border-gray-100 space-y-4"
                                   >
                                        <div className="border-b border-gray-100 pb-3">
                                             <h2 className="text-base font-bold text-gray-900">
                                                  {section.title}
                                             </h2>
                                             <p className="text-xs text-gray-500 mt-0.5">
                                                  {section.subtitle}
                                             </p>
                                        </div>

                                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                             {section.slots.map((slot) => (
                                                  <ImageUploadSlot
                                                       key={slot.key}
                                                       label={slot.label}
                                                       variant={slot.variant}
                                                       recommendedSize={slot.recommendedSize}
                                                       hint={slot.hint}
                                                       file={slot.file}
                                                       currentUrl={slot.currentUrl}
                                                       onFileChange={slot.onFileChange}
                                                       onDelete={slot.onDelete}
                                                  />
                                             ))}
                                        </div>
                                   </div>
                              ))}
                         </div>
                    )}

                    {/* Toast Notification */}
                    <div
                         className={`fixed bottom-6 right-6 flex items-center gap-2.5 bg-gray-900 border border-gray-800 text-white px-5 py-3.5 rounded-xl shadow-2xl transform transition-all duration-300 z-50 ${
                              toast.show
                                   ? "translate-y-0 opacity-100"
                                   : "translate-y-10 opacity-0 pointer-events-none"
                         }`}
                    >
                         <span className="w-1.5 h-1.5 rounded-full bg-orange-500"></span>
                         <span className="font-semibold text-xs">{toast.message}</span>
                    </div>
               </div>
          </div>
     );
}
