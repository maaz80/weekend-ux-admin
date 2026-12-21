import { useEffect, useState } from "react";
import Editor from "../components/Editor";
import ImageUploader from "../components/ImageUploader";
import SyllabusPdfUploader from "../components/SyllabusPdfUploader";
import Breadcrumb from "../components/BreadCrumb";
import { getAdminToken } from "../utils/auth.js";
import { useToast } from "../context/ToastContext";
import { HiOutlineTrash, HiOutlinePlus } from "react-icons/hi";
import {
     FaWandMagicSparkles,
     FaBrain,
     FaMicrochip,
     FaCalendarDays,
     FaRegCalendarDays,
     FaBookOpen,
     FaClock,
     FaLaptop,
     FaUsers,
     FaAward,
} from "react-icons/fa6";

const DEFAULT_CURRICULUM_STATS = [
     { value: "7", label: "Modules" },
     { value: "Figma", label: "Core tool" },
     { value: "3+", label: "Real projects" },
];

const DEFAULT_CURRICULUM_MODULES = [
     {
          title: "UX & UI Foundations",
          subtitle: "Start here, no design background needed",
          topicsText: "UX vs UI: what each role does\nDesign thinking process\nCore design principles\nRoles and workflow in a product team",
     },
     {
          title: "User Research & Information Architecture",
          subtitle: "Understand users before you design",
          topicsText: "User interviews & surveys\nPersonas & user journeys\nInformation architecture & user flows",
     },
     {
          title: "Wireframing",
          subtitle: "Turn ideas into clear layouts",
          topicsText: "Low-fidelity sketching\nMid-fidelity wireframes in Figma\nContent hierarchy & spacing",
     },
     {
          title: "Visual Design",
          subtitle: "Colour, type and polished interfaces",
          topicsText: "Typography & visual hierarchy\nColour theory & accessibility\nGrid systems & UI polish",
     },
     {
          title: "Website & Mobile App Design",
          subtitle: "Design for every screen size",
          topicsText: "Responsive web layouts\niOS & Android UI patterns\nBreakpoint & component adaptation",
     },
     {
          title: "Prototyping & Design Systems",
          subtitle: "Make designs interactive and scalable",
          topicsText: "Interactive Figma prototypes\nAuto-layout & reusable components\nTokens & design system documentation",
     },
     {
          title: "Real Projects & Portfolio",
          subtitle: "Build work you can show employers",
          topicsText: "End-to-end capstone case studies\nPortfolio presentation & storytelling\nMock interviews & career prep",
     },
];

const DEFAULT_KEY_DETAILS_TOP_ITEMS = [
     { icon: "FiClock", label: "DURATION", value: "5 Months", subtext: "120+ hrs live training" },
     { icon: "FaIndianRupeeSign", label: "FEES", value: "₹XX,XXX", subtext: "EMI available" },
     { icon: "FiMonitor", label: "MODE", value: "Live Online", subtext: "Recordings included" },
     { icon: "FiCalendar", label: "TIMINGS", value: "Sat–Sun", subtext: "10 AM – 1 PM" },
];

const DEFAULT_KEY_DETAILS_META_ITEMS = [
     { icon: "FiUsers", label: "Batch size", value: "8–10 students" },
     { icon: "FiStar", label: "Tools", value: "Figma, Photoshop, Illustrator" },
     { icon: "FiAward", label: "Certificate", value: "Included" },
];

const DEFAULT_HIGHLIGHTS = [
     { icon: "FaWandMagicSparkles", label: "Future-Ready Skills", value: "Gen AI & Agentic AI" },
     { icon: "FaCalendarDays", label: "Program Duration", value: "5 Months" },
     { icon: "FaBookOpen", label: "Learning Format", value: "Live, Online, Interactive" },
];

const HIGHLIGHT_ICON_MAP = {
     FaWandMagicSparkles,
     FaBrain,
     FaMicrochip,
     FaCalendarDays,
     FaRegCalendarDays,
     FaBookOpen,
     FaClock,
     FaLaptop,
     FaUsers,
     FaAward,
};

function renderHighlightPreviewIcon(iconName) {
     if (!iconName || !iconName.trim()) return null;
     const trimmed = iconName.trim();
     const matchedKey = Object.keys(HIGHLIGHT_ICON_MAP).find((k) => k.toLowerCase() === trimmed.toLowerCase());
     if (matchedKey) {
          const IconComponent = HIGHLIGHT_ICON_MAP[matchedKey];
          return <IconComponent className="w-4 h-4 text-amber-600 shrink-0" />;
     }
     return null;
}

const API = import.meta.env.VITE_BACKEND_URL || "http://localhost:3000/api";
const EXPLICIT_NONE_TEMPLATE = "__none__";

const getErrorMessage = async (res, fallback) => {
     const data = await res.json().catch(() => ({}));
     return data.error || fallback;
};

export default function Locations() {
     const { showToast } = useToast();
     const [locations, setLocations] = useState([]);
     const [locationModal, setLocationModal] = useState(null);
     const [locationForm, setLocationForm] = useState({ title: "" });
     
     // Item Modal & Form state
     const [itemModal, setItemModal] = useState(null);
     const [selectedLocation, setSelectedLocation] = useState("");
     const [activeTab, setActiveTab] = useState("hero");

     // Original Schema Form Fields
     const [itemTitle, setItemTitle] = useState("");
     const [itemSeoTitle, setItemSeoTitle] = useState("");
     const [itemSeoDescription, setItemSeoDescription] = useState("");
     const [itemSlug, setItemSlug] = useState("");
     const [itemHeading, setItemHeading] = useState("");
     const [itemButtonName, setItemButtonName] = useState("");
     const [itemBadge, setItemBadge] = useState("✓");
     const [itemSubheading, setItemSubheading] = useState("");
     const [itemStartHeading, setItemStartHeading] = useState("");
     const [itemMidHeading, setItemMidHeading] = useState("");
     const [itemEndHeading, setItemEndHeading] = useState("");
     const [itemHeroButtonLink, setItemHeroButtonLink] = useState("");
     const [itemHeroImage, setItemHeroImage] = useState("");
     const [itemHeroImageFile, setItemHeroImageFile] = useState(null);
     const [itemContent, setItemContent] = useState("");
     const [itemImageurl, setItemImageurl] = useState("");
     const [itemImageFile, setItemImageFile] = useState(null);
     const [itemImageAlt, setItemImageAlt] = useState("");
     const [itemRelatedTitle, setItemRelatedTitle] = useState("");
     const [itemRelatedStart, setItemRelatedStart] = useState("");
     const [itemRelatedMid, setItemRelatedMid] = useState("");
     const [itemRelatedEnd, setItemRelatedEnd] = useState("");
     const [itemRelatedDesc, setItemRelatedDesc] = useState("");
     const [faqTitle, setFaqTitle] = useState("");
     const [faqStartheading, setFaqStartheading] = useState("");
     const [faqMidheading, setFaqMidheading] = useState("");
     const [faqEndheading, setFaqEndheading] = useState("");
     const [faqDescription, setFaqDescription] = useState("");
     const [faqItems, setFaqItems] = useState([]);
     const [itemSchemas, setItemSchemas] = useState([]);
     const [itemHighlights, setItemHighlights] = useState([]);
     const [selectedHighlightSourceId, setSelectedHighlightSourceId] = useState("");
     const [itemTrainerTemplateId, setItemTrainerTemplateId] = useState("");
     const [itemCurriculumTemplateId, setItemCurriculumTemplateId] = useState("");
     const [itemKeyDetailsTemplateId, setItemKeyDetailsTemplateId] = useState("");
     const [itemEditorialTemplateId, setItemEditorialTemplateId] = useState("");

     // Outside Editorial (Written by & Reviewed by) Templates state
     const [editorialTemplates, setEditorialTemplates] = useState([]);
     const [editorialModal, setEditorialModal] = useState(null);
     const [writtenByAvatarFile, setWrittenByAvatarFile] = useState(null);
     const [reviewedByAvatarFile, setReviewedByAvatarFile] = useState(null);
     const [editorialForm, setEditorialForm] = useState({
          templateName: "",
          writtenBy: {
               avatar: "",
               name: "",
               designation: "",
               linkedinUrl: "",
               bio: "",
          },
          reviewedBy: {
               avatar: "",
               name: "",
               designation: "",
               linkedinUrl: "",
               bio: "",
          },
     });

     // Outside Curriculum Templates state
     const [curriculumTemplates, setCurriculumTemplates] = useState([]);
     const [curriculumModal, setCurriculumModal] = useState(null);
     const [templateManagerModal, setTemplateManagerModal] = useState(null); // "trainer" | "curriculum" | "keyDetails" | "editorial" | null
     const [curriculumPdfFile, setCurriculumPdfFile] = useState(null);
     const [curriculumForm, setCurriculumForm] = useState({
          templateName: "",
          heading: "",
          description: "",
          stats: DEFAULT_CURRICULUM_STATS,
          buttonText: "Download full syllabus",
          buttonLink: "",
          modules: DEFAULT_CURRICULUM_MODULES,
     });

     // Outside Key Details Templates state
     const [keyDetailsTemplates, setKeyDetailsTemplates] = useState([]);
     const [keyDetailsModal, setKeyDetailsModal] = useState(null);
     const [keyDetailsForm, setKeyDetailsForm] = useState({
          templateName: "",
          heading: "",
          description: "",
          topItems: DEFAULT_KEY_DETAILS_TOP_ITEMS,
          metaItems: DEFAULT_KEY_DETAILS_META_ITEMS,
          ctaButtonText: "Book a free demo",
          ctaButtonLink: "",
          phoneButtonText: "Call +91 95992 72764",
          phoneNumber: "+919599272764",
     });

     // Outside Trainer Templates & Common Heading/Subheading state
     const [trainerTemplates, setTrainerTemplates] = useState([]);
     const [trainerConfig, setTrainerConfig] = useState({ heading: "Meet Your Trainer", subheading: "" });
     const [trainerModal, setTrainerModal] = useState(null);
     const [trainerForm, setTrainerForm] = useState({
          name: "",
          role: "",
          image: "",
          experience: "",
          studentsTrained: "",
          bio: "",
          expertiseText: "",
          linkedinUrl: "",
          linkedinButtonText: "View LinkedIn",
          demoButtonText: "Book a Demo Class",
          demoButtonLink: "",
     });
     const [trainerImageFile, setTrainerImageFile] = useState(null);

     const [loadingAction, setLoadingAction] = useState(null);

     const fetchLocations = async () => {
          try {
               const res = await fetch(`${API}/locations`, {
                    headers: {
                         "Authorization": `Bearer ${getAdminToken()}`
                    }
               });
               if (res.ok) {
                    const data = await res.json();
                    setLocations(Array.isArray(data) ? data : []);
               }
          } catch (err) {
               console.error("Failed to fetch locations:", err);
          }
     };

     const fetchTrainers = async () => {
          try {
               const res = await fetch(`${API}/location-trainers`, {
                    headers: {
                         "Authorization": `Bearer ${getAdminToken()}`
                    }
               });
               if (res.ok) {
                    const data = await res.json();
                    setTrainerTemplates(Array.isArray(data?.trainers) ? data.trainers : []);
                    if (data?.config) {
                         setTrainerConfig({
                              heading: data.config.heading ?? "Meet Your Trainer",
                              subheading: data.config.subheading ?? "",
                         });
                    }
               }
          } catch (err) {
               console.error("Failed to fetch location trainers:", err);
          }
     };

     const fetchKeyDetailsTemplates = async () => {
          try {
               const res = await fetch(`${API}/location-key-details`, {
                    headers: {
                         "Authorization": `Bearer ${getAdminToken()}`
                    }
               });
               if (res.ok) {
                    const data = await res.json();
                    setKeyDetailsTemplates(Array.isArray(data) ? data : []);
               }
          } catch (err) {
               console.error("Failed to fetch key details templates:", err);
          }
     };

     const fetchCurriculumTemplates = async () => {
          try {
               const res = await fetch(`${API}/location-curriculum`, {
                    headers: {
                         "Authorization": `Bearer ${getAdminToken()}`
                    }
               });
               if (res.ok) {
                    const data = await res.json();
                    setCurriculumTemplates(Array.isArray(data) ? data : []);
               }
          } catch (err) {
               console.error("Failed to fetch curriculum templates:", err);
          }
     };

     const fetchEditorialTemplates = async () => {
          try {
               const res = await fetch(`${API}/location-editorial`, {
                    headers: {
                         "Authorization": `Bearer ${getAdminToken()}`
                    }
               });
               if (res.ok) {
                    const data = await res.json();
                    setEditorialTemplates(Array.isArray(data) ? data : []);
               }
          } catch (err) {
               console.error("Failed to fetch editorial templates:", err);
          }
     };

     useEffect(() => {
          fetchLocations();
          fetchTrainers();
          fetchKeyDetailsTemplates();
          fetchCurriculumTemplates();
          fetchEditorialTemplates();
     }, []);

     const saveLocation = async () => {
          if (loadingAction) return;
          setLoadingAction("location");

          const url = locationModal?.location
               ? `${API}/locations/${locationModal.location._id}`
               : `${API}/locations`;

          try {
               const res = await fetch(url, {
                    method: locationModal?.location ? "PUT" : "POST",
                    headers: {
                         "Content-Type": "application/json",
                         "Authorization": `Bearer ${getAdminToken()}`
                    },
                    body: JSON.stringify(locationForm)
               });

               if (!res.ok) {
                    showToast(await getErrorMessage(res, "Location group save failed."), "error");
                    return;
               }

               setLocationModal(null);
               await fetchLocations();
               showToast("Location group saved successfully!", "success");
          } catch (error) {
               showToast("Error saving location group", "error");
          } finally {
               setLoadingAction(null);
          }
     };

     const deleteLocation = async (locationId) => {
          if (!window.confirm("Are you sure you want to delete this Location Group and all its items?")) return;
          try {
               const res = await fetch(`${API}/locations/${locationId}`, {
                    method: "DELETE",
                    headers: {
                         "Authorization": `Bearer ${getAdminToken()}`
                    }
               });
               if (res.ok) {
                    await fetchLocations();
                    showToast("Location group deleted successfully!", "success");
               } else {
                    showToast("Failed to delete location group", "error");
               }
          } catch (error) {
               showToast("Error deleting location group", "error");
          }
     };

     const openLocationModal = (location = null) => {
          setLocationModal({ location });
          setLocationForm({
               title: location?.title || ""
          });
     };

     const openItemModal = (location, item = null) => {
          setItemModal({ location, item });
          setSelectedLocation(location._id);
          setActiveTab("hero");

          const hero0 = item?.hero?.[0] || {};
          setItemTitle(hero0.title || item?.title || "");
          setItemSeoTitle(hero0.seotitle || "");
          setItemSeoDescription(hero0.seodescription || "");
          setItemSlug(hero0.slug || item?.slug || "");
          setItemHeading(hero0.heading || "");
          setItemButtonName(hero0.buttonName || item?.heroButton || "ENROLL NOW");
          setItemBadge(hero0.badge || "✓");
          setItemSubheading(hero0.subheading || "");
          setItemStartHeading(hero0.startheading || "");
          setItemMidHeading(hero0.midheading || "");
          setItemEndHeading(hero0.endheading || "");
          setItemHeroButtonLink(hero0.buttonLink || "");
          setItemHeroImage(hero0.heroImage || hero0.image || item?.heroImage || "");
          setItemHeroImageFile(null);

          setItemContent(item?.content || "");
          setItemImageurl(item?.image?.imageurl || "");
          setItemImageFile(null);
          setItemImageAlt(item?.image?.alt || "");
          setItemRelatedTitle(item?.relatedBlogs?.title || "");
          setItemRelatedStart(item?.relatedBlogs?.startheading || "");
          setItemRelatedMid(item?.relatedBlogs?.midheading || "");
          setItemRelatedEnd(item?.relatedBlogs?.endheading || "");
          setItemRelatedDesc(item?.relatedBlogs?.description || "");

          const itemFaq = item?.faq || {};
          if (Array.isArray(itemFaq)) {
               setFaqItems(itemFaq);
               setFaqTitle("");
               setFaqStartheading("");
               setFaqMidheading("");
               setFaqEndheading("");
               setFaqDescription("");
          } else {
               setFaqTitle(itemFaq.title || "");
               setFaqStartheading(itemFaq.startheading || "");
               setFaqMidheading(itemFaq.midheading || "");
               setFaqEndheading(itemFaq.endheading || "");
               setFaqDescription(itemFaq.description || "");
               setFaqItems(itemFaq.items || []);
          }
          setItemSchemas(item?.schemas || []);
          setItemHighlights(
               Array.isArray(item?.highlights)
                    ? item.highlights.map((h) => ({
                         icon: h.icon || "",
                         label: h.label || "",
                         value: h.value || "",
                    }))
                    : []
          );
          setSelectedHighlightSourceId("");

          const resolveAutoTemplateId = (field, templatesList) => {
               const validSet = new Set((templatesList || []).map((t) => String(t._id)));
               const counts = new Map();
               for (const loc of locations) {
                    for (const it of loc.items || []) {
                         const val = String(it?.[field] || "").trim();
                         if (val && val !== EXPLICIT_NONE_TEMPLATE && validSet.has(val)) {
                              counts.set(val, (counts.get(val) || 0) + 1);
                         }
                    }
               }
               let bestId = "";
               let bestCount = 0;
               for (const [tplId, count] of counts.entries()) {
                    if (count > bestCount) {
                         bestCount = count;
                         bestId = tplId;
                    }
               }
               return bestId;
          };

          const getInitialTemplateValue = (rawValue, field, templatesList) => {
               const trimmed = String(rawValue || "").trim();
               if (trimmed === EXPLICIT_NONE_TEMPLATE) return EXPLICIT_NONE_TEMPLATE;
               if (trimmed && templatesList.some((t) => t._id === trimmed)) return trimmed;
               return resolveAutoTemplateId(field, templatesList);
          };

          setItemTrainerTemplateId(getInitialTemplateValue(item?.trainerTemplateId, "trainerTemplateId", trainerTemplates));
          setItemCurriculumTemplateId(getInitialTemplateValue(item?.curriculumTemplateId, "curriculumTemplateId", curriculumTemplates));
          setItemKeyDetailsTemplateId(getInitialTemplateValue(item?.keyDetailsTemplateId, "keyDetailsTemplateId", keyDetailsTemplates));
          setItemEditorialTemplateId(getInitialTemplateValue(item?.editorialTemplateId, "editorialTemplateId", editorialTemplates));
     };

     const saveItem = async () => {
          if (loadingAction) return;
          if (!selectedLocation) {
               showToast("Please select a location group.", "error");
               return;
          }
          if (!itemTitle.trim()) {
               showToast("Item title is required.", "error");
               return;
          }
          setLoadingAction("item");

          const existing = itemModal.item || {};
          const payload = {
               _id: existing._id,
               title: itemTitle,
               seoTitle: itemSeoTitle,
               seoDescription: itemSeoDescription,
               slug: itemSlug,
               heroHeading: itemHeading,
               heroButton: itemButtonName,
               badge: itemBadge,
               subheading: itemSubheading,
               startheading: itemStartHeading,
               midheading: itemMidHeading,
               endheading: itemEndHeading,
               buttonLink: itemHeroButtonLink,
               heroImage: typeof itemHeroImage === "string" ? itemHeroImage : "",
               hero: [{
                    title: itemTitle,
                    seotitle: itemSeoTitle,
                    seodescription: itemSeoDescription,
                    slug: itemSlug,
                    heading: itemHeading,
                    buttonName: itemButtonName,
                    badge: itemBadge,
                    subheading: itemSubheading,
                    startheading: itemStartHeading,
                    midheading: itemMidHeading,
                    endheading: itemEndHeading,
                    buttonLink: itemHeroButtonLink,
                    heroImage: typeof itemHeroImage === "string" ? itemHeroImage : "",
                    image: typeof itemHeroImage === "string" ? itemHeroImage : ""
               }],
               content: itemContent,
               image: {
                    imageurl: itemImageurl,
                    alt: itemImageAlt
               },
               relatedBlogs: {
                    title: itemRelatedTitle,
                    startheading: itemRelatedStart,
                    midheading: itemRelatedMid,
                    endheading: itemRelatedEnd,
                    description: itemRelatedDesc
               },
               faq: {
                    title: faqTitle,
                    startheading: faqStartheading,
                    midheading: faqMidheading,
                    endheading: faqEndheading,
                    description: faqDescription,
                    items: faqItems
               },
               highlights: itemHighlights
                    .filter((h) => (h.icon && h.icon.trim()) || (h.label && h.label.trim()) || (h.value && h.value.trim()))
                    .map((h) => ({
                         icon: (h.icon || "").trim(),
                         label: (h.label || "").trim(),
                         value: (h.value || "").trim(),
                    })),
               trainerTemplateId: itemTrainerTemplateId || "",
               curriculumTemplateId: itemCurriculumTemplateId || "",
               keyDetailsTemplateId: itemKeyDetailsTemplateId || "",
               editorialTemplateId: itemEditorialTemplateId || "",
               schemas: itemSchemas
          };

          const formData = new FormData();
          formData.append("data", JSON.stringify(payload));
          if (itemImageFile) {
               formData.append("image", itemImageFile);
          }
          if (itemHeroImageFile) {
               formData.append("heroImage", itemHeroImageFile);
          }

          try {
               if (existing._id && selectedLocation !== itemModal.location._id) {
                    // Move item to new location group: delete from old, add to new
                    await fetch(`${API}/locations/${itemModal.location._id}/items/${existing._id}`, {
                         method: "DELETE",
                         headers: {
                              "Authorization": `Bearer ${getAdminToken()}`
                         }
                    });
                    const addRes = await fetch(`${API}/locations/${selectedLocation}/items`, {
                         method: "POST",
                         headers: {
                              "Authorization": `Bearer ${getAdminToken()}`
                         },
                         body: formData
                    });
                    if (!addRes.ok) {
                         showToast(await getErrorMessage(addRes, "Item move failed."), "error");
                         return;
                    }
               } else {
                    const url = existing._id
                         ? `${API}/locations/${selectedLocation}/items/${existing._id}`
                         : `${API}/locations/${selectedLocation}/items`;
                    const res = await fetch(url, {
                         method: existing._id ? "PUT" : "POST",
                         headers: {
                              "Authorization": `Bearer ${getAdminToken()}`
                         },
                         body: formData
                    });
                    if (!res.ok) {
                         showToast(await getErrorMessage(res, "Item save failed."), "error");
                         return;
                    }
               }

               setItemModal(null);
               await fetchLocations();
               showToast("Item saved successfully!", "success");
          } catch (error) {
               showToast("Error saving item", "error");
          } finally {
               setLoadingAction(null);
          }
     };

     const deleteItem = async (locationId, itemId) => {
          if (!window.confirm("Are you sure you want to delete this Location Item?")) return;
          try {
               const res = await fetch(`${API}/locations/${locationId}/items/${itemId}`, {
                    method: "DELETE",
                    headers: {
                         "Authorization": `Bearer ${getAdminToken()}`
                    }
               });
               if (res.ok) {
                    await fetchLocations();
                    showToast("Item deleted successfully!", "success");
               } else {
                    showToast("Failed to delete item", "error");
               }
          } catch (error) {
               showToast("Error deleting item", "error");
          }
     };

     const openTrainerModal = (trainer = null) => {
          setTrainerModal({ trainer });
          setTrainerImageFile(null);
          setTrainerForm({
               name: trainer?.name || "",
               role: trainer?.role || "",
               image: trainer?.image || "",
               experience: trainer?.experience || "",
               studentsTrained: trainer?.studentsTrained || "",
               bio: trainer?.bio || "",
               expertiseText: Array.isArray(trainer?.expertise) ? trainer.expertise.join(", ") : "",
               linkedinUrl: trainer?.linkedinUrl || "",
               linkedinButtonText: trainer?.linkedinButtonText || "View LinkedIn",
               demoButtonText: trainer?.demoButtonText || "Book a Demo Class",
               demoButtonLink: trainer?.demoButtonLink || "",
          });
     };

     const saveTrainerTemplate = async () => {
          if (loadingAction) return;
          if (!trainerForm.name.trim()) {
               showToast("Trainer name is required.", "error");
               return;
          }
          setLoadingAction("trainer");
          try {
               const payload = {
                    name: trainerForm.name.trim(),
                    role: trainerForm.role.trim(),
                    image: trainerForm.image || "",
                    experience: trainerForm.experience.trim(),
                    studentsTrained: trainerForm.studentsTrained.trim(),
                    bio: trainerForm.bio.trim(),
                    expertise: trainerForm.expertiseText
                         .split(",")
                         .map((s) => s.trim())
                         .filter(Boolean),
                    linkedinUrl: trainerForm.linkedinUrl.trim(),
                    linkedinButtonText: trainerForm.linkedinButtonText.trim() || "View LinkedIn",
                    demoButtonText: trainerForm.demoButtonText.trim() || "Book a Demo Class",
                    demoButtonLink: trainerForm.demoButtonLink.trim(),
               };
               const formData = new FormData();
               formData.append("data", JSON.stringify(payload));
               if (trainerImageFile) {
                    formData.append("image", trainerImageFile);
               }

               const existingId = trainerModal?.trainer?._id;
               const url = existingId
                    ? `${API}/location-trainers/${existingId}`
                    : `${API}/location-trainers`;
               const res = await fetch(url, {
                    method: existingId ? "PUT" : "POST",
                    headers: { "Authorization": `Bearer ${getAdminToken()}` },
                    body: formData,
               });
               if (!res.ok) {
                    showToast(await getErrorMessage(res, "Trainer template save failed."), "error");
                    return;
               }
               setTrainerModal(null);
               await fetchTrainers();
               showToast("Trainer template saved!", "success");
          } catch {
               showToast("Error saving trainer template", "error");
          } finally {
               setLoadingAction(null);
          }
     };

     const deleteTrainerTemplate = async (trainerId) => {
          if (!window.confirm("Delete this trainer template? Any locations using it will unlink it.")) return;
          try {
               const res = await fetch(`${API}/location-trainers/${trainerId}`, {
                    method: "DELETE",
                    headers: { "Authorization": `Bearer ${getAdminToken()}` },
               });
               if (res.ok) {
                    await Promise.all([fetchTrainers(), fetchLocations()]);
                    showToast("Trainer template deleted!", "success");
               } else {
                    showToast(await getErrorMessage(res, "Failed to delete trainer template"), "error");
               }
          } catch {
               showToast("Error deleting trainer template", "error");
          }
     };

     const saveTrainerConfig = async () => {
          if (loadingAction) return;
          setLoadingAction("trainerConfig");
          try {
               const res = await fetch(`${API}/location-trainer-config`, {
                    method: "PUT",
                    headers: {
                         "Content-Type": "application/json",
                         "Authorization": `Bearer ${getAdminToken()}`,
                    },
                    body: JSON.stringify(trainerConfig),
               });
               if (!res.ok) {
                    showToast(await getErrorMessage(res, "Failed to save trainer section settings"), "error");
                    return;
               }
               showToast("Common trainer heading & subheading saved!", "success");
          } catch {
               showToast("Error saving trainer section settings", "error");
          } finally {
               setLoadingAction(null);
          }
     };

     const openKeyDetailsModal = (tpl = null) => {
          setKeyDetailsModal({ tpl });
          setKeyDetailsForm({
               templateName: tpl?.templateName || "",
               heading: tpl?.heading || "UI UX Course in {city}: Key Details",
               description: tpl?.description || "Duration, fees, mode and timings in one place.",
               topItems: Array.isArray(tpl?.topItems) && tpl.topItems.length > 0
                    ? tpl.topItems.map((it) => ({
                         icon: it.icon || "",
                         label: it.label || "",
                         value: it.value || "",
                         subtext: it.subtext || "",
                    }))
                    : DEFAULT_KEY_DETAILS_TOP_ITEMS.map((d) => ({ ...d })),
               metaItems: Array.isArray(tpl?.metaItems) && tpl.metaItems.length > 0
                    ? tpl.metaItems.map((it) => ({
                         icon: it.icon || "",
                         label: it.label || "",
                         value: it.value || "",
                    }))
                    : DEFAULT_KEY_DETAILS_META_ITEMS.map((d) => ({ ...d })),
               ctaButtonText: tpl?.ctaButtonText || "Book a free demo",
               ctaButtonLink: tpl?.ctaButtonLink || "",
               phoneButtonText: tpl?.phoneButtonText || "Call +91 95992 72764",
               phoneNumber: tpl?.phoneNumber || "+919599272764",
          });
     };

     const saveKeyDetailsTemplate = async () => {
          if (loadingAction) return;
          if (!keyDetailsForm.templateName.trim()) {
               showToast("Template name is required.", "error");
               return;
          }
          setLoadingAction("keyDetails");
          try {
               const existingId = keyDetailsModal?.tpl?._id;
               const url = existingId
                    ? `${API}/location-key-details/${existingId}`
                    : `${API}/location-key-details`;
               const res = await fetch(url, {
                    method: existingId ? "PUT" : "POST",
                    headers: {
                         "Content-Type": "application/json",
                         "Authorization": `Bearer ${getAdminToken()}`,
                    },
                    body: JSON.stringify(keyDetailsForm),
               });
               if (!res.ok) {
                    showToast(await getErrorMessage(res, "Key details template save failed."), "error");
                    return;
               }
               setKeyDetailsModal(null);
               await fetchKeyDetailsTemplates();
               showToast("Key details template saved!", "success");
          } catch {
               showToast("Error saving key details template", "error");
          } finally {
               setLoadingAction(null);
          }
     };

     const deleteKeyDetailsTemplate = async (templateId) => {
          if (!window.confirm("Delete this Key Details template? Any locations using it will unlink it.")) return;
          try {
               const res = await fetch(`${API}/location-key-details/${templateId}`, {
                    method: "DELETE",
                    headers: { "Authorization": `Bearer ${getAdminToken()}` },
               });
               if (res.ok) {
                    await Promise.all([fetchKeyDetailsTemplates(), fetchLocations()]);
                    showToast("Key details template deleted!", "success");
               } else {
                    showToast(await getErrorMessage(res, "Failed to delete key details template"), "error");
               }
          } catch {
               showToast("Error deleting key details template", "error");
          }
     };

     const openCurriculumModal = (tpl = null) => {
          setCurriculumModal({ tpl });
          setCurriculumPdfFile(null);
          setCurriculumForm({
               templateName: tpl?.templateName || "",
               heading: tpl?.heading || "What You'll Learn in the UI UX Course in {city}",
               description: tpl?.description || "A step-by-step path from design basics to a job-ready portfolio, built around real projects and industry tools.",
               stats: Array.isArray(tpl?.stats) && tpl.stats.length > 0
                    ? tpl.stats.map((s) => ({ value: s.value || "", label: s.label || "" }))
                    : DEFAULT_CURRICULUM_STATS.map((s) => ({ ...s })),
               buttonText: tpl?.buttonText || "Download full syllabus",
               buttonLink: tpl?.buttonLink || "",
               modules: Array.isArray(tpl?.modules) && tpl.modules.length > 0
                    ? tpl.modules.map((m) => ({
                         title: m.title || "",
                         subtitle: m.subtitle || "",
                         topicsText: Array.isArray(m.topics) ? m.topics.join("\n") : "",
                    }))
                    : DEFAULT_CURRICULUM_MODULES.map((m) => ({ ...m })),
          });
     };

     const saveCurriculumTemplate = async () => {
          if (loadingAction) return;
          if (!curriculumForm.templateName.trim()) {
               showToast("Template name is required.", "error");
               return;
          }
          setLoadingAction("curriculum");
          try {
               const payload = {
                    templateName: curriculumForm.templateName.trim(),
                    heading: curriculumForm.heading.trim(),
                    description: curriculumForm.description.trim(),
                    stats: curriculumForm.stats,
                    buttonText: curriculumForm.buttonText.trim() || "Download full syllabus",
                    buttonLink: curriculumForm.buttonLink.trim(),
                    modules: curriculumForm.modules.map((m) => ({
                         title: m.title.trim(),
                         subtitle: m.subtitle.trim(),
                         topics: m.topicsText
                              .split(/\r?\n/)
                              .map((t) => t.trim())
                              .filter(Boolean),
                    })),
               };
               const formData = new FormData();
               formData.append("data", JSON.stringify(payload));
               if (curriculumPdfFile) {
                    formData.append("syllabusPdf", curriculumPdfFile);
               }

               const existingId = curriculumModal?.tpl?._id;
               const url = existingId
                    ? `${API}/location-curriculum/${existingId}`
                    : `${API}/location-curriculum`;
               const res = await fetch(url, {
                    method: existingId ? "PUT" : "POST",
                    headers: {
                         "Authorization": `Bearer ${getAdminToken()}`,
                    },
                    body: formData,
               });
               if (!res.ok) {
                    showToast(await getErrorMessage(res, "Curriculum template save failed."), "error");
                    return;
               }
               setCurriculumModal(null);
               await fetchCurriculumTemplates();
               showToast("Curriculum template saved!", "success");
          } catch {
               showToast("Error saving curriculum template", "error");
          } finally {
               setLoadingAction(null);
          }
     };

     const deleteCurriculumTemplate = async (templateId) => {
          if (!window.confirm("Delete this Curriculum template? Any locations using it will unlink it.")) return;
          try {
               const res = await fetch(`${API}/location-curriculum/${templateId}`, {
                    method: "DELETE",
                    headers: { "Authorization": `Bearer ${getAdminToken()}` },
               });
               if (res.ok) {
                    await Promise.all([fetchCurriculumTemplates(), fetchLocations()]);
                    showToast("Curriculum template deleted!", "success");
               } else {
                    showToast(await getErrorMessage(res, "Failed to delete curriculum template"), "error");
               }
          } catch {
               showToast("Error deleting curriculum template", "error");
          }
     };

     const openEditorialModal = (tpl = null) => {
          setEditorialModal({ tpl });
          setWrittenByAvatarFile(null);
          setReviewedByAvatarFile(null);
          setEditorialForm({
               templateName: tpl?.templateName || "",
               writtenBy: {
                    avatar: tpl?.writtenBy?.avatar || "",
                    name: tpl?.writtenBy?.name || "",
                    designation: tpl?.writtenBy?.designation || "",
                    linkedinUrl: tpl?.writtenBy?.linkedinUrl || "",
                    bio: tpl?.writtenBy?.bio || "",
               },
               reviewedBy: {
                    avatar: tpl?.reviewedBy?.avatar || "",
                    name: tpl?.reviewedBy?.name || "",
                    designation: tpl?.reviewedBy?.designation || "",
                    linkedinUrl: tpl?.reviewedBy?.linkedinUrl || "",
                    bio: tpl?.reviewedBy?.bio || "",
               },
          });
     };

     const saveEditorialTemplate = async () => {
          if (loadingAction) return;
          if (!editorialForm.templateName.trim()) {
               showToast("Template name is required.", "error");
               return;
          }
          setLoadingAction("editorial");
          try {
               const payload = {
                    templateName: editorialForm.templateName.trim(),
                    writtenBy: {
                         avatar: editorialForm.writtenBy.avatar || "",
                         name: editorialForm.writtenBy.name.trim(),
                         designation: editorialForm.writtenBy.designation.trim(),
                         linkedinUrl: editorialForm.writtenBy.linkedinUrl.trim(),
                         bio: editorialForm.writtenBy.bio.trim(),
                    },
                    reviewedBy: {
                         avatar: editorialForm.reviewedBy.avatar || "",
                         name: editorialForm.reviewedBy.name.trim(),
                         designation: editorialForm.reviewedBy.designation.trim(),
                         linkedinUrl: editorialForm.reviewedBy.linkedinUrl.trim(),
                         bio: editorialForm.reviewedBy.bio.trim(),
                    },
               };

               const formData = new FormData();
               formData.append("data", JSON.stringify(payload));
               if (writtenByAvatarFile) {
                    formData.append("writtenByAvatar", writtenByAvatarFile);
               }
               if (reviewedByAvatarFile) {
                    formData.append("reviewedByAvatar", reviewedByAvatarFile);
               }

               const existingId = editorialModal?.tpl?._id;
               const url = existingId
                    ? `${API}/location-editorial/${existingId}`
                    : `${API}/location-editorial`;
               const res = await fetch(url, {
                    method: existingId ? "PUT" : "POST",
                    headers: {
                         "Authorization": `Bearer ${getAdminToken()}`,
                    },
                    body: formData,
               });
               if (!res.ok) {
                    showToast(await getErrorMessage(res, "Credits template save failed."), "error");
                    return;
               }
               setEditorialModal(null);
               await fetchEditorialTemplates();
               showToast("Credits template saved!", "success");
          } catch {
               showToast("Error saving credits template", "error");
          } finally {
               setLoadingAction(null);
          }
     };

     const deleteEditorialTemplate = async (templateId) => {
          if (!window.confirm("Delete this Credits template? Any locations using it will unlink it.")) return;
          try {
               const res = await fetch(`${API}/location-editorial/${templateId}`, {
                    method: "DELETE",
                    headers: { "Authorization": `Bearer ${getAdminToken()}` },
               });
               if (res.ok) {
                    await Promise.all([fetchEditorialTemplates(), fetchLocations()]);
                    showToast("Credits template deleted!", "success");
               } else {
                    showToast(await getErrorMessage(res, "Failed to delete credits template"), "error");
               }
          } catch {
               showToast("Error deleting credits template", "error");
          }
     };

     return (
          <div className="space-y-8 bg-slate-50 min-h-screen text-slate-800 poppins-regular">
               <Breadcrumb />
               <div className="px-10 pb-10">
                    <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                         <div>
                              <h1 className="text-3xl font-extrabold text-slate-900 tracking-tight">Location Manager</h1>
                              <p className="text-slate-500 mt-2">Manage location groups and their individual page configurations.</p>
                         </div>

                         <div className="flex flex-wrap items-center gap-2.5 shrink-0">
                              <button
                                   onClick={() => setTemplateManagerModal("trainer")}
                                   className="px-4 py-2 bg-slate-900 text-white text-xs font-semibold rounded-lg shadow-sm hover:bg-slate-800 transition-all cursor-pointer whitespace-nowrap"
                              >
                                   Trainer ({trainerTemplates.length})
                              </button>
                              <button
                                   onClick={() => setTemplateManagerModal("curriculum")}
                                   className="px-4 py-2 bg-emerald-600 text-white text-xs font-semibold rounded-lg shadow-sm hover:bg-emerald-700 transition-all cursor-pointer whitespace-nowrap"
                              >
                                   Curriculum ({curriculumTemplates.length})
                              </button>
                              <button
                                   onClick={() => setTemplateManagerModal("keyDetails")}
                                   className="px-4 py-2 bg-indigo-600 text-white text-xs font-semibold rounded-lg shadow-sm hover:bg-indigo-700 transition-all cursor-pointer whitespace-nowrap"
                              >
                                   Key Details ({keyDetailsTemplates.length})
                              </button>
                              <button
                                   onClick={() => setTemplateManagerModal("editorial")}
                                   className="px-4 py-2 bg-amber-600 text-white text-xs font-semibold rounded-lg shadow-sm hover:bg-amber-700 transition-all cursor-pointer whitespace-nowrap"
                              >
                                   Credits ({editorialTemplates.length})
                              </button>
                              <button
                                   onClick={() => openLocationModal()}
                                   className="px-4 py-2 bg-orange-500 text-white text-xs font-semibold rounded-lg shadow-sm hover:bg-orange-600 transition-all cursor-pointer whitespace-nowrap"
                              >
                                   + Group
                              </button>
                         </div>
                    </div>

                    <div className="space-y-6 mt-6">
                         {locations.map((location) => (
                              <div key={location._id} className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100">
                                   <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-4 mb-5 pb-4 border-b border-slate-100">
                                        <div>
                                             <h2 className="text-2xl font-bold text-slate-900">{location.title || "Untitled Group"}</h2>
                                             <p className="text-xs text-slate-400 mt-1">ID: {location._id}</p>
                                        </div>

                                        <div className="flex flex-wrap gap-2">
                                             <button onClick={() => openItemModal(location)} className="px-4 py-2 bg-emerald-50 text-emerald-700 border border-emerald-200 rounded-lg text-sm font-bold hover:bg-emerald-100 cursor-pointer">
                                                  + Add Location Page
                                             </button>
                                             <button onClick={() => openLocationModal(location)} className="px-4 py-2 bg-blue-600 text-white rounded-lg text-sm font-semibold hover:bg-blue-700 cursor-pointer">
                                                  Edit Group Title
                                             </button>
                                             <button onClick={() => deleteLocation(location._id)} className="px-4 py-2 bg-red-50 text-red-600 border border-red-200 rounded-lg text-sm font-semibold hover:bg-red-100 cursor-pointer">
                                                  Delete Group
                                             </button>
                                        </div>
                                   </div>

                                   <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
                                        {(location.items || []).map((item) => (
                                             <div key={item._id} className="border border-slate-200 rounded-xl p-4 bg-slate-50 hover:shadow-md transition-all">
                                                  <div className="flex items-start justify-between gap-3">
                                                       <div>
                                                            <h3 className="font-bold text-slate-800">{item.hero?.[0]?.title || item.title || "Untitled Item"}</h3>
                                                            <p className="text-xs text-slate-500 mt-1 font-mono">
                                                                 Slug: {item.hero?.[0]?.slug || "No Slug"}
                                                            </p>
                                                            {item.trainerTemplateId === EXPLICIT_NONE_TEMPLATE ? (
                                                                 <span className="inline-block mt-1.5 mr-1.5 px-2 py-0.5 rounded-full bg-slate-100 border border-slate-200 text-[11px] font-medium text-slate-500">
                                                                      Trainer: Hidden
                                                                 </span>
                                                            ) : item.trainerTemplateId && (() => {
                                                                 const assigned = trainerTemplates.find((t) => t._id === item.trainerTemplateId);
                                                                 return assigned ? (
                                                                      <span className="inline-block mt-1.5 mr-1.5 px-2 py-0.5 rounded-full bg-amber-50 border border-amber-200 text-[11px] font-semibold text-amber-800">
                                                                           Trainer: {assigned.name}
                                                                      </span>
                                                                 ) : null;
                                                            })()}
                                                            {item.keyDetailsTemplateId === EXPLICIT_NONE_TEMPLATE ? (
                                                                 <span className="inline-block mt-1.5 mr-1.5 px-2 py-0.5 rounded-full bg-slate-100 border border-slate-200 text-[11px] font-medium text-slate-500">
                                                                      Key Details: Hidden
                                                                 </span>
                                                            ) : item.keyDetailsTemplateId && (() => {
                                                                 const assignedKd = keyDetailsTemplates.find((k) => k._id === item.keyDetailsTemplateId);
                                                                 return assignedKd ? (
                                                                      <span className="inline-block mt-1.5 mr-1.5 px-2 py-0.5 rounded-full bg-indigo-50 border border-indigo-200 text-[11px] font-semibold text-indigo-800">
                                                                           Key Details: {assignedKd.templateName}
                                                                      </span>
                                                                 ) : null;
                                                            })()}
                                                            {item.curriculumTemplateId === EXPLICIT_NONE_TEMPLATE ? (
                                                                 <span className="inline-block mt-1.5 mr-1.5 px-2 py-0.5 rounded-full bg-slate-100 border border-slate-200 text-[11px] font-medium text-slate-500">
                                                                      Curriculum: Hidden
                                                                 </span>
                                                            ) : item.curriculumTemplateId && (() => {
                                                                 const assignedCur = curriculumTemplates.find((c) => c._id === item.curriculumTemplateId);
                                                                 return assignedCur ? (
                                                                      <span className="inline-block mt-1.5 mr-1.5 px-2 py-0.5 rounded-full bg-emerald-50 border border-emerald-200 text-[11px] font-semibold text-emerald-800">
                                                                           Curriculum: {assignedCur.templateName}
                                                                      </span>
                                                                 ) : null;
                                                            })()}
                                                            {item.editorialTemplateId === EXPLICIT_NONE_TEMPLATE ? (
                                                                 <span className="inline-block mt-1.5 px-2 py-0.5 rounded-full bg-slate-100 border border-slate-200 text-[11px] font-medium text-slate-500">
                                                                      Credits: Hidden
                                                                 </span>
                                                            ) : item.editorialTemplateId && (() => {
                                                                 const assignedEd = editorialTemplates.find((ed) => ed._id === item.editorialTemplateId);
                                                                 return assignedEd ? (
                                                                      <span className="inline-block mt-1.5 px-2 py-0.5 rounded-full bg-slate-100 border border-slate-300 text-[11px] font-semibold text-slate-800">
                                                                           Credits: {assignedEd.templateName}
                                                                      </span>
                                                                 ) : null;
                                                            })()}
                                                            {item.image?.imageurl && (
                                                                 <img src={item.image.imageurl} alt={item.image.alt || ""} className="h-20 w-full object-cover rounded-lg mt-2" />
                                                            )}
                                                       </div>
                                                  </div>

                                                  <div className="flex flex-wrap gap-2 mt-4 pt-3 border-t border-slate-200">
                                                       <button onClick={() => openItemModal(location, item)} className="px-3 py-1.5 bg-blue-600 text-white rounded-lg text-xs font-semibold hover:bg-blue-700 cursor-pointer">
                                                            Edit Page Config
                                                       </button>
                                                       {(item.hero?.[0]?.slug || item.slug) && (
                                                            <a
                                                                 href={`http://localhost:3000/location/${item.hero?.[0]?.slug || item.slug}`}
                                                                 target="_blank"
                                                                 rel="noopener noreferrer"
                                                                 className="px-3 py-1.5 bg-slate-100 text-slate-700 border border-slate-200 rounded-lg text-xs font-semibold hover:bg-slate-200 transition-colors inline-flex items-center gap-1 no-underline"
                                                            >
                                                                 View Live ↗
                                                            </a>
                                                       )}
                                                       <button onClick={() => deleteItem(location._id, item._id)} className="px-3 py-1.5 bg-red-50 text-red-600 border border-red-200 rounded-lg text-xs font-semibold hover:bg-red-100 cursor-pointer">
                                                            Delete
                                                       </button>
                                                  </div>
                                             </div>
                                        ))}

                                        {(!location.items || location.items.length === 0) && (
                                             <div className="border border-dashed border-slate-300 rounded-xl p-6 text-center text-slate-400 bg-slate-50 col-span-full">
                                                  No pages added to this group yet.
                                             </div>
                                        )}
                                   </div>
                              </div>
                         ))}
                    </div>

                    {locationModal && (
                         <Modal title={locationModal.location ? "Edit Location Group" : "Add Location Group"} onClose={() => setLocationModal(null)}>
                              <input value={locationForm.title} onChange={(e) => setLocationForm({ ...locationForm, title: e.target.value })} placeholder="Location Group Title (e.g. Delhi NCR)" className={inputClass} />
                              <ModalActions onCancel={() => setLocationModal(null)} onSave={saveLocation} loading={loadingAction === "location"} />
                         </Modal>
                    )}

                    {itemModal && (
                         <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm flex justify-center items-start z-50 p-4 overflow-y-auto">
                              <div className="bg-white rounded-2xl w-full max-w-4xl shadow-2xl my-6">
                                   <div className="sticky top-0 z-10 bg-white border-b border-slate-200 rounded-t-2xl px-6 py-4 flex justify-between items-center">
                                        <div>
                                             <h3 className="text-xl font-bold text-slate-800">
                                                  {itemModal.item ? "Edit Location Page" : "Add Location Page"}
                                             </h3>
                                             <p className="text-xs text-slate-400 mt-0.5">Group: {itemModal.location.title}</p>
                                        </div>
                                        <div className="flex gap-3">
                                             <button onClick={() => setItemModal(null)} className="px-5 py-2.5 text-slate-600 bg-slate-100 font-semibold rounded-lg hover:bg-slate-200 cursor-pointer">Cancel</button>
                                             <button disabled={loadingAction === "item"} onClick={saveItem} className="px-5 py-2.5 bg-blue-600 text-white font-semibold rounded-lg hover:bg-blue-700 cursor-pointer disabled:opacity-70 disabled:cursor-not-allowed inline-flex items-center gap-2">
                                                  {loadingAction === "item" && <Spinner />}
                                                  {loadingAction === "item" ? "Saving..." : "Save Page"}
                                             </button>
                                        </div>
                                   </div>

                                   {/* Tabs headers */}
                                   <div className="flex flex-wrap border-b border-slate-200 px-6 bg-slate-50">
                                        {[
                                             { id: "hero", label: "Hero Section & SEO" },
                                             { id: "highlights", label: `Hero Info Strip (${itemHighlights.length})` },
                                             { id: "trainer", label: "Trainer Card" },
                                             { id: "curriculum", label: "Curriculum" },
                                             { id: "keyDetails", label: "Key Details Card" },
                                             { id: "editorial", label: "Written / Reviewed" },
                                             { id: "content", label: "Page Content" },
                                             { id: "image", label: "Body Featured Image" },
                                             { id: "blogs", label: "Related Blogs" },
                                             { id: "faq", label: "FAQ" },
                                             { id: "schemas", label: "Schemas" }
                                        ].map(tab => (
                                             <button
                                                  key={tab.id}
                                                  onClick={() => setActiveTab(tab.id)}
                                                  className={`px-4 py-3 text-sm font-semibold border-b-2 transition-all cursor-pointer ${
                                                       activeTab === tab.id
                                                            ? "border-blue-600 text-blue-600"
                                                            : "border-transparent text-slate-500 hover:text-slate-800"
                                                  }`}
                                             >
                                                  {tab.label}
                                             </button>
                                        ))}
                                   </div>

                                   {/* Tab Body */}
                                   <div className="p-6 md:p-8 space-y-6 max-h-[60vh] overflow-y-auto">
                                        {activeTab === "hero" && (
                                             <div className="space-y-6">
                                                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                                                       <div>
                                                            <label className="text-xs font-bold text-slate-500 uppercase tracking-wider block mb-1">Group Parent</label>
                                                            <select value={selectedLocation} onChange={(e) => setSelectedLocation(e.target.value)} className={`${inputClass} cursor-pointer`}>
                                                                 {locations.map(loc => <option className="cursor-pointer" key={loc._id} value={loc._id}>{loc.title}</option>)}
                                                            </select>
                                                       </div>
                                                       <div>
                                                            <label className="text-xs font-bold text-slate-500 uppercase tracking-wider block mb-1">Page / Location Title</label>
                                                            <input value={itemTitle} onChange={(e) => setItemTitle(e.target.value)} placeholder="e.g. UI UX Design Course in Delhi" className={inputClass} />
                                                       </div>
                                                       <div>
                                                            <label className="text-xs font-bold text-slate-500 uppercase tracking-wider block mb-1">Dynamic URL path (Slug)</label>
                                                            <input value={itemSlug} onChange={(e) => setItemSlug(e.target.value)} placeholder="e.g. ui-ux-design-course-in-delhi" className={inputClass} />
                                                       </div>
                                                  </div>

                                                  <div className="border-t border-slate-200 pt-4">
                                                       <h4 className="text-sm font-bold text-slate-700 uppercase tracking-wider mb-3">Hero Badge & Subheading</h4>
                                                       <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                                                            <div>
                                                                 <label className="text-xs font-bold text-slate-500 uppercase tracking-wider block mb-1">Circle Badge</label>
                                                                 <input value={itemBadge} onChange={(e) => setItemBadge(e.target.value)} placeholder="e.g. ✓ or AI" className={inputClass} />
                                                                 <span className="text-[10px] text-gray-400 mt-0.5 block">Icon or short letters inside yellow circle</span>
                                                            </div>
                                                            <div className="md:col-span-3">
                                                                 <label className="text-xs font-bold text-slate-500 uppercase tracking-wider block mb-1">Subheading / Category</label>
                                                                 <input value={itemSubheading} onChange={(e) => setItemSubheading(e.target.value)} placeholder="e.g. COURSE IN DELHI" className={inputClass} />
                                                                 <span className="text-[10px] text-gray-400 mt-0.5 block">Uppercase subtitle next to circle badge</span>
                                                            </div>
                                                       </div>
                                                  </div>

                                                  <div className="border-t border-slate-200 pt-4">
                                                       <h4 className="text-sm font-bold text-slate-700 uppercase tracking-wider mb-3">Hero Heading (Oswald 76px Bold)</h4>
                                                       <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                                            <div>
                                                                 <label className="text-xs font-bold text-slate-500 uppercase tracking-wider block mb-1">Start Heading (Line 1 - White)</label>
                                                                 <input value={itemStartHeading} onChange={(e) => setItemStartHeading(e.target.value)} placeholder="e.g. LEARN AI or UI UX DESIGN" className={inputClass} />
                                                            </div>
                                                            <div>
                                                                 <label className="text-xs font-bold text-slate-500 uppercase tracking-wider block mb-1">Highlighted Mid Heading (Line 2 - Yellow)</label>
                                                                 <input value={itemMidHeading} onChange={(e) => setItemMidHeading(e.target.value)} placeholder="e.g. COURSE IN DELHI or FROM BEGINNER TO ADVANCED" className={inputClass} />
                                                            </div>
                                                       </div>
                                                       <div className="mt-3">
                                                            <label className="text-xs font-bold text-slate-500 uppercase tracking-wider block mb-1">Fallback Full Heading</label>
                                                            <input value={itemHeading} onChange={(e) => setItemHeading(e.target.value)} placeholder="e.g. UI UX Design Course in Delhi" className={inputClass} />
                                                            <span className="text-[10px] text-gray-400 mt-0.5 block">Used automatically if Start/Mid headings are left empty</span>
                                                       </div>
                                                  </div>

                                                  <div className="border-t border-slate-200 pt-4">
                                                       <h4 className="text-sm font-bold text-slate-700 uppercase tracking-wider mb-3">Hero Overview / Description</h4>
                                                       <div>
                                                            <label className="text-xs font-bold text-slate-500 uppercase tracking-wider block mb-1">Paragraph Description (Barlow 20px Regular)</label>
                                                            <textarea value={itemSeoDescription} onChange={(e) => setItemSeoDescription(e.target.value)} placeholder="Go from zero to job-ready with live, mentor-led UI/UX training. Real projects, real tools, and 100% placement assistance." rows={3} className={textareaClass} />
                                                       </div>
                                                  </div>

                                                  <div className="border-t border-slate-200 pt-4">
                                                       <h4 className="text-sm font-bold text-slate-700 uppercase tracking-wider mb-3">CTA Button</h4>
                                                       <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                                            <div>
                                                                 <label className="text-xs font-bold text-slate-500 uppercase tracking-wider block mb-1">Hero Button Name</label>
                                                                 <input value={itemButtonName} onChange={(e) => setItemButtonName(e.target.value)} placeholder="e.g. EXPLORE PROGRAMS" className={inputClass} />
                                                            </div>
                                                            <div>
                                                                 <label className="text-xs font-bold text-slate-500 uppercase tracking-wider block mb-1">Hero Button Link (Optional)</label>
                                                                 <input value={itemHeroButtonLink} onChange={(e) => setItemHeroButtonLink(e.target.value)} placeholder="Leave empty to open Lead/Enroll Modal" className={inputClass} />
                                                            </div>
                                                       </div>
                                                  </div>

                                                  <div className="border-t border-slate-200 pt-4">
                                                       <div className="flex items-center justify-between mb-2">
                                                            <h4 className="text-sm font-bold text-slate-700 uppercase tracking-wider">Hero Right Graphic Illustration</h4>
                                                            <span className="text-[10px] font-bold text-orange-500 uppercase tracking-wider">Recommended: 700 x 500 px (Transparent PNG/WebP)</span>
                                                       </div>
                                                       <ImageUploader
                                                            initialImage={typeof itemHeroImage === "string" ? itemHeroImage : null}
                                                            setImage={(file) => {
                                                                 setItemHeroImageFile(file);
                                                                 if (!file) setItemHeroImage("");
                                                            }}
                                                       />
                                                       <p className="text-[11px] text-gray-400 mt-1">Right-side illustration containing cards, graphics, or device mockups (e.g. Beginner/Advanced roadmap or Figma canvas).</p>
                                                  </div>

                                                  <div className="border-t border-slate-200 pt-4">
                                                       <h4 className="text-sm font-bold text-slate-700 uppercase tracking-wider mb-3">SEO Meta Information</h4>
                                                       <div>
                                                            <label className="text-xs font-bold text-slate-500 uppercase tracking-wider block mb-1">SEO Title</label>
                                                            <input value={itemSeoTitle} onChange={(e) => setItemSeoTitle(e.target.value)} placeholder="SEO Meta Title" className={inputClass} />
                                                       </div>
                                                  </div>
                                             </div>
                                        )}

                                        {activeTab === "highlights" && (() => {
                                             const highlightTemplates = locations.flatMap((loc) =>
                                                  (Array.isArray(loc.items) ? loc.items : [])
                                                       .filter((it) => it._id !== itemModal?.item?._id && Array.isArray(it.highlights) && it.highlights.length > 0)
                                                       .map((it) => ({
                                                            id: it._id,
                                                            title: it.hero?.[0]?.title || it.title || it.slug || "Location",
                                                            groupTitle: loc.title,
                                                            highlights: it.highlights,
                                                       }))
                                             );

                                             return (
                                                  <div className="space-y-5">
                                                       {/* Copy from existing location dropdown + quick preset */}
                                                       <div className="bg-slate-50 border border-slate-200 rounded-xl p-4 space-y-3">
                                                            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                                                                 <div>
                                                                      <h4 className="text-sm font-bold text-slate-800">Three Info Cards Below Hero</h4>
                                                                      <p className="text-xs text-slate-500">Add React Icon name, Label, and Bold Value for the strip below the Hero.</p>
                                                                 </div>
                                                                 <button
                                                                      type="button"
                                                                      onClick={() => {
                                                                           setItemHighlights(DEFAULT_HIGHLIGHTS.map((d) => ({ ...d })));
                                                                           setSelectedHighlightSourceId("");
                                                                           showToast("Default 3 info cards loaded!", "success");
                                                                      }}
                                                                      className="px-3 py-1.5 rounded-lg bg-amber-50 hover:bg-amber-100 text-amber-800 border border-amber-200 text-xs font-semibold transition-colors cursor-pointer shrink-0"
                                                                 >
                                                                      Load Default 3 Cards
                                                                 </button>
                                                            </div>

                                                            {highlightTemplates.length > 0 && (
                                                                 <div className="pt-2 border-t border-slate-200/80">
                                                                      <label className="text-xs font-bold text-slate-500 uppercase tracking-wider block mb-1.5">
                                                                           Copy from Existing Location
                                                                      </label>
                                                                      <select
                                                                           value={selectedHighlightSourceId}
                                                                           onChange={(e) => {
                                                                                const sourceId = e.target.value;
                                                                                setSelectedHighlightSourceId(sourceId);
                                                                                if (!sourceId) return;
                                                                                const found = highlightTemplates.find((t) => t.id === sourceId);
                                                                                if (found) {
                                                                                     setItemHighlights(
                                                                                          found.highlights.map((h) => ({
                                                                                               icon: h.icon || "",
                                                                                               label: h.label || "",
                                                                                               value: h.value || "",
                                                                                          }))
                                                                                     );
                                                                                     showToast(`Copied info cards from "${found.title}"!`, "success");
                                                                                }
                                                                           }}
                                                                           className={`${inputClass} cursor-pointer bg-white`}
                                                                      >
                                                                           <option value="">-- Select a location to auto-fill --</option>
                                                                           {highlightTemplates.map((tpl) => (
                                                                                <option key={tpl.id} value={tpl.id}>
                                                                                     {tpl.title} ({tpl.highlights.length} cards)
                                                                                </option>
                                                                           ))}
                                                                      </select>
                                                                 </div>
                                                            )}
                                                       </div>

                                                       {/* Editable Highlight Cards */}
                                                       <div className="space-y-3">
                                                            {itemHighlights.length === 0 ? (
                                                                 <div className="border-2 border-dashed border-slate-200 rounded-xl p-6 text-center text-xs text-slate-400">
                                                                      No info cards configured yet. Use &ldquo;Load Default 3 Cards&rdquo;, copy from another location, or add cards below.
                                                                 </div>
                                                            ) : (
                                                                 itemHighlights.map((hl, index) => (
                                                                      <div key={index} className="p-4 bg-slate-50 rounded-xl border border-slate-200 relative space-y-3">
                                                                           <div className="flex items-center justify-between">
                                                                                <span className="text-xs font-bold text-slate-600 uppercase tracking-wider">Card {index + 1}</span>
                                                                                <button
                                                                                     type="button"
                                                                                     onClick={() => setItemHighlights((prev) => prev.filter((_, i) => i !== index))}
                                                                                     className="w-7 h-7 flex items-center justify-center rounded-full bg-red-50 hover:bg-red-100 text-red-500 transition-colors border border-red-100 cursor-pointer"
                                                                                     aria-label={`Remove card ${index + 1}`}
                                                                                >
                                                                                     <HiOutlineTrash className="text-sm" />
                                                                                </button>
                                                                           </div>

                                                                           <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                                                                                <div>
                                                                                     <label className="text-xs font-bold text-slate-500 uppercase tracking-wider block mb-1">React Icon</label>
                                                                                     <div className="flex items-center gap-2">
                                                                                          <input
                                                                                               value={hl.icon}
                                                                                               onChange={(e) => {
                                                                                                    const val = e.target.value;
                                                                                                    setItemHighlights((prev) => prev.map((c, i) => (i === index ? { ...c, icon: val } : c)));
                                                                                               }}
                                                                                               placeholder="e.g. FaWandMagicSparkles"
                                                                                               className={inputClass}
                                                                                          />
                                                                                          {renderHighlightPreviewIcon(hl.icon)}
                                                                                     </div>
                                                                                </div>
                                                                                <div>
                                                                                     <label className="text-xs font-bold text-slate-500 uppercase tracking-wider block mb-1">Label</label>
                                                                                     <input
                                                                                          value={hl.label}
                                                                                          onChange={(e) => {
                                                                                               const val = e.target.value;
                                                                                               setItemHighlights((prev) => prev.map((c, i) => (i === index ? { ...c, label: val } : c)));
                                                                                          }}
                                                                                          placeholder="e.g. Future-Ready Skills"
                                                                                          className={inputClass}
                                                                                     />
                                                                                </div>
                                                                                <div>
                                                                                     <label className="text-xs font-bold text-slate-500 uppercase tracking-wider block mb-1">Bold Value</label>
                                                                                     <input
                                                                                          value={hl.value}
                                                                                          onChange={(e) => {
                                                                                               const val = e.target.value;
                                                                                               setItemHighlights((prev) => prev.map((c, i) => (i === index ? { ...c, value: val } : c)));
                                                                                          }}
                                                                                          placeholder="e.g. Gen AI & Agentic AI"
                                                                                          className={inputClass}
                                                                                     />
                                                                                </div>
                                                                           </div>
                                                                      </div>
                                                                 ))
                                                            )}

                                                            <button
                                                                 type="button"
                                                                 onClick={() => setItemHighlights((prev) => [...prev, { icon: "", label: "", value: "" }])}
                                                                 className="w-full py-3 border-2 border-dashed border-slate-300 rounded-xl text-slate-500 hover:text-blue-600 hover:border-blue-500 transition-all font-semibold text-xs flex items-center justify-center gap-1.5 cursor-pointer bg-white"
                                                            >
                                                                 <HiOutlinePlus className="text-sm" />
                                                                 Add Info Card
                                                            </button>
                                                       </div>
                                                  </div>
                                             );
                                        })()}

                                        {activeTab === "trainer" && (() => {
                                             const selectedTpl = trainerTemplates.find((t) => t._id === itemTrainerTemplateId);
                                             return (
                                                  <div className="space-y-5">
                                                       <div className="bg-slate-50 border border-slate-200 rounded-xl p-4 space-y-3">
                                                            <div>
                                                                 <h4 className="text-sm font-bold text-slate-800">Assign Trainer Template</h4>
                                                                 <p className="text-xs text-slate-500 mt-0.5">
                                                                      Select a trainer template created on the Location Manager page. Saving it here will also auto-select it for all empty location pages.
                                                                 </p>
                                                            </div>
                                                            <select
                                                                 value={itemTrainerTemplateId}
                                                                 onChange={(e) => setItemTrainerTemplateId(e.target.value)}
                                                                 className={`${inputClass} cursor-pointer bg-white`}
                                                            >
                                                                 <option value="">-- Empty (Auto-select from other pages if set) --</option>
                                                                 <option value={EXPLICIT_NONE_TEMPLATE}>-- None (Hide trainer section on this page) --</option>
                                                                 {trainerTemplates.map((tpl) => (
                                                                      <option key={tpl._id} value={tpl._id}>
                                                                           {tpl.name}{tpl.role ? ` — ${tpl.role}` : ""}
                                                                      </option>
                                                                 ))}
                                                            </select>
                                                       </div>

                                                       {selectedTpl ? (
                                                            <div className="border border-slate-200 rounded-xl p-4 bg-white flex flex-col sm:flex-row gap-4 items-start">
                                                                 {selectedTpl.image && (
                                                                      <img src={selectedTpl.image} alt={selectedTpl.name} className="w-24 h-28 rounded-lg object-cover object-top shrink-0 bg-slate-100" />
                                                                 )}
                                                                 <div className="space-y-1.5 min-w-0">
                                                                      <h5 className="font-bold text-slate-900 text-base">{selectedTpl.name}</h5>
                                                                      {selectedTpl.role && <p className="text-xs font-medium text-slate-500">{selectedTpl.role}</p>}
                                                                      <div className="flex flex-wrap gap-3 text-xs text-slate-600">
                                                                           {selectedTpl.experience && <span>{selectedTpl.experience}</span>}
                                                                           {selectedTpl.studentsTrained && <span>{selectedTpl.studentsTrained}</span>}
                                                                      </div>
                                                                      {selectedTpl.bio && <p className="text-xs text-slate-500 line-clamp-2">{selectedTpl.bio}</p>}
                                                                      {Array.isArray(selectedTpl.expertise) && selectedTpl.expertise.length > 0 && (
                                                                           <div className="flex flex-wrap gap-1.5 pt-1">
                                                                                {selectedTpl.expertise.map((skill, idx) => (
                                                                                     <span key={idx} className="px-2 py-0.5 rounded-full bg-slate-100 text-[11px] font-medium text-slate-700">
                                                                                          {skill}
                                                                                     </span>
                                                                                ))}
                                                                           </div>
                                                                      )}
                                                                 </div>
                                                            </div>
                                                       ) : itemTrainerTemplateId === EXPLICIT_NONE_TEMPLATE ? (
                                                            <p className="text-xs text-slate-500 italic">
                                                                 Trainer section is explicitly hidden on this location page (auto-fill will skip this page).
                                                            </p>
                                                       ) : (
                                                            <p className="text-xs text-slate-400 italic">
                                                                 No trainer template selected for this location page yet.
                                                            </p>
                                                       )}
                                                  </div>
                                             );
                                        })()}

                                        {activeTab === "curriculum" && (() => {
                                             const selectedCur = curriculumTemplates.find((t) => t._id === itemCurriculumTemplateId);
                                             return (
                                                  <div className="space-y-5">
                                                       <div className="bg-slate-50 border border-slate-200 rounded-xl p-4 space-y-3">
                                                            <div>
                                                                 <h4 className="text-sm font-bold text-slate-800">Assign Curriculum Template</h4>
                                                                 <p className="text-xs text-slate-500 mt-0.5">
                                                                      Select a Curriculum template created on the Location Manager page. Saving it here will also auto-select it for all empty location pages.
                                                                 </p>
                                                            </div>
                                                            <select
                                                                 value={itemCurriculumTemplateId}
                                                                 onChange={(e) => setItemCurriculumTemplateId(e.target.value)}
                                                                 className={`${inputClass} cursor-pointer bg-white`}
                                                            >
                                                                 <option value="">-- Empty (Auto-select from other pages if set) --</option>
                                                                 <option value={EXPLICIT_NONE_TEMPLATE}>-- None (Hide Curriculum section on this page) --</option>
                                                                 {curriculumTemplates.map((tpl) => (
                                                                      <option key={tpl._id} value={tpl._id}>
                                                                           {tpl.templateName}{tpl.heading ? ` — ${tpl.heading}` : ""}
                                                                      </option>
                                                                 ))}
                                                            </select>
                                                       </div>

                                                       {selectedCur ? (
                                                            <div className="border border-slate-200 rounded-xl p-4 bg-white space-y-3">
                                                                 <div>
                                                                      <h5 className="font-bold text-slate-900 text-base">{selectedCur.heading || selectedCur.templateName}</h5>
                                                                      {selectedCur.description && <p className="text-xs text-slate-500 mt-0.5">{selectedCur.description}</p>}
                                                                 </div>
                                                                 {Array.isArray(selectedCur.modules) && selectedCur.modules.length > 0 && (
                                                                      <div className="space-y-1.5">
                                                                           {selectedCur.modules.map((m, idx) => (
                                                                                <div key={idx} className="px-3 py-2 rounded-lg bg-slate-50 border border-slate-200 flex items-center justify-between text-xs">
                                                                                     <span className="font-semibold text-slate-800">{idx + 1}. {m.title}</span>
                                                                                     <span className="text-slate-500">{Array.isArray(m.topics) ? m.topics.length : 0} topics</span>
                                                                                </div>
                                                                           ))}
                                                                      </div>
                                                                 )}
                                                            </div>
                                                       ) : itemCurriculumTemplateId === EXPLICIT_NONE_TEMPLATE ? (
                                                            <p className="text-xs text-slate-500 italic">
                                                                 Curriculum section is explicitly hidden on this location page (auto-fill will skip this page).
                                                            </p>
                                                       ) : (
                                                            <p className="text-xs text-slate-400 italic">
                                                                 No Curriculum template selected for this location page yet.
                                                            </p>
                                                       )}
                                                  </div>
                                             );
                                        })()}

                                        {activeTab === "keyDetails" && (() => {
                                             const selectedKd = keyDetailsTemplates.find((t) => t._id === itemKeyDetailsTemplateId);
                                             return (
                                                  <div className="space-y-5">
                                                       <div className="bg-slate-50 border border-slate-200 rounded-xl p-4 space-y-3">
                                                            <div>
                                                                 <h4 className="text-sm font-bold text-slate-800">Assign Key Details Template</h4>
                                                                 <p className="text-xs text-slate-500 mt-0.5">
                                                                      Select a Key Details template created on the Location Manager page. Saving it here will also auto-select it for all empty location pages.
                                                                 </p>
                                                            </div>
                                                            <select
                                                                 value={itemKeyDetailsTemplateId}
                                                                 onChange={(e) => setItemKeyDetailsTemplateId(e.target.value)}
                                                                 className={`${inputClass} cursor-pointer bg-white`}
                                                            >
                                                                 <option value="">-- Empty (Auto-select from other pages if set) --</option>
                                                                 <option value={EXPLICIT_NONE_TEMPLATE}>-- None (Hide Key Details section on this page) --</option>
                                                                 {keyDetailsTemplates.map((tpl) => (
                                                                      <option key={tpl._id} value={tpl._id}>
                                                                           {tpl.templateName}{tpl.heading ? ` — ${tpl.heading}` : ""}
                                                                      </option>
                                                                 ))}
                                                            </select>
                                                       </div>

                                                       {selectedKd ? (
                                                            <div className="border border-slate-200 rounded-xl p-4 bg-white space-y-3">
                                                                 <div>
                                                                      <h5 className="font-bold text-slate-900 text-base">{selectedKd.heading || selectedKd.templateName}</h5>
                                                                      {selectedKd.description && <p className="text-xs text-slate-500 mt-0.5">{selectedKd.description}</p>}
                                                                 </div>
                                                                 {Array.isArray(selectedKd.topItems) && selectedKd.topItems.length > 0 && (
                                                                      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                                                                           {selectedKd.topItems.map((it, idx) => (
                                                                                <div key={idx} className="p-2.5 rounded-lg bg-slate-50 border border-slate-200">
                                                                                     <span className="text-[10px] font-bold uppercase text-slate-400 block">{it.label}</span>
                                                                                     <span className="text-xs font-bold text-slate-900 block mt-0.5">{it.value}</span>
                                                                                     {it.subtext && <span className="text-[11px] text-slate-500 block">{it.subtext}</span>}
                                                                                </div>
                                                                           ))}
                                                                      </div>
                                                                 )}
                                                                 {Array.isArray(selectedKd.metaItems) && selectedKd.metaItems.length > 0 && (
                                                                      <div className="flex flex-wrap gap-3 text-xs text-slate-600 pt-1">
                                                                           {selectedKd.metaItems.map((m, idx) => (
                                                                                <span key={idx}>{m.label}: <strong className="text-slate-900">{m.value}</strong></span>
                                                                           ))}
                                                                      </div>
                                                                 )}
                                                            </div>
                                                       ) : itemKeyDetailsTemplateId === EXPLICIT_NONE_TEMPLATE ? (
                                                            <p className="text-xs text-slate-500 italic">
                                                                 Key Details section is explicitly hidden on this location page (auto-fill will skip this page).
                                                            </p>
                                                       ) : (
                                                            <p className="text-xs text-slate-400 italic">
                                                                 No Key Details template selected for this location page yet.
                                                            </p>
                                                       )}
                                                  </div>
                                             );
                                        })()}

                                        {activeTab === "editorial" && (() => {
                                             const selectedEd = editorialTemplates.find((t) => t._id === itemEditorialTemplateId);
                                             return (
                                                  <div className="space-y-5">
                                                       <div className="bg-slate-50 border border-slate-200 rounded-xl p-4 space-y-3">
                                                            <div>
                                                                 <h4 className="text-sm font-bold text-slate-800">Assign Written by &amp; Reviewed by Template</h4>
                                                                 <p className="text-xs text-slate-500 mt-0.5">
                                                                      Select a Credits template created on the Location Manager page. Saving it here will also auto-select it for all empty location pages.
                                                                 </p>
                                                            </div>
                                                            <select
                                                                 value={itemEditorialTemplateId}
                                                                 onChange={(e) => setItemEditorialTemplateId(e.target.value)}
                                                                 className={`${inputClass} cursor-pointer bg-white`}
                                                            >
                                                                 <option value="">-- Empty (Auto-select from other pages if set) --</option>
                                                                 <option value={EXPLICIT_NONE_TEMPLATE}>-- None (Hide Written/Reviewed section on this page) --</option>
                                                                 {editorialTemplates.map((tpl) => (
                                                                      <option key={tpl._id} value={tpl._id}>
                                                                           {tpl.templateName}
                                                                           {tpl.writtenBy?.name ? ` — ${tpl.writtenBy.name}` : ""}
                                                                           {tpl.reviewedBy?.name ? ` & ${tpl.reviewedBy.name}` : ""}
                                                                      </option>
                                                                 ))}
                                                            </select>
                                                       </div>

                                                       {selectedEd ? (
                                                            <div className="border border-slate-200 rounded-xl p-4 bg-white grid grid-cols-1 sm:grid-cols-2 gap-4">
                                                                 {[
                                                                      { label: "Written by", person: selectedEd.writtenBy },
                                                                      { label: "Reviewed by", person: selectedEd.reviewedBy },
                                                                 ].map(({ label, person }, idx) => (
                                                                      <div key={idx} className="flex items-start gap-3 p-3 rounded-lg bg-slate-50 border border-slate-200">
                                                                           {person?.avatar ? (
                                                                                <img src={person.avatar} alt={person.name} className="w-11 h-11 rounded-full object-cover shrink-0 bg-slate-200" />
                                                                           ) : (
                                                                                <div className="w-11 h-11 rounded-full bg-slate-200 text-slate-600 flex items-center justify-center font-bold text-sm shrink-0">
                                                                                     {(person?.name || label.charAt(0)).charAt(0).toUpperCase()}
                                                                                </div>
                                                                           )}
                                                                           <div className="min-w-0">
                                                                                <span className="text-[11px] text-slate-500 block">{label}</span>
                                                                                <p className="text-sm font-bold text-slate-900 truncate">{person?.name || "—"}</p>
                                                                                {person?.designation && <p className="text-xs text-slate-600 truncate">{person.designation}</p>}
                                                                                {person?.bio && <p className="text-xs text-slate-500 mt-1 line-clamp-2">{person.bio}</p>}
                                                                           </div>
                                                                      </div>
                                                                 ))}
                                                            </div>
                                                       ) : itemEditorialTemplateId === EXPLICIT_NONE_TEMPLATE ? (
                                                            <p className="text-xs text-slate-500 italic">
                                                                 Written by / Reviewed by section is explicitly hidden on this location page (auto-fill will skip this page).
                                                            </p>
                                                       ) : (
                                                            <p className="text-xs text-slate-400 italic">
                                                                 No Written by / Reviewed by template selected for this location page yet.
                                                            </p>
                                                       )}
                                                  </div>
                                             );
                                        })()}

                                        {activeTab === "content" && (
                                             <div className="space-y-4 text-black">
                                                  <label className="text-xs font-bold text-slate-500 uppercase tracking-wider block mb-1">Page Rich HTML Content</label>
                                                  <Editor value={itemContent} onChange={(val) => setItemContent(val)} />
                                             </div>
                                        )}

                                        {activeTab === "image" && (
                                             <div className="space-y-4">
                                                   <div>
                                                        <div className="flex items-center justify-between mb-2">
                                                             <label className="text-xs font-bold text-slate-500 uppercase tracking-wider block">Featured Image</label>
                                                             <span className="text-[10px] font-bold text-orange-500 uppercase tracking-wider">Recommended: 900 x 600 px (3:2)</span>
                                                        </div>
                                                        <ImageUploader initialImage={itemImageurl} setImage={(file) => setItemImageFile(file)} />
                                                        <p className="text-[11px] text-gray-400 mt-1">Suggested size: 900 x 600 px or 800 x 600 px (looks best on both mobile and PC layouts).</p>
                                                   </div>
                                                  <div>
                                                       <label className="text-xs font-bold text-slate-500 uppercase tracking-wider block mb-1">Image Alt Text</label>
                                                       <input value={itemImageAlt} onChange={(e) => setItemImageAlt(e.target.value)} placeholder="Alt text for accessibility" className={inputClass} />
                                                  </div>
                                             </div>
                                        )}

                                        {activeTab === "blogs" && (
                                             <div className="space-y-4">
                                                  <div>
                                                       <label className="text-xs font-bold text-slate-500 uppercase tracking-wider block mb-1">Blogs Section Title</label>
                                                       <input value={itemRelatedTitle} onChange={(e) => setItemRelatedTitle(e.target.value)} placeholder="e.g. Related Blogs" className={inputClass} />
                                                  </div>
                                                  <div className="grid grid-cols-3 gap-4">
                                                       <div>
                                                            <label className="text-xs font-bold text-slate-500 uppercase tracking-wider block mb-1">Start Heading Word</label>
                                                            <input value={itemRelatedStart} onChange={(e) => setItemRelatedStart(e.target.value)} placeholder="e.g. Our" className={inputClass} />
                                                       </div>
                                                       <div>
                                                            <label className="text-xs font-bold text-slate-500 uppercase tracking-wider block mb-1">Mid Heading Word</label>
                                                            <input value={itemRelatedMid} onChange={(e) => setItemRelatedMid(e.target.value)} placeholder="e.g. Latest" className={inputClass} />
                                                       </div>
                                                       <div>
                                                            <label className="text-xs font-bold text-slate-500 uppercase tracking-wider block mb-1">End Heading Word</label>
                                                            <input value={itemRelatedEnd} onChange={(e) => setItemRelatedEnd(e.target.value)} placeholder="e.g. Stories" className={inputClass} />
                                                       </div>
                                                  </div>
                                                  <div>
                                                       <label className="text-xs font-bold text-slate-500 uppercase tracking-wider block mb-1">Blogs Description</label>
                                                       <textarea value={itemRelatedDesc} onChange={(e) => setItemRelatedDesc(e.target.value)} placeholder="Section introduction..." rows={3} className={textareaClass} />
                                                  </div>
                                             </div>
                                        )}

                                         {activeTab === "faq" && (
                                              <div className="space-y-6">
                                                   <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                                        <div>
                                                             <label className="text-xs font-bold text-slate-500 uppercase tracking-wider block mb-1">FAQ Section Title</label>
                                                             <input
                                                                  value={faqTitle}
                                                                  onChange={(e) => setFaqTitle(e.target.value)}
                                                                  placeholder="e.g. FAQ"
                                                                  className={inputClass}
                                                             />
                                                        </div>
                                                        <div>
                                                             <label className="text-xs font-bold text-slate-500 uppercase tracking-wider block mb-1">FAQ Start Heading</label>
                                                             <input
                                                                  value={faqStartheading}
                                                                  onChange={(e) => setFaqStartheading(e.target.value)}
                                                                  placeholder="e.g. All You"
                                                                  className={inputClass}
                                                             />
                                                        </div>
                                                        <div>
                                                             <label className="text-xs font-bold text-slate-500 uppercase tracking-wider block mb-1">FAQ Mid Heading</label>
                                                             <input
                                                                  value={faqMidheading}
                                                                  onChange={(e) => setFaqMidheading(e.target.value)}
                                                                  placeholder="e.g. Need"
                                                                  className={inputClass}
                                                             />
                                                        </div>
                                                        <div>
                                                             <label className="text-xs font-bold text-slate-500 uppercase tracking-wider block mb-1">FAQ End Heading</label>
                                                             <input
                                                                  value={faqEndheading}
                                                                  onChange={(e) => setFaqEndheading(e.target.value)}
                                                                  placeholder="e.g. To Know"
                                                                  className={inputClass}
                                                             />
                                                        </div>
                                                        <div className="sm:col-span-2">
                                                             <label className="text-xs font-bold text-slate-500 uppercase tracking-wider block mb-1">FAQ Section Description</label>
                                                             <textarea
                                                                  value={faqDescription}
                                                                  onChange={(e) => setFaqDescription(e.target.value)}
                                                                  placeholder="FAQ section description..."
                                                                  rows={2}
                                                                  className={inputClass}
                                                             />
                                                        </div>
                                                   </div>

                                                   <p className="text-xs font-semibold text-slate-400 uppercase tracking-widest border-b border-slate-100 pb-1 mt-4">FAQ Q&A Items</p>
                                                   <div className="space-y-4">
                                                        {faqItems.map((item, index) => (
                                                             <div key={index} className="p-4 bg-slate-50 rounded-xl border border-slate-200 relative space-y-3">
                                                                  <button
                                                                       type="button"
                                                                       onClick={() => {
                                                                            setFaqItems(prev => prev.filter((_, i) => i !== index));
                                                                       }}
                                                                       className="absolute top-2 right-2 w-7 h-7 flex items-center justify-center rounded-full bg-red-50 hover:bg-red-100 text-red-500 transition-colors border border-red-100 cursor-pointer"
                                                                  >
                                                                       <HiOutlineTrash className="text-sm" />
                                                                  </button>
                                                                  <div className="space-y-1.5 pr-8">
                                                                       <label className="text-xs font-bold text-slate-500 uppercase tracking-wider block mb-1">Question {index + 1}</label>
                                                                       <input
                                                                            value={item.ques}
                                                                            onChange={(e) => {
                                                                                 const val = e.target.value;
                                                                                 setFaqItems(prev => prev.map((f, i) => i === index ? { ...f, ques: val } : f));
                                                                            }}
                                                                            placeholder="e.g. What is the address?"
                                                                            className={inputClass}
                                                                            required
                                                                       />
                                                                  </div>
                                                                  <div className="space-y-1.5 pr-8">
                                                                       <label className="text-xs font-bold text-slate-500 uppercase tracking-wider block mb-1">Answer {index + 1}</label>
                                                                       <textarea
                                                                            value={item.ans}
                                                                            onChange={(e) => {
                                                                                 const val = e.target.value;
                                                                                 setFaqItems(prev => prev.map((f, i) => i === index ? { ...f, ans: val } : f));
                                                                            }}
                                                                            placeholder="Answer content..."
                                                                            rows={2}
                                                                            className={inputClass}
                                                                            required
                                                                       />
                                                                  </div>
                                                             </div>
                                                        ))}

                                                        <button
                                                             type="button"
                                                             onClick={() => {
                                                                  setFaqItems(prev => [...prev, { ques: "", ans: "" }]);
                                                             }}
                                                             className="w-full py-3 border-2 border-dashed border-slate-300 rounded-xl text-slate-500 hover:text-blue-600 hover:border-blue-500 transition-all font-semibold text-xs flex items-center justify-center gap-1.5 cursor-pointer bg-white"
                                                        >
                                                             <HiOutlinePlus className="text-sm" />
                                                             Add FAQ Item
                                                        </button>
                                                   </div>
                                              </div>
                                         )}

                                         {activeTab === "schemas" && (
                                              <div className="space-y-4">
                                                   <p className="text-xs font-semibold text-slate-400 uppercase tracking-widest border-b border-slate-100 pb-1">JSON-LD Schema Scripts</p>
                                                   <div className="space-y-3">
                                                        {itemSchemas.map((schema, index) => (
                                                             <div key={index} className="flex gap-2 items-start">
                                                                  <textarea
                                                                       value={schema}
                                                                       onChange={e => {
                                                                            const newSchemas = [...itemSchemas];
                                                                            newSchemas[index] = e.target.value;
                                                                            setItemSchemas(newSchemas);
                                                                       }}
                                                                       placeholder='e.g. {"@context": "https://schema.org", "@type": "Place", ...}'
                                                                       rows={3}
                                                                       className={inputClass}
                                                                  />
                                                                  <button
                                                                       type="button"
                                                                       onClick={() => {
                                                                            const newSchemas = itemSchemas.filter((_, idx) => idx !== index);
                                                                            setItemSchemas(newSchemas);
                                                                       }}
                                                                       className="px-2 py-1 bg-red-50 hover:bg-red-100 text-red-500 rounded-lg text-xs transition-colors cursor-pointer mt-1"
                                                                  >
                                                                       ✕
                                                                  </button>
                                                             </div>
                                                        ))}
                                                        <button
                                                             type="button"
                                                             onClick={() => setItemSchemas([...itemSchemas, ''])}
                                                             className="text-blue-600 hover:text-blue-700 text-xs font-bold flex items-center gap-1 cursor-pointer"
                                                        >
                                                             + Add Schema Script
                                                        </button>
                                                   </div>
                                              </div>
                                         )}
                                   </div>
                              </div>
                         </div>
                    )}

                    {trainerModal && (
                         <Modal title={trainerModal.trainer ? "Edit Trainer Template" : "Create Trainer Template"} onClose={() => setTrainerModal(null)}>
                              <div className="space-y-4">
                                   <div>
                                        <label className="text-xs font-bold text-slate-500 uppercase tracking-wider block mb-1">Trainer Photo</label>
                                        <ImageUploader
                                             initialImage={trainerForm.image || null}
                                             setImage={(file) => {
                                                  setTrainerImageFile(file);
                                                  if (!file) setTrainerForm((prev) => ({ ...prev, image: "" }));
                                             }}
                                        />
                                   </div>
                                   <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                                        <div>
                                             <label className="text-xs font-bold text-slate-500 uppercase tracking-wider block mb-1">Trainer Name *</label>
                                             <input
                                                  value={trainerForm.name}
                                                  onChange={(e) => setTrainerForm((prev) => ({ ...prev, name: e.target.value }))}
                                                  placeholder="e.g. Rahul Sharma"
                                                  className={inputClass}
                                             />
                                        </div>
                                        <div>
                                             <label className="text-xs font-bold text-slate-500 uppercase tracking-wider block mb-1">Role / Title</label>
                                             <input
                                                  value={trainerForm.role}
                                                  onChange={(e) => setTrainerForm((prev) => ({ ...prev, role: e.target.value }))}
                                                  placeholder="e.g. UI/UX Design Trainer"
                                                  className={inputClass}
                                             />
                                        </div>
                                   </div>
                                   <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                                        <div>
                                             <label className="text-xs font-bold text-slate-500 uppercase tracking-wider block mb-1">Experience</label>
                                             <input
                                                  value={trainerForm.experience}
                                                  onChange={(e) => setTrainerForm((prev) => ({ ...prev, experience: e.target.value }))}
                                                  placeholder="e.g. 5+ Years of Experience"
                                                  className={inputClass}
                                             />
                                        </div>
                                        <div>
                                             <label className="text-xs font-bold text-slate-500 uppercase tracking-wider block mb-1">Students Trained</label>
                                             <input
                                                  value={trainerForm.studentsTrained}
                                                  onChange={(e) => setTrainerForm((prev) => ({ ...prev, studentsTrained: e.target.value }))}
                                                  placeholder="e.g. Trained 1,000+ Students"
                                                  className={inputClass}
                                             />
                                        </div>
                                   </div>
                                   <div>
                                        <label className="text-xs font-bold text-slate-500 uppercase tracking-wider block mb-1">Bio / Description</label>
                                        <textarea
                                             value={trainerForm.bio}
                                             onChange={(e) => setTrainerForm((prev) => ({ ...prev, bio: e.target.value }))}
                                             placeholder="Rahul is a professional UI/UX designer with 5+ years of industry experience..."
                                             rows={3}
                                             className={textareaClass}
                                        />
                                   </div>
                                   <div>
                                        <label className="text-xs font-bold text-slate-500 uppercase tracking-wider block mb-1">Expertise In (Comma Separated)</label>
                                        <input
                                             value={trainerForm.expertiseText}
                                             onChange={(e) => setTrainerForm((prev) => ({ ...prev, expertiseText: e.target.value }))}
                                             placeholder="e.g. UI Design, UX Research, Figma, Design Systems"
                                             className={inputClass}
                                        />
                                   </div>
                                   <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                                        <div>
                                             <label className="text-xs font-bold text-slate-500 uppercase tracking-wider block mb-1">LinkedIn URL</label>
                                             <input
                                                  value={trainerForm.linkedinUrl}
                                                  onChange={(e) => setTrainerForm((prev) => ({ ...prev, linkedinUrl: e.target.value }))}
                                                  placeholder="https://linkedin.com/in/..."
                                                  className={inputClass}
                                             />
                                        </div>
                                        <div>
                                             <label className="text-xs font-bold text-slate-500 uppercase tracking-wider block mb-1">LinkedIn Button Text</label>
                                             <input
                                                  value={trainerForm.linkedinButtonText}
                                                  onChange={(e) => setTrainerForm((prev) => ({ ...prev, linkedinButtonText: e.target.value }))}
                                                  placeholder="View LinkedIn"
                                                  className={inputClass}
                                             />
                                        </div>
                                   </div>
                                   <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                                        <div>
                                             <label className="text-xs font-bold text-slate-500 uppercase tracking-wider block mb-1">CTA Button Text</label>
                                             <input
                                                  value={trainerForm.demoButtonText}
                                                  onChange={(e) => setTrainerForm((prev) => ({ ...prev, demoButtonText: e.target.value }))}
                                                  placeholder="Book a Demo Class"
                                                  className={inputClass}
                                             />
                                        </div>
                                        <div>
                                             <label className="text-xs font-bold text-slate-500 uppercase tracking-wider block mb-1">CTA Link (Optional)</label>
                                             <input
                                                  value={trainerForm.demoButtonLink}
                                                  onChange={(e) => setTrainerForm((prev) => ({ ...prev, demoButtonLink: e.target.value }))}
                                                  placeholder="Leave empty to open Lead Modal"
                                                  className={inputClass}
                                             />
                                        </div>
                                   </div>
                              </div>
                              <ModalActions
                                   onCancel={() => setTrainerModal(null)}
                                   onSave={saveTrainerTemplate}
                                   saveLabel={trainerModal.trainer ? "Update Template" : "Create Template"}
                                   loading={loadingAction === "trainer"}
                              />
                         </Modal>
                    )}

                    {keyDetailsModal && (
                         <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm flex justify-center items-start z-50 p-4 overflow-y-auto">
                              <div className="bg-white p-6 md:p-8 rounded-2xl w-full max-w-3xl shadow-2xl my-6 space-y-5">
                                   <div className="flex justify-between items-center border-b pb-3">
                                        <h3 className="text-xl font-bold text-slate-800">
                                             {keyDetailsModal.tpl ? "Edit Key Details Template" : "Create Key Details Template"}
                                        </h3>
                                        <button onClick={() => setKeyDetailsModal(null)} className="text-slate-500 hover:text-slate-900 cursor-pointer">Close</button>
                                   </div>

                                   <div className="space-y-4 max-h-[68vh] overflow-y-auto pr-1">
                                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                                             <div>
                                                  <label className="text-xs font-bold text-slate-500 uppercase tracking-wider block mb-1">Template Name *</label>
                                                  <input
                                                       value={keyDetailsForm.templateName}
                                                       onChange={(e) => setKeyDetailsForm((prev) => ({ ...prev, templateName: e.target.value }))}
                                                       placeholder="e.g. Standard Key Details"
                                                       className={inputClass}
                                                  />
                                             </div>
                                             <div>
                                                  <label className="text-xs font-bold text-slate-500 uppercase tracking-wider block mb-1">Section Heading</label>
                                                  <input
                                                       value={keyDetailsForm.heading}
                                                       onChange={(e) => setKeyDetailsForm((prev) => ({ ...prev, heading: e.target.value }))}
                                                       placeholder="e.g. UI UX Course in {city}: Key Details"
                                                       className={inputClass}
                                                  />
                                             </div>
                                        </div>

                                        <div>
                                             <label className="text-xs font-bold text-slate-500 uppercase tracking-wider block mb-1">Section Paragraph / Subheading</label>
                                             <input
                                                  value={keyDetailsForm.description}
                                                  onChange={(e) => setKeyDetailsForm((prev) => ({ ...prev, description: e.target.value }))}
                                                  placeholder="e.g. Duration, fees, mode and timings in one place."
                                                  className={inputClass}
                                             />
                                        </div>

                                        {/* Top 4 Grid Cards */}
                                        <div className="border-t border-slate-200 pt-4 space-y-3">
                                             <div className="flex items-center justify-between">
                                                  <h4 className="text-xs font-bold text-slate-700 uppercase tracking-wider">Top Info Columns (Duration, Fees, Mode, Timings)</h4>
                                                  <button
                                                       type="button"
                                                       onClick={() => setKeyDetailsForm((prev) => ({ ...prev, topItems: [...prev.topItems, { icon: "", label: "", value: "", subtext: "" }] }))}
                                                       className="text-xs font-bold text-blue-600 hover:text-blue-700 cursor-pointer"
                                                  >
                                                       + Add Column
                                                  </button>
                                             </div>
                                             {keyDetailsForm.topItems.map((it, idx) => (
                                                  <div key={idx} className="grid grid-cols-1 sm:grid-cols-12 gap-2.5 p-3 bg-slate-50 rounded-xl border border-slate-200 items-center">
                                                       <input
                                                            value={it.icon}
                                                            onChange={(e) => {
                                                                 const v = e.target.value;
                                                                 setKeyDetailsForm((prev) => ({
                                                                      ...prev,
                                                                      topItems: prev.topItems.map((c, i) => (i === idx ? { ...c, icon: v } : c)),
                                                                 }));
                                                            }}
                                                            placeholder="Icon (FiClock)"
                                                            className={`${inputClass} sm:col-span-3`}
                                                       />
                                                       <input
                                                            value={it.label}
                                                            onChange={(e) => {
                                                                 const v = e.target.value;
                                                                 setKeyDetailsForm((prev) => ({
                                                                      ...prev,
                                                                      topItems: prev.topItems.map((c, i) => (i === idx ? { ...c, label: v } : c)),
                                                                 }));
                                                            }}
                                                            placeholder="Label (DURATION)"
                                                            className={`${inputClass} sm:col-span-3`}
                                                       />
                                                       <input
                                                            value={it.value}
                                                            onChange={(e) => {
                                                                 const v = e.target.value;
                                                                 setKeyDetailsForm((prev) => ({
                                                                      ...prev,
                                                                      topItems: prev.topItems.map((c, i) => (i === idx ? { ...c, value: v } : c)),
                                                                 }));
                                                            }}
                                                            placeholder="Value (5 Months)"
                                                            className={`${inputClass} sm:col-span-2`}
                                                       />
                                                       <input
                                                            value={it.subtext}
                                                            onChange={(e) => {
                                                                 const v = e.target.value;
                                                                 setKeyDetailsForm((prev) => ({
                                                                      ...prev,
                                                                      topItems: prev.topItems.map((c, i) => (i === idx ? { ...c, subtext: v } : c)),
                                                                 }));
                                                            }}
                                                            placeholder="Subtext (120 hrs live)"
                                                            className={`${inputClass} sm:col-span-3`}
                                                       />
                                                       <button
                                                            type="button"
                                                            onClick={() => setKeyDetailsForm((prev) => ({ ...prev, topItems: prev.topItems.filter((_, i) => i !== idx) }))}
                                                            className="sm:col-span-1 h-10 flex items-center justify-center rounded-lg bg-red-50 hover:bg-red-100 text-red-500 cursor-pointer"
                                                            aria-label="Remove column"
                                                       >
                                                            <HiOutlineTrash />
                                                       </button>
                                                  </div>
                                             ))}
                                        </div>

                                        {/* Middle Meta Strip */}
                                        <div className="border-t border-slate-200 pt-4 space-y-3">
                                             <div className="flex items-center justify-between">
                                                  <h4 className="text-xs font-bold text-slate-700 uppercase tracking-wider">Middle Strip Items (Batch size, Tools, Certificate)</h4>
                                                  <button
                                                       type="button"
                                                       onClick={() => setKeyDetailsForm((prev) => ({ ...prev, metaItems: [...prev.metaItems, { icon: "", label: "", value: "" }] }))}
                                                       className="text-xs font-bold text-blue-600 hover:text-blue-700 cursor-pointer"
                                                  >
                                                       + Add Item
                                                  </button>
                                             </div>
                                             {keyDetailsForm.metaItems.map((it, idx) => (
                                                  <div key={idx} className="grid grid-cols-1 sm:grid-cols-12 gap-2.5 p-3 bg-slate-50 rounded-xl border border-slate-200 items-center">
                                                       <input
                                                            value={it.icon}
                                                            onChange={(e) => {
                                                                 const v = e.target.value;
                                                                 setKeyDetailsForm((prev) => ({
                                                                      ...prev,
                                                                      metaItems: prev.metaItems.map((c, i) => (i === idx ? { ...c, icon: v } : c)),
                                                                 }));
                                                            }}
                                                            placeholder="Icon (FiUsers)"
                                                            className={`${inputClass} sm:col-span-3`}
                                                       />
                                                       <input
                                                            value={it.label}
                                                            onChange={(e) => {
                                                                 const v = e.target.value;
                                                                 setKeyDetailsForm((prev) => ({
                                                                      ...prev,
                                                                      metaItems: prev.metaItems.map((c, i) => (i === idx ? { ...c, label: v } : c)),
                                                                 }));
                                                            }}
                                                            placeholder="Label (Batch size)"
                                                            className={`${inputClass} sm:col-span-4`}
                                                       />
                                                       <input
                                                            value={it.value}
                                                            onChange={(e) => {
                                                                 const v = e.target.value;
                                                                 setKeyDetailsForm((prev) => ({
                                                                      ...prev,
                                                                      metaItems: prev.metaItems.map((c, i) => (i === idx ? { ...c, value: v } : c)),
                                                                 }));
                                                            }}
                                                            placeholder="Value (8–10 students)"
                                                            className={`${inputClass} sm:col-span-4`}
                                                       />
                                                       <button
                                                            type="button"
                                                            onClick={() => setKeyDetailsForm((prev) => ({ ...prev, metaItems: prev.metaItems.filter((_, i) => i !== idx) }))}
                                                            className="sm:col-span-1 h-10 flex items-center justify-center rounded-lg bg-red-50 hover:bg-red-100 text-red-500 cursor-pointer"
                                                            aria-label="Remove item"
                                                       >
                                                            <HiOutlineTrash />
                                                       </button>
                                                  </div>
                                             ))}
                                        </div>

                                        {/* Bottom CTA Row */}
                                        <div className="border-t border-slate-200 pt-4 space-y-3">
                                             <h4 className="text-xs font-bold text-slate-700 uppercase tracking-wider">Bottom Action Bar</h4>
                                             <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                                                  <div>
                                                       <label className="text-xs font-bold text-slate-500 uppercase tracking-wider block mb-1">Demo Button Text</label>
                                                       <input
                                                            value={keyDetailsForm.ctaButtonText}
                                                            onChange={(e) => setKeyDetailsForm((prev) => ({ ...prev, ctaButtonText: e.target.value }))}
                                                            placeholder="Book a free demo"
                                                            className={inputClass}
                                                       />
                                                  </div>
                                                  <div>
                                                       <label className="text-xs font-bold text-slate-500 uppercase tracking-wider block mb-1">Demo Link (Optional)</label>
                                                       <input
                                                            value={keyDetailsForm.ctaButtonLink}
                                                            onChange={(e) => setKeyDetailsForm((prev) => ({ ...prev, ctaButtonLink: e.target.value }))}
                                                            placeholder="Leave empty to open Lead Modal"
                                                            className={inputClass}
                                                       />
                                                  </div>
                                                  <div>
                                                       <label className="text-xs font-bold text-slate-500 uppercase tracking-wider block mb-1">Call Button Text</label>
                                                       <input
                                                            value={keyDetailsForm.phoneButtonText}
                                                            onChange={(e) => setKeyDetailsForm((prev) => ({ ...prev, phoneButtonText: e.target.value }))}
                                                            placeholder="Call +91 95992 72764"
                                                            className={inputClass}
                                                       />
                                                  </div>
                                                  <div>
                                                       <label className="text-xs font-bold text-slate-500 uppercase tracking-wider block mb-1">Phone Number (for tel:)</label>
                                                       <input
                                                            value={keyDetailsForm.phoneNumber}
                                                            onChange={(e) => setKeyDetailsForm((prev) => ({ ...prev, phoneNumber: e.target.value }))}
                                                            placeholder="+919599272764"
                                                            className={inputClass}
                                                       />
                                                  </div>
                                             </div>
                                        </div>
                                   </div>

                                   <ModalActions
                                        onCancel={() => setKeyDetailsModal(null)}
                                        onSave={saveKeyDetailsTemplate}
                                        saveLabel={keyDetailsModal.tpl ? "Update Template" : "Create Template"}
                                        loading={loadingAction === "keyDetails"}
                                   />
                              </div>
                         </div>
                    )}

                    {curriculumModal && (
                         <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm flex justify-center items-start z-50 p-4 overflow-y-auto">
                              <div className="bg-white p-6 md:p-8 rounded-2xl w-full max-w-3xl shadow-2xl my-6 space-y-5">
                                   <div className="flex justify-between items-center border-b pb-3">
                                        <h3 className="text-xl font-bold text-slate-800">
                                             {curriculumModal.tpl ? "Edit Curriculum Template" : "Create Curriculum Template"}
                                        </h3>
                                        <button onClick={() => setCurriculumModal(null)} className="text-slate-500 hover:text-slate-900 cursor-pointer">Close</button>
                                   </div>

                                   <div className="space-y-4 max-h-[68vh] overflow-y-auto pr-1">
                                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                                             <div>
                                                  <label className="text-xs font-bold text-slate-500 uppercase tracking-wider block mb-1">Template Name *</label>
                                                  <input
                                                       value={curriculumForm.templateName}
                                                       onChange={(e) => setCurriculumForm((prev) => ({ ...prev, templateName: e.target.value }))}
                                                       placeholder="e.g. Standard UI UX Curriculum"
                                                       className={inputClass}
                                                  />
                                             </div>
                                             <div>
                                                  <label className="text-xs font-bold text-slate-500 uppercase tracking-wider block mb-1">Section Title</label>
                                                  <input
                                                       value={curriculumForm.heading}
                                                       onChange={(e) => setCurriculumForm((prev) => ({ ...prev, heading: e.target.value }))}
                                                       placeholder="e.g. What You'll Learn in the UI UX Course in {city}"
                                                       className={inputClass}
                                                  />
                                             </div>
                                        </div>

                                        <div>
                                             <label className="text-xs font-bold text-slate-500 uppercase tracking-wider block mb-1">Section Paragraph</label>
                                             <textarea
                                                  value={curriculumForm.description}
                                                  onChange={(e) => setCurriculumForm((prev) => ({ ...prev, description: e.target.value }))}
                                                  placeholder="A step-by-step path from design basics to a job-ready portfolio..."
                                                  rows={2}
                                                  className={textareaClass}
                                             />
                                        </div>

                                        {/* Stats */}
                                        <div className="border-t border-slate-200 pt-4 space-y-3">
                                             <div className="flex items-center justify-between">
                                                  <h4 className="text-xs font-bold text-slate-700 uppercase tracking-wider">Left Highlights (7 Modules, Figma, 3+ Projects)</h4>
                                                  <button
                                                       type="button"
                                                       onClick={() => setCurriculumForm((prev) => ({ ...prev, stats: [...prev.stats, { value: "", label: "" }] }))}
                                                       className="text-xs font-bold text-blue-600 hover:text-blue-700 cursor-pointer"
                                                  >
                                                       + Add Stat
                                                  </button>
                                             </div>
                                             <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                                                  {curriculumForm.stats.map((st, idx) => (
                                                       <div key={idx} className="p-2.5 bg-slate-50 rounded-xl border border-slate-200 space-y-2 relative">
                                                            <button
                                                                 type="button"
                                                                 onClick={() => setCurriculumForm((prev) => ({ ...prev, stats: prev.stats.filter((_, i) => i !== idx) }))}
                                                                 className="absolute top-2 right-2 text-red-500 hover:text-red-700 text-xs cursor-pointer"
                                                                 aria-label="Remove stat"
                                                            >
                                                                 ✕
                                                            </button>
                                                            <input
                                                                 value={st.value}
                                                                 onChange={(e) => {
                                                                      const v = e.target.value;
                                                                      setCurriculumForm((prev) => ({
                                                                           ...prev,
                                                                           stats: prev.stats.map((c, i) => (i === idx ? { ...c, value: v } : c)),
                                                                      }));
                                                                 }}
                                                                 placeholder="Value (7)"
                                                                 className={inputClass}
                                                            />
                                                            <input
                                                                 value={st.label}
                                                                 onChange={(e) => {
                                                                      const v = e.target.value;
                                                                      setCurriculumForm((prev) => ({
                                                                           ...prev,
                                                                           stats: prev.stats.map((c, i) => (i === idx ? { ...c, label: v } : c)),
                                                                      }));
                                                                 }}
                                                                 placeholder="Label (Modules)"
                                                                 className={inputClass}
                                                            />
                                                       </div>
                                                  ))}
                                             </div>
                                        </div>

                                        {/* Button + Syllabus PDF Upload */}
                                        <div className="space-y-3 border-t border-slate-200 pt-4">
                                             <div>
                                                  <label className="text-xs font-bold text-slate-500 uppercase tracking-wider block mb-1">Syllabus Button Text</label>
                                                  <input
                                                       value={curriculumForm.buttonText}
                                                       onChange={(e) => setCurriculumForm((prev) => ({ ...prev, buttonText: e.target.value }))}
                                                       placeholder="Download full syllabus"
                                                       className={inputClass}
                                                  />
                                             </div>
                                             <div>
                                                  <label className="text-xs font-bold text-slate-500 uppercase tracking-wider block mb-1">Upload Syllabus PDF (Optional)</label>
                                                  <SyllabusPdfUploader
                                                       file={curriculumPdfFile}
                                                       existingUrl={curriculumForm.buttonLink}
                                                       onChange={({ file, url }) => {
                                                            setCurriculumPdfFile(file || null);
                                                            setCurriculumForm((prev) => ({ ...prev, buttonLink: url || "" }));
                                                       }}
                                                  />
                                             </div>
                                        </div>

                                        {/* Modules */}
                                        <div className="border-t border-slate-200 pt-4 space-y-3">
                                             <div className="flex items-center justify-between">
                                                  <h4 className="text-xs font-bold text-slate-700 uppercase tracking-wider">Curriculum Modules ({curriculumForm.modules.length})</h4>
                                                  <button
                                                       type="button"
                                                       onClick={() => setCurriculumForm((prev) => ({
                                                            ...prev,
                                                            modules: [...prev.modules, { title: "", subtitle: "", topicsText: "" }],
                                                       }))}
                                                       className="text-xs font-bold text-blue-600 hover:text-blue-700 cursor-pointer"
                                                  >
                                                       + Add Module
                                                  </button>
                                             </div>
                                             {curriculumForm.modules.map((mod, idx) => (
                                                  <div key={idx} className="p-4 bg-slate-50 rounded-xl border border-slate-200 space-y-2.5">
                                                       <div className="flex items-center justify-between">
                                                            <span className="text-xs font-bold text-slate-700">Module {idx + 1}</span>
                                                            <button
                                                                 type="button"
                                                                 onClick={() => setCurriculumForm((prev) => ({
                                                                      ...prev,
                                                                      modules: prev.modules.filter((_, i) => i !== idx),
                                                                 }))}
                                                                 className="text-red-500 hover:text-red-700 text-xs font-semibold cursor-pointer"
                                                            >
                                                                 Remove
                                                            </button>
                                                       </div>
                                                       <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                                                            <input
                                                                 value={mod.title}
                                                                 onChange={(e) => {
                                                                      const v = e.target.value;
                                                                      setCurriculumForm((prev) => ({
                                                                           ...prev,
                                                                           modules: prev.modules.map((c, i) => (i === idx ? { ...c, title: v } : c)),
                                                                      }));
                                                                 }}
                                                                 placeholder="Module Title (e.g. UX & UI Foundations)"
                                                                 className={inputClass}
                                                            />
                                                            <input
                                                                 value={mod.subtitle}
                                                                 onChange={(e) => {
                                                                      const v = e.target.value;
                                                                      setCurriculumForm((prev) => ({
                                                                           ...prev,
                                                                           modules: prev.modules.map((c, i) => (i === idx ? { ...c, subtitle: v } : c)),
                                                                      }));
                                                                 }}
                                                                 placeholder="Subtitle (e.g. Start here, no design background needed)"
                                                                 className={inputClass}
                                                            />
                                                       </div>
                                                       <textarea
                                                            value={mod.topicsText}
                                                            onChange={(e) => {
                                                                 const v = e.target.value;
                                                                 setCurriculumForm((prev) => ({
                                                                      ...prev,
                                                                      modules: prev.modules.map((c, i) => (i === idx ? { ...c, topicsText: v } : c)),
                                                                 }));
                                                            }}
                                                            placeholder="One topic per line..."
                                                            rows={3}
                                                            className={textareaClass}
                                                       />
                                                  </div>
                                             ))}
                                        </div>
                                   </div>

                                   <ModalActions
                                        onCancel={() => setCurriculumModal(null)}
                                        onSave={saveCurriculumTemplate}
                                        saveLabel={curriculumModal.tpl ? "Update Template" : "Create Template"}
                                        loading={loadingAction === "curriculum"}
                                   />
                              </div>
                         </div>
                    )}

                    {/* Editorial (Written by & Reviewed by) Create / Edit Modal */}
                    {editorialModal && (
                         <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm flex justify-center items-start z-50 p-4 overflow-y-auto">
                              <div className="bg-white p-6 md:p-8 rounded-2xl w-full max-w-3xl shadow-2xl my-8 space-y-5">
                                   <div className="flex justify-between items-center border-b pb-3">
                                        <h3 className="text-xl font-bold text-slate-800">
                                             {editorialModal.tpl ? "Edit Credits Template" : "Create Credits Template"}
                                        </h3>
                                        <button onClick={() => setEditorialModal(null)} className="text-slate-500 hover:text-slate-900 cursor-pointer">Close</button>
                                   </div>

                                   <div>
                                        <label className="text-xs font-bold text-slate-500 uppercase tracking-wider block mb-1">Template Name *</label>
                                        <input
                                             value={editorialForm.templateName}
                                             onChange={(e) => setEditorialForm((prev) => ({ ...prev, templateName: e.target.value }))}
                                             placeholder="e.g. Default SEO Credits (Nikhila & Rekhit)"
                                             className={inputClass}
                                        />
                                   </div>

                                   {[
                                        { key: "writtenBy", heading: "Written By", setFile: setWrittenByAvatarFile },
                                        { key: "reviewedBy", heading: "Reviewed By", setFile: setReviewedByAvatarFile },
                                   ].map(({ key, heading, setFile }) => {
                                        const person = editorialForm[key];
                                        const updateField = (field, value) =>
                                             setEditorialForm((prev) => ({
                                                  ...prev,
                                                  [key]: { ...prev[key], [field]: value },
                                             }));
                                        return (
                                             <div key={key} className="bg-slate-50 border border-slate-200 rounded-xl p-4 space-y-3">
                                                  <h4 className="text-sm font-bold text-slate-800">{heading}</h4>
                                                  <div>
                                                       <label className="text-xs font-bold text-slate-500 uppercase tracking-wider block mb-1">Avatar Photo</label>
                                                       <ImageUploader
                                                            initialImage={person.avatar || null}
                                                            setImage={(file) => {
                                                                 setFile(file);
                                                                 if (!file) updateField("avatar", "");
                                                            }}
                                                       />
                                                  </div>
                                                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                                                       <div>
                                                            <label className="text-xs font-bold text-slate-500 uppercase tracking-wider block mb-1">Full Name</label>
                                                            <input
                                                                 value={person.name}
                                                                 onChange={(e) => updateField("name", e.target.value)}
                                                                 placeholder={key === "writtenBy" ? "e.g. Nikhila PS" : "e.g. Rekhit Singh Kaushal"}
                                                                 className={inputClass}
                                                            />
                                                       </div>
                                                       <div>
                                                            <label className="text-xs font-bold text-slate-500 uppercase tracking-wider block mb-1">Designation</label>
                                                            <input
                                                                 value={person.designation}
                                                                 onChange={(e) => updateField("designation", e.target.value)}
                                                                 placeholder={key === "writtenBy" ? "e.g. Senior Content Editor" : "e.g. Lead UX Mentor"}
                                                                 className={inputClass}
                                                            />
                                                       </div>
                                                  </div>
                                                  <div>
                                                       <label className="text-xs font-bold text-slate-500 uppercase tracking-wider block mb-1">LinkedIn Profile URL</label>
                                                       <input
                                                            value={person.linkedinUrl}
                                                            onChange={(e) => updateField("linkedinUrl", e.target.value)}
                                                            placeholder="https://www.linkedin.com/in/..."
                                                            className={inputClass}
                                                       />
                                                  </div>
                                                  <div>
                                                       <label className="text-xs font-bold text-slate-500 uppercase tracking-wider block mb-1">Short Bio (2–3 lines shown in hover card)</label>
                                                       <textarea
                                                            rows={3}
                                                            value={person.bio}
                                                            onChange={(e) => updateField("bio", e.target.value)}
                                                            placeholder="Short editorial bio shown on hover / tap..."
                                                            className={textareaClass}
                                                       />
                                                  </div>
                                             </div>
                                        );
                                   })}

                                   <ModalActions
                                        onCancel={() => setEditorialModal(null)}
                                        onSave={saveEditorialTemplate}
                                        saveLabel={editorialModal.tpl ? "Update Template" : "Create Template"}
                                        loading={loadingAction === "editorial"}
                                   />
                              </div>
                         </div>
                    )}

                    {/* Template Manager Modal (Trainer / Curriculum / Key Details / Credits) */}
                    {templateManagerModal && (
                         <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm flex justify-center items-start z-40 p-4 overflow-y-auto">
                              <div className="bg-white rounded-2xl w-full max-w-5xl shadow-2xl my-6 overflow-hidden">
                                   <div className="sticky top-0 z-10 bg-white border-b border-slate-200 px-6 py-4 flex flex-wrap items-center justify-between gap-3">
                                        <div>
                                             <h3 className="text-xl font-bold text-slate-900">
                                                  {templateManagerModal === "trainer"
                                                       ? "Trainer Templates & Common Header"
                                                       : templateManagerModal === "curriculum"
                                                            ? "Curriculum Templates"
                                                            : templateManagerModal === "keyDetails"
                                                                 ? "Key Details Templates"
                                                                 : "Written by & Reviewed by Templates"}
                                             </h3>
                                             <p className="text-xs text-slate-500 mt-0.5">
                                                  {templateManagerModal === "trainer"
                                                       ? "Manage reusable trainer cards and common section heading/subheading."
                                                       : templateManagerModal === "curriculum"
                                                            ? "Manage reusable curriculum templates and syllabus PDFs."
                                                            : templateManagerModal === "keyDetails"
                                                                 ? "Manage reusable Key Details templates for location pages."
                                                                 : "Manage reusable Written by & Reviewed by credit templates shown above the footer."}
                                             </p>
                                        </div>
                                        <div className="flex items-center gap-2.5">
                                             <button
                                                  type="button"
                                                  onClick={() => {
                                                       if (templateManagerModal === "trainer") openTrainerModal();
                                                       else if (templateManagerModal === "curriculum") openCurriculumModal();
                                                       else if (templateManagerModal === "keyDetails") openKeyDetailsModal();
                                                       else openEditorialModal();
                                                  }}
                                                  className="px-4 py-2 bg-emerald-600 text-white text-xs font-bold rounded-lg hover:bg-emerald-700 cursor-pointer whitespace-nowrap"
                                             >
                                                  + Create New
                                             </button>
                                             <button
                                                  type="button"
                                                  onClick={() => setTemplateManagerModal(null)}
                                                  className="px-4 py-2 text-slate-600 bg-slate-100 text-xs font-semibold rounded-lg hover:bg-slate-200 cursor-pointer"
                                             >
                                                  Close
                                             </button>
                                        </div>
                                   </div>

                                   <div className="p-6 space-y-6 max-h-[75vh] overflow-y-auto">
                                        {templateManagerModal === "trainer" && (
                                             <>
                                                  {/* Common Heading & Subheading */}
                                                  <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-end bg-slate-50 p-4 rounded-xl border border-slate-200/80">
                                                       <div className="md:col-span-4">
                                                            <label className="text-xs font-bold text-slate-500 uppercase tracking-wider block mb-1">
                                                                 Common Section Heading
                                                            </label>
                                                            <input
                                                                 value={trainerConfig.heading}
                                                                 onChange={(e) => setTrainerConfig((prev) => ({ ...prev, heading: e.target.value }))}
                                                                 placeholder="e.g. Meet Your Trainer"
                                                                 className={inputClass}
                                                            />
                                                       </div>
                                                       <div className="md:col-span-6">
                                                            <label className="text-xs font-bold text-slate-500 uppercase tracking-wider block mb-1">
                                                                 Common Section Subheading
                                                            </label>
                                                            <input
                                                                 value={trainerConfig.subheading}
                                                                 onChange={(e) => setTrainerConfig((prev) => ({ ...prev, subheading: e.target.value }))}
                                                                 placeholder="e.g. Learn from experienced design leaders guiding students worldwide."
                                                                 className={inputClass}
                                                            />
                                                       </div>
                                                       <div className="md:col-span-2">
                                                            <button
                                                                 type="button"
                                                                 disabled={loadingAction === "trainerConfig"}
                                                                 onClick={saveTrainerConfig}
                                                                 className="w-full px-4 py-3 bg-blue-600 text-white text-xs font-semibold rounded-lg hover:bg-blue-700 cursor-pointer disabled:opacity-70 inline-flex items-center justify-center gap-2 whitespace-nowrap"
                                                            >
                                                                 {loadingAction === "trainerConfig" && <Spinner />}
                                                                 {loadingAction === "trainerConfig" ? "Saving..." : "Save"}
                                                            </button>
                                                       </div>
                                                  </div>

                                                  {trainerTemplates.length === 0 ? (
                                                       <div className="border border-dashed border-slate-300 rounded-xl p-8 text-center text-slate-400 bg-slate-50 text-sm">
                                                            No trainer templates yet. Click &ldquo;+ Create New&rdquo; above.
                                                       </div>
                                                  ) : (
                                                       <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                                                            {trainerTemplates.map((tpl) => (
                                                                 <div key={tpl._id} className="border border-slate-200 rounded-xl p-4 bg-slate-50 flex flex-col justify-between gap-3">
                                                                      <div className="flex items-start gap-3">
                                                                           {tpl.image ? (
                                                                                <img src={tpl.image} alt={tpl.name} className="w-14 h-16 rounded-lg object-cover object-top shrink-0 bg-slate-200" />
                                                                           ) : (
                                                                                <div className="w-14 h-16 rounded-lg bg-slate-200 text-slate-500 flex items-center justify-center font-bold text-lg shrink-0">
                                                                                     {(tpl.name || "T").charAt(0).toUpperCase()}
                                                                                </div>
                                                                           )}
                                                                           <div className="min-w-0">
                                                                                <h4 className="font-bold text-slate-900 truncate">{tpl.name}</h4>
                                                                                {tpl.role && <p className="text-xs text-slate-500 truncate">{tpl.role}</p>}
                                                                                <div className="flex flex-wrap gap-x-3 gap-y-0.5 text-[11px] text-slate-600 mt-1">
                                                                                     {tpl.experience && <span>{tpl.experience}</span>}
                                                                                     {tpl.studentsTrained && <span>{tpl.studentsTrained}</span>}
                                                                                </div>
                                                                           </div>
                                                                      </div>
                                                                      {Array.isArray(tpl.expertise) && tpl.expertise.length > 0 && (
                                                                           <div className="flex flex-wrap gap-1.5">
                                                                                {tpl.expertise.map((skill, sIdx) => (
                                                                                     <span key={sIdx} className="px-2 py-0.5 rounded-full bg-white border border-slate-200 text-[11px] font-medium text-slate-600">
                                                                                          {skill}
                                                                                     </span>
                                                                                ))}
                                                                           </div>
                                                                      )}
                                                                      <div className="flex gap-2 pt-2 border-t border-slate-200">
                                                                           <button
                                                                                type="button"
                                                                                onClick={() => openTrainerModal(tpl)}
                                                                                className="px-3 py-1.5 bg-blue-600 text-white rounded-lg text-xs font-semibold hover:bg-blue-700 cursor-pointer whitespace-nowrap"
                                                                           >
                                                                                Edit
                                                                           </button>
                                                                           <button
                                                                                type="button"
                                                                                onClick={() => deleteTrainerTemplate(tpl._id)}
                                                                                className="px-3 py-1.5 bg-red-50 text-red-600 border border-red-200 rounded-lg text-xs font-semibold hover:bg-red-100 cursor-pointer"
                                                                           >
                                                                                Delete
                                                                           </button>
                                                                      </div>
                                                                 </div>
                                                            ))}
                                                       </div>
                                                  )}
                                             </>
                                        )}

                                        {templateManagerModal === "curriculum" && (
                                             curriculumTemplates.length === 0 ? (
                                                  <div className="border border-dashed border-slate-300 rounded-xl p-8 text-center text-slate-400 bg-slate-50 text-sm">
                                                       No curriculum templates yet. Click &ldquo;+ Create New&rdquo; above.
                                                  </div>
                                             ) : (
                                                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                                                       {curriculumTemplates.map((tpl) => (
                                                            <div key={tpl._id} className="border border-slate-200 rounded-xl p-4 bg-slate-50 flex flex-col justify-between gap-3">
                                                                 <div className="space-y-1.5">
                                                                      <div className="flex items-center justify-between gap-2">
                                                                           <h4 className="font-bold text-slate-900 truncate">{tpl.templateName}</h4>
                                                                           <span className="px-2 py-0.5 rounded-full bg-white border border-slate-200 text-[11px] font-semibold text-slate-600 shrink-0">
                                                                                {Array.isArray(tpl.modules) ? tpl.modules.length : 0} Modules
                                                                           </span>
                                                                      </div>
                                                                      {tpl.heading && <p className="text-xs font-semibold text-slate-700 truncate">{tpl.heading}</p>}
                                                                      {tpl.description && <p className="text-xs text-slate-500 line-clamp-2">{tpl.description}</p>}
                                                                      {tpl.buttonLink && (
                                                                           <span className="inline-block px-2 py-0.5 rounded bg-orange-50 border border-orange-200 text-[11px] font-semibold text-orange-700">
                                                                                PDF Attached
                                                                           </span>
                                                                      )}
                                                                 </div>
                                                                 <div className="flex gap-2 pt-2 border-t border-slate-200">
                                                                      <button
                                                                           type="button"
                                                                           onClick={() => openCurriculumModal(tpl)}
                                                                           className="px-3 py-1.5 bg-blue-600 text-white rounded-lg text-xs font-semibold hover:bg-blue-700 cursor-pointer whitespace-nowrap"
                                                                      >
                                                                           Edit
                                                                      </button>
                                                                      <button
                                                                           type="button"
                                                                           onClick={() => deleteCurriculumTemplate(tpl._id)}
                                                                           className="px-3 py-1.5 bg-red-50 text-red-600 border border-red-200 rounded-lg text-xs font-semibold hover:bg-red-100 cursor-pointer"
                                                                      >
                                                                           Delete
                                                                      </button>
                                                                 </div>
                                                            </div>
                                                       ))}
                                                  </div>
                                             )
                                        )}

                                        {templateManagerModal === "keyDetails" && (
                                             keyDetailsTemplates.length === 0 ? (
                                                  <div className="border border-dashed border-slate-300 rounded-xl p-8 text-center text-slate-400 bg-slate-50 text-sm">
                                                       No key details templates yet. Click &ldquo;+ Create New&rdquo; above.
                                                  </div>
                                             ) : (
                                                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                                                       {keyDetailsTemplates.map((tpl) => (
                                                            <div key={tpl._id} className="border border-slate-200 rounded-xl p-4 bg-slate-50 flex flex-col justify-between gap-3">
                                                                 <div className="space-y-1.5">
                                                                      <h4 className="font-bold text-slate-900 truncate">{tpl.templateName}</h4>
                                                                      {tpl.heading && <p className="text-xs font-semibold text-slate-700 truncate">{tpl.heading}</p>}
                                                                      {tpl.description && <p className="text-xs text-slate-500 line-clamp-2">{tpl.description}</p>}
                                                                      {Array.isArray(tpl.topItems) && tpl.topItems.length > 0 && (
                                                                           <div className="flex flex-wrap gap-1.5 pt-1">
                                                                                {tpl.topItems.map((it, idx) => (
                                                                                     <span key={idx} className="px-2 py-0.5 rounded bg-white border border-slate-200 text-[11px] font-medium text-slate-700">
                                                                                          {it.label}: <strong>{it.value}</strong>
                                                                                     </span>
                                                                                ))}
                                                                           </div>
                                                                      )}
                                                                 </div>
                                                                 <div className="flex gap-2 pt-2 border-t border-slate-200">
                                                                      <button
                                                                           type="button"
                                                                           onClick={() => openKeyDetailsModal(tpl)}
                                                                           className="px-3 py-1.5 bg-blue-600 text-white rounded-lg text-xs font-semibold hover:bg-blue-700 cursor-pointer whitespace-nowrap"
                                                                      >
                                                                           Edit
                                                                      </button>
                                                                      <button
                                                                           type="button"
                                                                           onClick={() => deleteKeyDetailsTemplate(tpl._id)}
                                                                           className="px-3 py-1.5 bg-red-50 text-red-600 border border-red-200 rounded-lg text-xs font-semibold hover:bg-red-100 cursor-pointer"
                                                                      >
                                                                           Delete
                                                                      </button>
                                                                 </div>
                                                            </div>
                                                       ))}
                                                  </div>
                                             )
                                        )}

                                        {templateManagerModal === "editorial" && (
                                             editorialTemplates.length === 0 ? (
                                                  <div className="border border-dashed border-slate-300 rounded-xl p-8 text-center text-slate-400 bg-slate-50 text-sm">
                                                       No credits templates yet. Click &ldquo;+ Create New&rdquo; above.
                                                  </div>
                                             ) : (
                                                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                                                       {editorialTemplates.map((tpl) => (
                                                            <div key={tpl._id} className="border border-slate-200 rounded-xl p-4 bg-slate-50 flex flex-col justify-between gap-3">
                                                                 <div className="space-y-2.5">
                                                                      <h4 className="font-bold text-slate-900 truncate">{tpl.templateName}</h4>
                                                                      {[
                                                                           { label: "Written by", person: tpl.writtenBy },
                                                                           { label: "Reviewed by", person: tpl.reviewedBy },
                                                                      ].map(({ label, person }, idx) => (
                                                                           <div key={idx} className="flex items-center gap-2.5 bg-white border border-slate-200 rounded-lg p-2">
                                                                                {person?.avatar ? (
                                                                                     <img src={person.avatar} alt={person.name} className="w-8 h-8 rounded-full object-cover shrink-0 bg-slate-200" />
                                                                                ) : (
                                                                                     <div className="w-8 h-8 rounded-full bg-slate-200 text-slate-600 flex items-center justify-center font-bold text-xs shrink-0">
                                                                                          {(person?.name || label.charAt(0)).charAt(0).toUpperCase()}
                                                                                     </div>
                                                                                )}
                                                                                <div className="min-w-0">
                                                                                     <span className="text-[10px] text-slate-400 block leading-tight">{label}</span>
                                                                                     <p className="text-xs font-bold text-slate-800 truncate">{person?.name || "—"}</p>
                                                                                     {person?.designation && <p className="text-[11px] text-slate-500 truncate">{person.designation}</p>}
                                                                                </div>
                                                                           </div>
                                                                      ))}
                                                                 </div>
                                                                 <div className="flex gap-2 pt-2 border-t border-slate-200">
                                                                      <button
                                                                           type="button"
                                                                           onClick={() => openEditorialModal(tpl)}
                                                                           className="px-3 py-1.5 bg-blue-600 text-white rounded-lg text-xs font-semibold hover:bg-blue-700 cursor-pointer whitespace-nowrap"
                                                                      >
                                                                           Edit
                                                                      </button>
                                                                      <button
                                                                           type="button"
                                                                           onClick={() => deleteEditorialTemplate(tpl._id)}
                                                                           className="px-3 py-1.5 bg-red-50 text-red-600 border border-red-200 rounded-lg text-xs font-semibold hover:bg-red-100 cursor-pointer"
                                                                      >
                                                                           Delete
                                                                      </button>
                                                                 </div>
                                                            </div>
                                                       ))}
                                                  </div>
                                             )
                                        )}
                                   </div>
                              </div>
                         </div>
                    )}
               </div>
          </div>
     );
}

const inputClass = "w-full px-4 py-3 bg-white border border-slate-200 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition-all text-slate-700 placeholder-slate-400 shadow-sm";
const textareaClass = `${inputClass} resize-none`;

const Modal = ({ title, onClose, children }) => (
     <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm flex justify-center items-center z-50 p-4">
          <div className="bg-white p-8 rounded-2xl w-full max-w-xl shadow-2xl max-h-[90vh] overflow-y-auto">
               <div className="flex justify-between items-center mb-6 border-b pb-3">
                    <h3 className="text-xl font-bold text-slate-800">{title}</h3>
                    <button onClick={onClose} className="text-slate-500 hover:text-slate-900 cursor-pointer">Close</button>
               </div>
               <div className="space-y-4">{children}</div>
          </div>
     </div>
);

const ModalActions = ({ onCancel, onSave, saveLabel = "Save", loading = false }) => (
     <div className="flex justify-end gap-3 pt-4">
          <button disabled={loading} onClick={onCancel} className="px-5 py-2.5 text-slate-600 bg-slate-100 font-semibold rounded-lg hover:bg-slate-200 cursor-pointer disabled:opacity-70 disabled:cursor-not-allowed">Cancel</button>
          <button disabled={loading} onClick={onSave} className="px-5 py-2.5 bg-blue-600 text-white font-semibold rounded-lg hover:bg-blue-700 cursor-pointer disabled:opacity-70 disabled:cursor-not-allowed inline-flex items-center gap-2">
               {loading && <Spinner />}
               {loading ? "Saving..." : saveLabel}
          </button>
     </div>
);

const Spinner = () => (
     <span className="h-4 w-4 rounded-full border-2 border-white/50 border-t-white animate-spin" />
);
