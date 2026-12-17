import { useRef, useState } from "react";
import { HiOutlineCloudUpload, HiOutlineDocumentText, HiOutlineRefresh, HiOutlineTrash } from "react-icons/hi";

export default function SyllabusPdfUploader({ file, existingUrl = "", onChange }) {
     const inputRef = useRef(null);
     const [isDragActive, setIsDragActive] = useState(false);

     const hasPdf = Boolean(file || (typeof existingUrl === "string" && existingUrl.trim()));
     const fileName = file instanceof File
          ? file.name
          : (typeof existingUrl === "string" && existingUrl.trim()
               ? decodeURIComponent(existingUrl.trim().split("/").pop().split("?")[0] || "syllabus.pdf")
               : "");
     const fileSizeText = file instanceof File
          ? `${(file.size / (1024 * 1024) >= 1
               ? `${(file.size / (1024 * 1024)).toFixed(2)} MB`
               : `${Math.max(1, Math.round(file.size / 1024))} KB`)}`
          : "Uploaded PDF";

     const handleFile = (selectedFile) => {
          if (!selectedFile) return;
          const isPdf = selectedFile.type === "application/pdf" || selectedFile.name.toLowerCase().endsWith(".pdf");
          if (!isPdf) return;
          onChange?.({ file: selectedFile, url: "" });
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
          if (e.dataTransfer.files && e.dataTransfer.files[0]) {
               handleFile(e.dataTransfer.files[0]);
          }
     };

     const handleRemove = (e) => {
          e.stopPropagation();
          if (inputRef.current) inputRef.current.value = "";
          onChange?.({ file: null, url: "" });
     };

     const triggerBrowse = (e) => {
          e.stopPropagation();
          inputRef.current?.click();
     };

     return (
          <div className="w-full">
               <input
                    ref={inputRef}
                    type="file"
                    hidden
                    accept="application/pdf,.pdf"
                    onChange={(e) => handleFile(e.target.files?.[0])}
               />

               {hasPdf ? (
                    <div className="relative group overflow-hidden rounded-2xl border border-gray-200 bg-gray-50 p-4 shadow-sm transition-all duration-300 hover:shadow-md">
                         <div className="flex items-center gap-3.5 pr-2">
                              <div className="w-11 h-11 rounded-xl bg-orange-500/10 text-orange-600 flex items-center justify-center shrink-0">
                                   <HiOutlineDocumentText className="w-6 h-6" />
                              </div>
                              <div className="min-w-0 flex-1">
                                   <p className="text-sm font-bold text-gray-800 truncate">{fileName}</p>
                                   <p className="text-[11px] text-gray-500 mt-0.5">{fileSizeText}</p>
                              </div>
                         </div>

                         {/* Glassmorphic Hover Overlay inspired by ImageUploader */}
                         <div className="absolute inset-0 bg-black/60 backdrop-blur-sm opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-center justify-center gap-3">
                              <button
                                   type="button"
                                   onClick={triggerBrowse}
                                   className="flex items-center gap-1.5 bg-white/90 hover:bg-white text-gray-900 font-semibold px-3.5 py-2 rounded-xl shadow-sm text-xs transition-all cursor-pointer"
                              >
                                   <HiOutlineRefresh className="w-4 h-4 text-orange-500" />
                                   <span>Replace</span>
                              </button>
                              <button
                                   type="button"
                                   onClick={handleRemove}
                                   className="flex items-center gap-1.5 bg-red-500/90 hover:bg-red-500 text-white font-semibold px-3.5 py-2 rounded-xl shadow-sm text-xs transition-all cursor-pointer"
                              >
                                   <HiOutlineTrash className="w-4 h-4" />
                                   <span>Remove</span>
                              </button>
                         </div>
                    </div>
               ) : (
                    <div
                         onClick={triggerBrowse}
                         onDragEnter={handleDrag}
                         onDragLeave={handleDrag}
                         onDragOver={handleDrag}
                         onDrop={handleDrop}
                         className={`relative border-2 border-dashed rounded-2xl p-5 flex flex-col items-center justify-center text-center cursor-pointer transition-all duration-300 ${
                              isDragActive
                                   ? "border-orange-500 bg-orange-50/70 scale-[1.01]"
                                   : "border-gray-300 bg-gray-50/50 hover:bg-gray-50 hover:border-orange-400"
                         }`}
                    >
                         <div
                              className={`p-3 rounded-xl mb-2 transition-colors ${
                                   isDragActive ? "bg-orange-500 text-white" : "bg-orange-500/10 text-orange-500"
                              }`}
                         >
                              <HiOutlineCloudUpload className="w-6 h-6" />
                         </div>
                         <p className="text-xs font-bold text-gray-700">
                              {isDragActive ? "Drop syllabus PDF here" : "Click to upload or drag & drop PDF"}
                         </p>
                         <p className="text-[11px] text-gray-400 mt-1">
                              Optional — leave empty to open Lead / Brochure modal
                         </p>
                    </div>
               )}
          </div>
     );
}
