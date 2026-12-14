import { useCallback, useEffect, useState } from "react";
import Breadcrumb from "../components/BreadCrumb";
import ImageUploader from "../components/ImageUploader";
import { getAdminToken } from "../utils/auth";
import { useToast } from "../context/ToastContext";
import {
     HiOutlineAcademicCap,
     HiOutlineChatAlt2,
     HiOutlineLockClosed,
     HiOutlinePencil,
     HiOutlinePlay,
     HiOutlinePlus,
     HiOutlineTrash,
     HiOutlineUsers,
     HiOutlineX,
     HiOutlineBookmark,
     HiOutlineEye,
     HiOutlineEyeOff,
} from "react-icons/hi";

const API = import.meta.env.VITE_BACKEND_URL || "http://localhost:5000/api";

const extractYouTubeId = (rawUrl = "") => {
     const url = String(rawUrl || "").trim();
     if (!url) return "";
     const patterns = [
          /(?:youtube\.com\/watch\?(?:.*&)?v=|youtu\.be\/|youtube\.com\/embed\/|youtube\.com\/shorts\/|youtube\.com\/live\/)([A-Za-z0-9_-]{11})/,
          /^([A-Za-z0-9_-]{11})$/,
     ];
     for (const p of patterns) {
          const m = url.match(p);
          if (m?.[1]) return m[1];
     }
     return "";
};

const CATEGORIES = ["Announcements", "Queries", "Wins!", "LIVE Calls", "Updates", "Resources"];

export default function LmsManager() {
     const { showToast } = useToast();
     const [activeTab, setActiveTab] = useState("courses");
     const [loading, setLoading] = useState(true);
     const [saving, setSaving] = useState(false);

     const [courses, setCourses] = useState([]);
     const [posts, setPosts] = useState([]);
     const [stats, setStats] = useState({ totalUsers: 0, totalCourses: 0, totalLessons: 0, totalPosts: 0 });

     // Course modal state
     const [showCourseModal, setShowCourseModal] = useState(false);
     const [editingCourseId, setEditingCourseId] = useState(null);
     const [courseTitle, setCourseTitle] = useState("");
     const [courseDescription, setCourseDescription] = useState("");
     const [courseThumbnail, setCourseThumbnail] = useState(null);
     const [courseThumbnailUrl, setCourseThumbnailUrl] = useState("");
     const [courseIsPrivate, setCourseIsPrivate] = useState(false);
     const [coursePublished, setCoursePublished] = useState(true);
     const [courseOrder, setCourseOrder] = useState(0);

     // Lessons management state
     const [selectedCourseId, setSelectedCourseId] = useState(null);
     const [showLessonForm, setShowLessonForm] = useState(false);
     const [editingLessonId, setEditingLessonId] = useState(null);
     const [lessonTitle, setLessonTitle] = useState("");
     const [lessonYoutubeUrl, setLessonYoutubeUrl] = useState("");
     const [lessonThumbnail, setLessonThumbnail] = useState(null);
     const [lessonThumbnailUrl, setLessonThumbnailUrl] = useState("");
     const [lessonDuration, setLessonDuration] = useState("");
     const [lessonDescription, setLessonDescription] = useState("");
     const [lessonOrder, setLessonOrder] = useState(0);

     // Community post modal state
     const [showPostModal, setShowPostModal] = useState(false);
     const [postTitle, setPostTitle] = useState("");
     const [postContent, setPostContent] = useState("");
     const [postCategory, setPostCategory] = useState("Announcements");
     const [postAuthorName, setPostAuthorName] = useState("Weekend UX Team");
     const [postPinned, setPostPinned] = useState(true);

     const selectedCourse = courses.find((c) => c._id === selectedCourseId) || null;

     const fetchData = useCallback(async (showSpinner = true) => {
          if (showSpinner) setLoading(true);
          try {
               const headers = { Authorization: `Bearer ${getAdminToken()}` };
               const [coursesRes, postsRes] = await Promise.all([
                    fetch(`${API}/admin/lms/courses`, { headers }),
                    fetch(`${API}/admin/lms/posts`, { headers }),
               ]);
               if (coursesRes.ok) {
                    const data = await coursesRes.json();
                    setCourses(data.courses || []);
                    if (data.stats) setStats(data.stats);
               }
               if (postsRes.ok) {
                    const data = await postsRes.json();
                    setPosts(data.posts || []);
               }
          } catch (err) {
               console.error("Failed to fetch LMS admin data:", err);
               showToast("Failed to load LMS data", "error");
          } finally {
               setLoading(false);
          }
     }, [showToast]);

     useEffect(() => {
          let active = true;
          const headers = { Authorization: `Bearer ${getAdminToken()}` };
          Promise.all([
               fetch(`${API}/admin/lms/courses`, { headers }),
               fetch(`${API}/admin/lms/posts`, { headers }),
          ])
               .then(async ([coursesRes, postsRes]) => {
                    if (!active) return;
                    if (coursesRes.ok) {
                         const data = await coursesRes.json();
                         if (!active) return;
                         setCourses(data.courses || []);
                         if (data.stats) setStats(data.stats);
                    }
                    if (postsRes.ok) {
                         const data = await postsRes.json();
                         if (!active) return;
                         setPosts(data.posts || []);
                    }
               })
               .catch((err) => {
                    console.error("Failed to fetch LMS admin data:", err);
                    if (active) showToast("Failed to load LMS data", "error");
               })
               .finally(() => {
                    if (active) setLoading(false);
               });
          return () => {
               active = false;
          };
     }, [showToast]);

     // --- Course handlers ---
     const openNewCourseModal = () => {
          setEditingCourseId(null);
          setCourseTitle("");
          setCourseDescription("");
          setCourseThumbnail(null);
          setCourseThumbnailUrl("");
          setCourseIsPrivate(false);
          setCoursePublished(true);
          setCourseOrder(courses.length);
          setShowCourseModal(true);
     };

     const openEditCourseModal = (course) => {
          setEditingCourseId(course._id);
          setCourseTitle(course.title || "");
          setCourseDescription(course.description || "");
          setCourseThumbnail(course.thumbnail || null);
          setCourseThumbnailUrl(course.thumbnail || "");
          setCourseIsPrivate(Boolean(course.isPrivate));
          setCoursePublished(course.published !== false);
          setCourseOrder(course.order ?? 0);
          setShowCourseModal(true);
     };

     const handleSaveCourse = async (e) => {
          e.preventDefault();
          if (!courseTitle.trim()) {
               showToast("Course title is required", "error");
               return;
          }
          setSaving(true);
          try {
               const formData = new FormData();
               formData.append("title", courseTitle.trim());
               formData.append("description", courseDescription.trim());
               formData.append("isPrivate", String(courseIsPrivate));
               formData.append("published", String(coursePublished));
               formData.append("order", String(courseOrder));

               if (courseThumbnail instanceof File) {
                    formData.append("thumbnail", courseThumbnail);
               } else if (courseThumbnail === null && !courseThumbnailUrl.trim()) {
                    formData.append("removeThumbnail", "true");
               } else if (courseThumbnailUrl.trim()) {
                    formData.append("thumbnailUrl", courseThumbnailUrl.trim());
               } else if (typeof courseThumbnail === "string") {
                    formData.append("thumbnailUrl", courseThumbnail);
               }

               const endpoint = editingCourseId
                    ? `${API}/admin/lms/courses/${editingCourseId}`
                    : `${API}/admin/lms/courses`;
               const method = editingCourseId ? "PUT" : "POST";

               const res = await fetch(endpoint, { method, body: formData });
               const data = await res.json();
               if (!res.ok) throw new Error(data.error || "Failed to save course");

               showToast(editingCourseId ? "LMS Course updated" : "LMS Course created", "success");
               setShowCourseModal(false);
               await fetchData();
          } catch (err) {
               showToast(err.message || "Error saving course", "error");
          } finally {
               setSaving(false);
          }
     };

     const handleDeleteCourse = async (courseId) => {
          if (!window.confirm("Delete this LMS course and all its lessons?")) return;
          try {
               const res = await fetch(`${API}/admin/lms/courses/${courseId}`, { method: "DELETE" });
               if (!res.ok) {
                    const data = await res.json();
                    throw new Error(data.error || "Delete failed");
               }
               if (selectedCourseId === courseId) setSelectedCourseId(null);
               showToast("LMS Course deleted", "success");
               await fetchData();
          } catch (err) {
               showToast(err.message || "Failed to delete course", "error");
          }
     };

     // --- Lesson handlers ---
     const openNewLessonForm = (course) => {
          setEditingLessonId(null);
          setLessonTitle("");
          setLessonYoutubeUrl("");
          setLessonThumbnail(null);
          setLessonThumbnailUrl("");
          setLessonDuration("");
          setLessonDescription("");
          setLessonOrder(course?.lessons?.length || 0);
          setShowLessonForm(true);
     };

     const openEditLessonForm = (lesson) => {
          setEditingLessonId(lesson._id);
          setLessonTitle(lesson.title || "");
          setLessonYoutubeUrl(lesson.youtubeUrl || "");
          setLessonThumbnail(lesson.thumbnail || null);
          setLessonThumbnailUrl(lesson.thumbnail || "");
          setLessonDuration(lesson.duration || "");
          setLessonDescription(lesson.description || "");
          setLessonOrder(lesson.order ?? 0);
          setShowLessonForm(true);
     };

     const handleSaveLesson = async (e) => {
          e.preventDefault();
          if (!selectedCourse) return;
          if (!lessonTitle.trim() || !lessonYoutubeUrl.trim()) {
               showToast("Lesson title and YouTube URL are required", "error");
               return;
          }
          if (!extractYouTubeId(lessonYoutubeUrl)) {
               showToast("Please enter a valid YouTube video URL", "error");
               return;
          }

          setSaving(true);
          try {
               const formData = new FormData();
               formData.append("title", lessonTitle.trim());
               formData.append("youtubeUrl", lessonYoutubeUrl.trim());
               formData.append("duration", lessonDuration.trim());
               formData.append("description", lessonDescription.trim());
               formData.append("order", String(lessonOrder));

               if (lessonThumbnail instanceof File) {
                    formData.append("thumbnail", lessonThumbnail);
               } else if (lessonThumbnail === null && !lessonThumbnailUrl.trim()) {
                    formData.append("removeThumbnail", "true");
               } else if (lessonThumbnailUrl.trim()) {
                    formData.append("thumbnailUrl", lessonThumbnailUrl.trim());
               } else if (typeof lessonThumbnail === "string") {
                    formData.append("thumbnailUrl", lessonThumbnail);
               }

               const endpoint = editingLessonId
                    ? `${API}/admin/lms/courses/${selectedCourse._id}/lessons/${editingLessonId}`
                    : `${API}/admin/lms/courses/${selectedCourse._id}/lessons`;
               const method = editingLessonId ? "PUT" : "POST";

               const res = await fetch(endpoint, { method, body: formData });
               const data = await res.json();
               if (!res.ok) throw new Error(data.error || "Failed to save lesson");

               showToast(editingLessonId ? "Lesson updated" : "Lesson added", "success");
               setShowLessonForm(false);
               await fetchData();
          } catch (err) {
               showToast(err.message || "Error saving lesson", "error");
          } finally {
               setSaving(false);
          }
     };

     const handleDeleteLesson = async (courseId, lessonId) => {
          if (!window.confirm("Remove this lesson?")) return;
          try {
               const res = await fetch(`${API}/admin/lms/courses/${courseId}/lessons/${lessonId}`, {
                    method: "DELETE",
               });
               if (!res.ok) throw new Error("Failed to delete lesson");
               showToast("Lesson deleted", "success");
               await fetchData();
          } catch (err) {
               showToast(err.message || "Failed to delete lesson", "error");
          }
     };

     // --- Community moderation handlers ---
     const handleCreateAdminPost = async (e) => {
          e.preventDefault();
          if (!postTitle.trim() || !postContent.trim()) {
               showToast("Post title and content are required", "error");
               return;
          }
          setSaving(true);
          try {
               const res = await fetch(`${API}/admin/lms/posts`, {
                    method: "POST",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify({
                         title: postTitle.trim(),
                         content: postContent.trim(),
                         category: postCategory,
                         authorName: postAuthorName.trim() || "Weekend UX Team",
                         isPinned: postPinned,
                    }),
               });
               const data = await res.json();
               if (!res.ok) throw new Error(data.error || "Failed to create post");

               showToast("Community post published", "success");
               setShowPostModal(false);
               setPostTitle("");
               setPostContent("");
               await fetchData();
          } catch (err) {
               showToast(err.message || "Failed to create post", "error");
          } finally {
               setSaving(false);
          }
     };

     const handleTogglePin = async (postId) => {
          try {
               const res = await fetch(`${API}/admin/lms/posts/${postId}/pin`, { method: "PATCH" });
               if (!res.ok) throw new Error("Failed to toggle pin");
               await fetchData();
          } catch (err) {
               showToast(err.message, "error");
          }
     };

     const handleDeletePost = async (postId) => {
          if (!window.confirm("Delete this community post?")) return;
          try {
               const res = await fetch(`${API}/admin/lms/posts/${postId}`, { method: "DELETE" });
               if (!res.ok) throw new Error("Failed to delete post");
               showToast("Post deleted", "success");
               await fetchData();
          } catch (err) {
               showToast(err.message, "error");
          }
     };

     const parsedLessonYtId = extractYouTubeId(lessonYoutubeUrl);

     return (
          <div className="p-6 max-w-7xl mx-auto space-y-6">
               <Breadcrumb current="LMS Portal" />

               {/* Header */}
               <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-6 rounded-2xl border border-gray-200/80 shadow-xs">
                    <div>
                         <h1 className="text-2xl font-bold text-gray-900">LMS & Community Manager</h1>
                         <p className="text-sm text-gray-500 mt-1">
                              Manage free YouTube video courses, lesson order &amp; thumbnails, and LMS community announcements.
                         </p>
                    </div>
                    <div className="flex items-center gap-2.5">
                         {activeTab === "courses" ? (
                              <button
                                   onClick={openNewCourseModal}
                                   className="inline-flex items-center gap-2 bg-orange-600 hover:bg-orange-700 text-white text-sm font-semibold px-4 py-2.5 rounded-xl transition cursor-pointer"
                              >
                                   <HiOutlinePlus className="w-4 h-4" />
                                   New LMS Course
                              </button>
                         ) : (
                              <button
                                   onClick={() => setShowPostModal(true)}
                                   className="inline-flex items-center gap-2 bg-orange-600 hover:bg-orange-700 text-white text-sm font-semibold px-4 py-2.5 rounded-xl transition cursor-pointer"
                              >
                                   <HiOutlinePlus className="w-4 h-4" />
                                   Post Announcement
                              </button>
                         )}
                    </div>
               </div>

               {/* Stats Cards */}
               <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                    {[
                         { label: "LMS Courses", value: stats.totalCourses, icon: HiOutlineAcademicCap, color: "text-orange-600 bg-orange-50" },
                         { label: "Total Lessons", value: stats.totalLessons, icon: HiOutlinePlay, color: "text-emerald-600 bg-emerald-50" },
                         { label: "LMS Members", value: stats.totalUsers, icon: HiOutlineUsers, color: "text-blue-600 bg-blue-50" },
                         { label: "Community Posts", value: stats.totalPosts, icon: HiOutlineChatAlt2, color: "text-amber-600 bg-amber-50" },
                    ].map((stat) => {
                         const Icon = stat.icon;
                         return (
                              <div key={stat.label} className="bg-white p-4 rounded-2xl border border-gray-200/80 flex items-center gap-3.5">
                                   <div className={`w-11 h-11 rounded-xl flex items-center justify-center ${stat.color}`}>
                                        <Icon className="w-5 h-5" />
                                   </div>
                                   <div>
                                        <p className="text-xs font-medium text-gray-500">{stat.label}</p>
                                        <p className="text-xl font-bold text-gray-900">{stat.value}</p>
                                   </div>
                              </div>
                         );
                    })}
               </div>

               {/* Tabs */}
               <div className="flex items-center gap-2 border-b border-gray-200">
                    <button
                         onClick={() => setActiveTab("courses")}
                         className={`px-5 py-2.5 text-sm font-semibold border-b-2 transition cursor-pointer ${
                              activeTab === "courses"
                                   ? "border-orange-600 text-orange-600"
                                   : "border-transparent text-gray-500 hover:text-gray-800"
                         }`}
                    >
                         Classroom Courses &amp; Lessons ({courses.length})
                    </button>
                    <button
                         onClick={() => setActiveTab("community")}
                         className={`px-5 py-2.5 text-sm font-semibold border-b-2 transition cursor-pointer ${
                              activeTab === "community"
                                   ? "border-orange-600 text-orange-600"
                                   : "border-transparent text-gray-500 hover:text-gray-800"
                         }`}
                    >
                         Community Posts ({posts.length})
                    </button>
               </div>

               {loading ? (
                    <div className="py-16 text-center text-gray-500 text-sm">Loading LMS data...</div>
               ) : activeTab === "courses" ? (
                    <div className="space-y-6">
                         {courses.length === 0 ? (
                              <div className="bg-white rounded-2xl border border-dashed border-gray-300 p-12 text-center">
                                   <p className="text-gray-600 font-medium">No LMS courses yet.</p>
                                   <p className="text-xs text-gray-400 mt-1">Click &ldquo;New LMS Course&rdquo; to add free YouTube video courses for students.</p>
                              </div>
                         ) : (
                              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                                   {courses.map((course) => {
                                        const firstYt = extractYouTubeId(course.lessons?.[0]?.youtubeUrl);
                                        const coverImg =
                                             course.thumbnail ||
                                             course.lessons?.[0]?.thumbnail ||
                                             (firstYt ? `https://img.youtube.com/vi/${firstYt}/hqdefault.jpg` : "");
                                        const isSelected = selectedCourseId === course._id;

                                        return (
                                             <div
                                                  key={course._id}
                                                  className={`bg-white rounded-2xl border overflow-hidden flex flex-col transition shadow-xs ${
                                                       isSelected ? "border-orange-500 ring-2 ring-orange-500/20" : "border-gray-200/80"
                                                  }`}
                                             >
                                                  <div className="relative aspect-video bg-gray-900 overflow-hidden">
                                                       {coverImg ? (
                                                            <img src={coverImg} alt={course.title} className="w-full h-full object-fill" />
                                                       ) : (
                                                            <div className="w-full h-full flex items-center justify-center text-gray-500 text-xs">
                                                                 No Thumbnail
                                                            </div>
                                                       )}
                                                       <div className="absolute top-2.5 left-2.5 flex items-center gap-1.5">
                                                            {course.isPrivate ? (
                                                                 <span className="inline-flex items-center gap-1 text-[11px] font-bold bg-black/75 text-white px-2.5 py-1 rounded-full">
                                                                      <HiOutlineLockClosed className="w-3 h-3" /> Private
                                                                 </span>
                                                            ) : (
                                                                 <span className="text-[11px] font-bold bg-emerald-600 text-white px-2.5 py-1 rounded-full">
                                                                      Free / Open
                                                                 </span>
                                                            )}
                                                            {course.published === false && (
                                                                 <span className="inline-flex items-center gap-1 text-[11px] font-bold bg-amber-500 text-white px-2.5 py-1 rounded-full">
                                                                      <HiOutlineEyeOff className="w-3 h-3" /> Draft
                                                                 </span>
                                                            )}
                                                       </div>
                                                  </div>

                                                  <div className="p-4 flex-1 flex flex-col justify-between gap-4">
                                                       <div>
                                                            <div className="flex items-start justify-between gap-2">
                                                                 <h3 className="font-bold text-gray-900 text-base line-clamp-1">{course.title}</h3>
                                                                 <span className="text-[11px] font-semibold text-gray-500 shrink-0">
                                                                      {course.lessons?.length || 0} lessons
                                                                 </span>
                                                            </div>
                                                            <p className="text-xs text-gray-500 mt-1 line-clamp-2">
                                                                 {course.description || "No description"}
                                                            </p>
                                                       </div>

                                                       <div className="flex items-center gap-2 pt-3 border-t border-gray-100">
                                                            <button
                                                                 onClick={() => setSelectedCourseId(isSelected ? null : course._id)}
                                                                 className="flex-1 inline-flex items-center justify-center gap-1.5 bg-gray-900 hover:bg-gray-800 text-white text-xs font-semibold py-2 px-3 rounded-lg transition cursor-pointer"
                                                            >
                                                                 <HiOutlinePlay className="w-3.5 h-3.5" />
                                                                 {isSelected ? "Hide Lessons" : `Manage Lessons (${course.lessons?.length || 0})`}
                                                            </button>
                                                            <button
                                                                 onClick={() => openEditCourseModal(course)}
                                                                 className="p-2 rounded-lg border border-gray-200 text-gray-600 hover:bg-gray-50 cursor-pointer"
                                                                 title="Edit course"
                                                            >
                                                                 <HiOutlinePencil className="w-4 h-4" />
                                                            </button>
                                                            <button
                                                                 onClick={() => handleDeleteCourse(course._id)}
                                                                 className="p-2 rounded-lg border border-red-200 text-red-600 hover:bg-red-50 cursor-pointer"
                                                                 title="Delete course"
                                                            >
                                                                 <HiOutlineTrash className="w-4 h-4" />
                                                            </button>
                                                       </div>
                                                  </div>
                                             </div>
                                        );
                                   })}
                              </div>
                         )}

                         {/* Selected Course Lessons Section */}
                         {selectedCourse && (
                              <div className="bg-white rounded-2xl border border-gray-200 p-6 space-y-5 shadow-xs">
                                   <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-gray-100 pb-4">
                                        <div>
                                             <h2 className="text-lg font-bold text-gray-900">
                                                  Lessons in &ldquo;{selectedCourse.title}&rdquo;
                                             </h2>
                                             <p className="text-xs text-gray-500">
                                                  Add YouTube lesson links, titles, custom thumbnails, durations, and descriptions.
                                             </p>
                                        </div>
                                        <button
                                             onClick={() => openNewLessonForm(selectedCourse)}
                                             className="inline-flex items-center gap-1.5 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold px-4 py-2 rounded-xl cursor-pointer"
                                        >
                                             <HiOutlinePlus className="w-4 h-4" />
                                             Add Lesson
                                        </button>
                                   </div>

                                   {selectedCourse.lessons?.length === 0 ? (
                                        <p className="text-sm text-gray-500 py-6 text-center">
                                             No lessons added yet. Click &ldquo;Add Lesson&rdquo; to embed a YouTube video.
                                        </p>
                                   ) : (
                                        <div className="space-y-3">
                                             {selectedCourse.lessons.map((lesson, idx) => {
                                                  const ytId = extractYouTubeId(lesson.youtubeUrl);
                                                  const thumb =
                                                       lesson.thumbnail ||
                                                       (ytId ? `https://img.youtube.com/vi/${ytId}/hqdefault.jpg` : "");
                                                  return (
                                                       <div
                                                            key={lesson._id}
                                                            className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-3.5 rounded-xl border border-gray-200 bg-gray-50/50"
                                                       >
                                                            <div className="flex items-center gap-3.5 min-w-0">
                                                                 <span className="w-7 h-7 rounded-lg bg-gray-900 text-white text-xs font-bold flex items-center justify-center shrink-0">
                                                                      {idx + 1}
                                                                 </span>
                                                                 {thumb && (
                                                                      <img
                                                                           src={thumb}
                                                                           alt={lesson.title}
                                                                           className="w-20 h-12 rounded-lg object-cover border border-gray-200 shrink-0"
                                                                      />
                                                                 )}
                                                                 <div className="min-w-0">
                                                                      <h4 className="text-sm font-bold text-gray-900 truncate">{lesson.title}</h4>
                                                                      <p className="text-xs text-gray-500 truncate mt-0.5">{lesson.youtubeUrl}</p>
                                                                      {lesson.duration && (
                                                                           <span className="inline-block text-[10px] font-semibold bg-gray-200 text-gray-700 px-2 py-0.5 rounded mt-1">
                                                                                {lesson.duration}
                                                                           </span>
                                                                      )}
                                                                 </div>
                                                            </div>
                                                            <div className="flex items-center gap-2 shrink-0">
                                                                 <button
                                                                      onClick={() => openEditLessonForm(lesson)}
                                                                      className="inline-flex items-center gap-1 text-xs font-semibold px-3 py-1.5 rounded-lg border border-gray-200 bg-white hover:bg-gray-50 text-gray-700 cursor-pointer"
                                                                 >
                                                                      <HiOutlinePencil className="w-3.5 h-3.5" /> Edit
                                                                 </button>
                                                                 <button
                                                                      onClick={() => handleDeleteLesson(selectedCourse._id, lesson._id)}
                                                                      className="inline-flex items-center gap-1 text-xs font-semibold px-3 py-1.5 rounded-lg border border-red-200 bg-white hover:bg-red-50 text-red-600 cursor-pointer"
                                                                 >
                                                                      <HiOutlineTrash className="w-3.5 h-3.5" /> Delete
                                                                 </button>
                                                            </div>
                                                       </div>
                                                  );
                                             })}
                                        </div>
                                   )}
                              </div>
                         )}
                    </div>
               ) : (
                    /* Community Tab */
                    <div className="space-y-4">
                         {posts.length === 0 ? (
                              <div className="bg-white rounded-2xl border border-dashed border-gray-300 p-12 text-center text-gray-500 text-sm">
                                   No community posts yet. Create an announcement or welcome post for students.
                              </div>
                         ) : (
                              posts.map((post) => (
                                   <div
                                        key={post._id}
                                        className={`bg-white p-5 rounded-2xl border flex flex-col sm:flex-row sm:items-start justify-between gap-4 ${
                                             post.isPinned ? "border-amber-300 bg-amber-50/30" : "border-gray-200/80"
                                        }`}
                                   >
                                        <div className="space-y-1.5 min-w-0">
                                             <div className="flex flex-wrap items-center gap-2">
                                                  {post.isPinned && (
                                                       <span className="text-[11px] font-bold bg-amber-100 text-amber-800 px-2 py-0.5 rounded-full">
                                                            Pinned
                                                       </span>
                                                  )}
                                                  <span className="text-[11px] font-semibold bg-gray-100 text-gray-700 px-2.5 py-0.5 rounded-full">
                                                       {post.category}
                                                  </span>
                                                  <span className="text-xs text-gray-500">
                                                       by <strong>{post.authorName}</strong> • {new Date(post.createdAt).toLocaleDateString()}
                                                  </span>
                                             </div>
                                             <h3 className="text-base font-bold text-gray-900">{post.title}</h3>
                                             <p className="text-sm text-gray-600 whitespace-pre-line">{post.content}</p>
                                             <div className="flex items-center gap-4 text-xs text-gray-500 pt-1">
                                                  <span>Likes: {post.likes?.length || 0}</span>
                                                  <span>Comments: {post.comments?.length || 0}</span>
                                             </div>
                                        </div>
                                        <div className="flex items-center gap-2 shrink-0">
                                             <button
                                                  onClick={() => handleTogglePin(post._id)}
                                                  className={`inline-flex items-center gap-1 text-xs font-semibold px-3 py-1.5 rounded-lg border cursor-pointer ${
                                                       post.isPinned
                                                            ? "border-amber-300 bg-amber-100 text-amber-900"
                                                            : "border-gray-200 bg-white text-gray-700 hover:bg-gray-50"
                                                  }`}
                                             >
                                                  <HiOutlineBookmark className="w-3.5 h-3.5" />
                                                  {post.isPinned ? "Unpin" : "Pin"}
                                             </button>
                                             <button
                                                  onClick={() => handleDeletePost(post._id)}
                                                  className="inline-flex items-center gap-1 text-xs font-semibold px-3 py-1.5 rounded-lg border border-red-200 text-red-600 hover:bg-red-50 cursor-pointer"
                                             >
                                                  <HiOutlineTrash className="w-3.5 h-3.5" /> Delete
                                             </button>
                                        </div>
                                   </div>
                              ))
                         )}
                    </div>
               )}

               {/* Course Create/Edit Modal */}
               {showCourseModal && (
                    <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4">
                         <div className="bg-white rounded-2xl max-w-xl w-full max-h-[90vh] overflow-y-auto p-6 space-y-5 shadow-2xl">
                              <div className="flex items-center justify-between border-b border-gray-100 pb-3">
                                   <h2 className="text-lg font-bold text-gray-900">
                                        {editingCourseId ? "Edit LMS Course" : "Create LMS Course"}
                                   </h2>
                                   <button onClick={() => setShowCourseModal(false)} className="p-1.5 rounded-lg hover:bg-gray-100 cursor-pointer">
                                        <HiOutlineX className="w-5 h-5" />
                                   </button>
                              </div>

                              <form onSubmit={handleSaveCourse} className="space-y-4">
                                   <div>
                                        <label className="block text-xs font-bold text-gray-700 mb-1">Course Title *</label>
                                        <input
                                             value={courseTitle}
                                             onChange={(e) => setCourseTitle(e.target.value)}
                                             placeholder="e.g. Start here! or Free UI/UX Foundations"
                                             className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 text-sm focus:outline-none focus:border-orange-500"
                                             required
                                        />
                                   </div>

                                   <div>
                                        <label className="block text-xs font-bold text-gray-700 mb-1">Short Description</label>
                                        <textarea
                                             rows={3}
                                             value={courseDescription}
                                             onChange={(e) => setCourseDescription(e.target.value)}
                                             placeholder="Brief overview shown on the Classroom card..."
                                             className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 text-sm focus:outline-none focus:border-orange-500"
                                        />
                                   </div>

                                   <div className="space-y-2">
                                        <ImageUploader
                                             label="Course Cover Thumbnail"
                                             image={courseThumbnail}
                                             setImage={(val) => {
                                                  setCourseThumbnail(val);
                                                  if (val === null) setCourseThumbnailUrl("");
                                             }}
                                        />
                                        <input
                                             value={courseThumbnailUrl}
                                             onChange={(e) => {
                                                  setCourseThumbnailUrl(e.target.value);
                                                  if (e.target.value) setCourseThumbnail(e.target.value);
                                             }}
                                             placeholder="Or paste thumbnail image URL (optional — auto uses first YouTube video thumbnail)"
                                             className="w-full px-3.5 py-2 rounded-xl border border-gray-200 text-xs focus:outline-none focus:border-orange-500"
                                        />
                                   </div>

                                   <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-1">
                                        <div>
                                             <label className="block text-xs font-bold text-gray-700 mb-1">Display Order</label>
                                             <input
                                                  type="number"
                                                  value={courseOrder}
                                                  onChange={(e) => setCourseOrder(Number(e.target.value))}
                                                  className="w-full px-3 py-2 rounded-xl border border-gray-200 text-sm"
                                             />
                                        </div>
                                        <label className="flex items-center gap-2 px-3 py-2 rounded-xl border border-gray-200 cursor-pointer self-end">
                                             <input
                                                  type="checkbox"
                                                  checked={courseIsPrivate}
                                                  onChange={(e) => setCourseIsPrivate(e.target.checked)}
                                                  className="accent-orange-600"
                                             />
                                             <span className="text-xs font-semibold text-gray-700">Private (Locked)</span>
                                        </label>
                                        <label className="flex items-center gap-2 px-3 py-2 rounded-xl border border-gray-200 cursor-pointer self-end">
                                             <input
                                                  type="checkbox"
                                                  checked={coursePublished}
                                                  onChange={(e) => setCoursePublished(e.target.checked)}
                                                  className="accent-emerald-600"
                                             />
                                             <span className="text-xs font-semibold text-gray-700 flex items-center gap-1">
                                                  <HiOutlineEye className="w-3.5 h-3.5" /> Published
                                             </span>
                                        </label>
                                   </div>

                                   <div className="flex justify-end gap-2.5 pt-3 border-t border-gray-100">
                                        <button
                                             type="button"
                                             onClick={() => setShowCourseModal(false)}
                                             className="px-4 py-2 rounded-xl border border-gray-200 text-sm font-semibold text-gray-600 cursor-pointer"
                                        >
                                             Cancel
                                        </button>
                                        <button
                                             type="submit"
                                             disabled={saving}
                                             className="px-5 py-2 rounded-xl bg-orange-600 hover:bg-orange-700 text-white text-sm font-semibold cursor-pointer disabled:opacity-60"
                                        >
                                             {saving ? "Saving..." : editingCourseId ? "Update Course" : "Create Course"}
                                        </button>
                                   </div>
                              </form>
                         </div>
                    </div>
               )}

               {/* Lesson Add/Edit Modal */}
               {showLessonForm && selectedCourse && (
                    <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4">
                         <div className="bg-white rounded-2xl max-w-xl w-full max-h-[90vh] overflow-y-auto p-6 space-y-5 shadow-2xl">
                              <div className="flex items-center justify-between border-b border-gray-100 pb-3">
                                   <h2 className="text-lg font-bold text-gray-900">
                                        {editingLessonId ? "Edit Lesson" : "Add Lesson"} — {selectedCourse.title}
                                   </h2>
                                   <button onClick={() => setShowLessonForm(false)} className="p-1.5 rounded-lg hover:bg-gray-100 cursor-pointer">
                                        <HiOutlineX className="w-5 h-5" />
                                   </button>
                              </div>

                              <form onSubmit={handleSaveLesson} className="space-y-4">
                                   <div>
                                        <label className="block text-xs font-bold text-gray-700 mb-1">Lesson Title *</label>
                                        <input
                                             value={lessonTitle}
                                             onChange={(e) => setLessonTitle(e.target.value)}
                                             placeholder="e.g. How Community works!"
                                             className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 text-sm focus:outline-none focus:border-emerald-600"
                                             required
                                        />
                                   </div>

                                   <div>
                                        <label className="block text-xs font-bold text-gray-700 mb-1">YouTube Video Link *</label>
                                        <input
                                             value={lessonYoutubeUrl}
                                             onChange={(e) => setLessonYoutubeUrl(e.target.value)}
                                             placeholder="https://www.youtube.com/watch?v=... or https://youtu.be/..."
                                             className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 text-sm focus:outline-none focus:border-emerald-600"
                                             required
                                        />
                                        {parsedLessonYtId ? (
                                             <div className="mt-2 flex items-center gap-3 p-2.5 rounded-xl bg-emerald-50 border border-emerald-200">
                                                  <img
                                                       src={`https://img.youtube.com/vi/${parsedLessonYtId}/hqdefault.jpg`}
                                                       alt="YouTube preview"
                                                       className="w-20 h-12 rounded-lg object-cover"
                                                  />
                                                  <p className="text-xs font-semibold text-emerald-800">
                                                       Valid YouTube video detected ({parsedLessonYtId})
                                                  </p>
                                             </div>
                                        ) : lessonYoutubeUrl ? (
                                             <p className="text-xs text-red-500 mt-1">Could not detect a valid YouTube video ID from this link.</p>
                                        ) : null}
                                   </div>

                                   <div className="grid grid-cols-2 gap-3">
                                        <div>
                                             <label className="block text-xs font-bold text-gray-700 mb-1">Duration (Optional)</label>
                                             <input
                                                  value={lessonDuration}
                                                  onChange={(e) => setLessonDuration(e.target.value)}
                                                  placeholder="e.g. 02:32"
                                                  className="w-full px-3.5 py-2 rounded-xl border border-gray-200 text-sm"
                                             />
                                        </div>
                                        <div>
                                             <label className="block text-xs font-bold text-gray-700 mb-1">Lesson Order</label>
                                             <input
                                                  type="number"
                                                  value={lessonOrder}
                                                  onChange={(e) => setLessonOrder(Number(e.target.value))}
                                                  className="w-full px-3.5 py-2 rounded-xl border border-gray-200 text-sm"
                                             />
                                        </div>
                                   </div>

                                   <div className="space-y-2">
                                        <ImageUploader
                                             label="Custom Lesson Image (Optional — defaults to YouTube thumbnail)"
                                             image={lessonThumbnail}
                                             setImage={(val) => {
                                                  setLessonThumbnail(val);
                                                  if (val === null) setLessonThumbnailUrl("");
                                             }}
                                        />
                                        <input
                                             value={lessonThumbnailUrl}
                                             onChange={(e) => {
                                                  setLessonThumbnailUrl(e.target.value);
                                                  if (e.target.value) setLessonThumbnail(e.target.value);
                                             }}
                                             placeholder="Or paste custom lesson thumbnail URL"
                                             className="w-full px-3.5 py-2 rounded-xl border border-gray-200 text-xs"
                                        />
                                   </div>

                                   <div>
                                        <label className="block text-xs font-bold text-gray-700 mb-1">Lesson Description / Notes</label>
                                        <textarea
                                             rows={3}
                                             value={lessonDescription}
                                             onChange={(e) => setLessonDescription(e.target.value)}
                                             placeholder="Optional summary, links, or takeaway notes shown below video..."
                                             className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 text-sm"
                                        />
                                   </div>

                                   <div className="flex justify-end gap-2.5 pt-3 border-t border-gray-100">
                                        <button
                                             type="button"
                                             onClick={() => setShowLessonForm(false)}
                                             className="px-4 py-2 rounded-xl border border-gray-200 text-sm font-semibold text-gray-600 cursor-pointer"
                                        >
                                             Cancel
                                        </button>
                                        <button
                                             type="submit"
                                             disabled={saving}
                                             className="px-5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-semibold cursor-pointer disabled:opacity-60"
                                        >
                                             {saving ? "Saving..." : editingLessonId ? "Update Lesson" : "Save Lesson"}
                                        </button>
                                   </div>
                              </form>
                         </div>
                    </div>
               )}

               {/* Admin Post Modal */}
               {showPostModal && (
                    <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4">
                         <div className="bg-white rounded-2xl max-w-lg w-full p-6 space-y-4 shadow-2xl">
                              <div className="flex items-center justify-between border-b border-gray-100 pb-3">
                                   <h2 className="text-lg font-bold text-gray-900">Publish Community Post</h2>
                                   <button onClick={() => setShowPostModal(false)} className="p-1.5 rounded-lg hover:bg-gray-100 cursor-pointer">
                                        <HiOutlineX className="w-5 h-5" />
                                   </button>
                              </div>
                              <form onSubmit={handleCreateAdminPost} className="space-y-4">
                                   <div className="grid grid-cols-2 gap-3">
                                        <div>
                                             <label className="block text-xs font-bold text-gray-700 mb-1">Author Name</label>
                                             <input
                                                  value={postAuthorName}
                                                  onChange={(e) => setPostAuthorName(e.target.value)}
                                                  className="w-full px-3 py-2 rounded-xl border border-gray-200 text-sm"
                                             />
                                        </div>
                                        <div>
                                             <label className="block text-xs font-bold text-gray-700 mb-1">Category</label>
                                             <select
                                                  value={postCategory}
                                                  onChange={(e) => setPostCategory(e.target.value)}
                                                  className="w-full px-3 py-2 rounded-xl border border-gray-200 text-sm bg-white"
                                             >
                                                  {CATEGORIES.map((c) => (
                                                       <option key={c} value={c}>{c}</option>
                                                  ))}
                                             </select>
                                        </div>
                                   </div>
                                   <div>
                                        <label className="block text-xs font-bold text-gray-700 mb-1">Post Title *</label>
                                        <input
                                             value={postTitle}
                                             onChange={(e) => setPostTitle(e.target.value)}
                                             placeholder="e.g. Introduce yourself here!"
                                             className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 text-sm"
                                             required
                                        />
                                   </div>
                                   <div>
                                        <label className="block text-xs font-bold text-gray-700 mb-1">Content *</label>
                                        <textarea
                                             rows={4}
                                             value={postContent}
                                             onChange={(e) => setPostContent(e.target.value)}
                                             placeholder="Write your announcement or post message..."
                                             className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 text-sm"
                                             required
                                        />
                                   </div>
                                   <label className="flex items-center gap-2 cursor-pointer">
                                        <input
                                             type="checkbox"
                                             checked={postPinned}
                                             onChange={(e) => setPostPinned(e.target.checked)}
                                             className="accent-orange-600"
                                        />
                                        <span className="text-xs font-semibold text-gray-700">Pin to top of Community feed</span>
                                   </label>
                                   <div className="flex justify-end gap-2.5 pt-2 border-t border-gray-100">
                                        <button
                                             type="button"
                                             onClick={() => setShowPostModal(false)}
                                             className="px-4 py-2 rounded-xl border border-gray-200 text-sm font-semibold text-gray-600 cursor-pointer"
                                        >
                                             Cancel
                                        </button>
                                        <button
                                             type="submit"
                                             disabled={saving}
                                             className="px-5 py-2 rounded-xl bg-orange-600 hover:bg-orange-700 text-white text-sm font-semibold cursor-pointer disabled:opacity-60"
                                        >
                                             {saving ? "Publishing..." : "Publish Post"}
                                        </button>
                                   </div>
                              </form>
                         </div>
                    </div>
               )}
          </div>
     );
}
