import { useEffect, useState } from "react";
import Editor from "../components/Editor";
import ImageUploader from "../components/ImageUploader";
import Breadcrumb from "../components/BreadCrumb";
import { HiOutlinePlus, HiOutlineTrash, HiOutlineBookOpen, HiOutlineCalendar, HiOutlineClock, HiOutlineUserGroup, HiOutlinePencil, HiOutlineSparkles, HiOutlineCheck, HiOutlineDocumentText, HiOutlinePhotograph, HiOutlineUser, HiOutlineShieldCheck, HiOutlineSearch } from "react-icons/hi";
import { getAdminToken } from "../utils/auth";
import { useToast } from "../context/ToastContext";

const API_URL = import.meta.env.VITE_BACKEND_URL || 'http://localhost:5000/api';
const isImageFile = (value) => value && typeof value === "object" && typeof value.arrayBuffer === "function";
const formatExternalUrl = (url = "") => {
     const trimmed = String(url || "").trim();
     if (!trimmed) return "";
     if (/^https?:\/\//i.test(trimmed)) return trimmed;
     if (/^[a-z][a-z0-9+.-]*:/i.test(trimmed)) return "";
     return `https://${trimmed}`;
};

const DEFAULT_AUTHOR_TEMPLATES = [
     {
          id: "tpl-1",
          label: "Vipul Rajput - Senior UX Designer",
          name: "Vipul Rajput",
          designation: "Senior Product Designer & Educator",
          bio: "Experienced UI/UX Designer leading digital product experiences and mentoring aspiring designers."
     },
     {
          id: "tpl-2",
          label: "Weekend UX Team (Editorial Board)",
          name: "Weekend UX Team",
          designation: "Editorial & Research Team",
          bio: "Curated insights, tutorials, and career guidance by the Weekend UX design mentors."
     }
];

const DEFAULT_REVIEWER_TEMPLATES = [];

export default function Blogs() {
     const { showToast } = useToast();
     const [blogs, setBlogs] = useState([]);
     const [showModal, setShowModal] = useState(false);
     const [editItem, setEditItem] = useState(null);
     const [uploading, setUploading] = useState(false);
     const [title, setTitle] = useState("");
     const [alt, setAlt] = useState("");
     const [date, setDate] = useState("");
     const [read, setRead] = useState("");
     const [content, setContent] = useState("");
     const [keyTakeaways, setKeyTakeaways] = useState([]);
     const [image, setImage] = useState(null);
     const [seotitle, setSeoTitle] = useState("");
     const [seodescription, setSeoDescription] = useState("");
     const [slug, setSlug] = useState("");
     const [featured, setFeatured] = useState(false);
     const [faqTitle, setFaqTitle] = useState("");
     const [faqStartheading, setFaqStartheading] = useState("");
     const [faqMidheading, setFaqMidheading] = useState("");
     const [faqEndheading, setFaqEndheading] = useState("");
     const [faqDescription, setFaqDescription] = useState("");
     const [faqItems, setFaqItems] = useState([]);
     const [schemas, setSchemas] = useState([]);
     const [blogHeroImage, setBlogHeroImage] = useState(null);
     const [category, setCategory] = useState("UI UX DESIGN");
     const [badge, setBadge] = useState("✓");
     const [heroStartHeading, setHeroStartHeading] = useState("");
     const [heroMidHeading, setHeroMidHeading] = useState("");
     const [overview, setOverview] = useState("");
     const [buttonText, setButtonText] = useState("READ ARTICLE");

     const [authorName, setAuthorName] = useState('');
     const [authorDesignation, setAuthorDesignation] = useState('');
     const [authorBio, setAuthorBio] = useState('');
     const [authorAvatar, setAuthorAvatar] = useState(null);
     const [authorTwitter, setAuthorTwitter] = useState('');
     const [authorLinkedin, setAuthorLinkedin] = useState('');
     const [authorUpdatedDate, setAuthorUpdatedDate] = useState('');

     // Reviewer States
     const [reviewerName, setReviewerName] = useState('');
     const [reviewerDesignation, setReviewerDesignation] = useState('');
     const [reviewerBio, setReviewerBio] = useState('');
     const [reviewerAvatar, setReviewerAvatar] = useState(null);
     const [reviewerLinkedin, setReviewerLinkedin] = useState('');
     const [reviewerProfileLink, setReviewerProfileLink] = useState('');
     const [reviewerAssigned, setReviewerAssigned] = useState(false);
     const [activeModalSection, setActiveModalSection] = useState('all');

     // Author Templates States
     const [authorTemplates, setAuthorTemplates] = useState(DEFAULT_AUTHOR_TEMPLATES);
     const [showTemplatesModal, setShowTemplatesModal] = useState(false);
     const [selectedTemplateId, setSelectedTemplateId] = useState("");
     const [savingTemplates, setSavingTemplates] = useState(false);

     const [editingTemplateId, setEditingTemplateId] = useState(null);
     const [showTplForm, setShowTplForm] = useState(false);
     const [tplLabel, setTplLabel] = useState("");
     const [tplName, setTplName] = useState("");
     const [tplDesignation, setTplDesignation] = useState("");
     const [tplBio, setTplBio] = useState("");
     const [tplTwitter, setTplTwitter] = useState("");
     const [tplLinkedin, setTplLinkedin] = useState("");
     const [tplAvatar, setTplAvatar] = useState(null);

     // Reviewer Templates States
     const [reviewerTemplates, setReviewerTemplates] = useState(DEFAULT_REVIEWER_TEMPLATES);
     const [showReviewerTemplatesModal, setShowReviewerTemplatesModal] = useState(false);
     const [selectedReviewerTemplateId, setSelectedReviewerTemplateId] = useState("");
     const [savingReviewerTemplates, setSavingReviewerTemplates] = useState(false);

     const [editingReviewerTemplateId, setEditingReviewerTemplateId] = useState(null);
     const [showReviewerTplForm, setShowReviewerTplForm] = useState(false);
     const [reviewerTplLabel, setReviewerTplLabel] = useState("");
     const [reviewerTplName, setReviewerTplName] = useState("");
     const [reviewerTplDesignation, setReviewerTplDesignation] = useState("");
     const [reviewerTplBio, setReviewerTplBio] = useState("");
     const [reviewerTplAvatar, setReviewerTplAvatar] = useState(null);
     const [reviewerTplLinkedin, setReviewerTplLinkedin] = useState("");
     const [reviewerTplProfileLink, setReviewerTplProfileLink] = useState("");

     // Blog Page Configuration States
     const [heroStarttitle, setHeroStarttitle] = useState("");
     const [heroEndtitle, setHeroEndtitle] = useState("");
     const [featuredStarttitle, setFeaturedStarttitle] = useState("");
     const [featuredEndtitle, setFeaturedEndtitle] = useState("");
     const [heroImage, setHeroImage] = useState(null);
     const [heroAlt, setHeroAlt] = useState("");
     const [savingTitles, setSavingTitles] = useState(false);

     const fetchBlogs = async () => {
          try {
               const res = await fetch(`${API_URL}/blogs`);
               if (res.ok) {
                    const data = await res.json();
                    setBlogs(data.blogs || []);
                    if (data.hero) {
                         setHeroStarttitle(data.hero.starttitle || "");
                         setHeroEndtitle(data.hero.endtitle || "");
                         setHeroImage(data.hero.image || data.hero.heroImage || null);
                         setHeroAlt(data.hero.alt || "");
                    }
                    if (data.featuredblogs) {
                         setFeaturedStarttitle(data.featuredblogs.starttitle || "");
                         setFeaturedEndtitle(data.featuredblogs.endtitle || "");
                    }
                    if (Array.isArray(data.authorTemplates) && data.authorTemplates.length > 0) {
                         setAuthorTemplates(data.authorTemplates);
                         localStorage.setItem("admin_author_templates", JSON.stringify(data.authorTemplates));
                    } else {
                         const localSaved = localStorage.getItem("admin_author_templates");
                         if (localSaved) {
                              try {
                                   const parsed = JSON.parse(localSaved);
                                   if (Array.isArray(parsed) && parsed.length > 0) {
                                        setAuthorTemplates(parsed);
                                   }
                              } catch (e) {
                                   console.error("Error parsing saved templates:", e);
                              }
                         }
                    }
                    if (Array.isArray(data.reviewerTemplates)) {
                         setReviewerTemplates(data.reviewerTemplates);
                         localStorage.setItem("admin_reviewer_templates", JSON.stringify(data.reviewerTemplates));
                    } else {
                         const localSavedRev = localStorage.getItem("admin_reviewer_templates");
                         if (localSavedRev) {
                              try {
                                   const parsed = JSON.parse(localSavedRev);
                                   if (Array.isArray(parsed)) {
                                        setReviewerTemplates(parsed);
                                   }
                              } catch (e) {
                                   console.error("Error parsing saved reviewer templates:", e);
                              }
                         }
                    }
               }
          } catch (err) {
               console.error("Error fetching blogs:", err);
          }
     };

     useEffect(() => {
          fetchBlogs();
     }, []);

     const persistAuthorTemplates = async (templatesToSave) => {
          const previousTemplates = authorTemplates;
          setSavingTemplates(true);
          setAuthorTemplates(templatesToSave);
          try {
               const formData = new FormData();
               const templatesPayload = templatesToSave.map((template, index) => {
                    const { avatar, ...templateData } = template;
                    if (isImageFile(avatar)) {
                         formData.append(`templateAvatar_${index}`, avatar, avatar.name || "author-avatar");
                         return { ...templateData, avatar: "" };
                    }
                    return { ...templateData, avatar: avatar || "" };
               });
               formData.append("data", JSON.stringify({ authorTemplates: templatesPayload }));
               const res = await fetch(`${API_URL}/blogs`, {
                    method: "PUT",
                    headers: {
                         "Authorization": `Bearer ${getAdminToken()}`
                    },
                    body: formData
               });
               if (res.ok) {
                    const result = await res.json();
                    const savedTemplates = result.authorTemplates || templatesPayload;
                    const uploadedTemplate = templatesToSave.find(({ avatar }) => isImageFile(avatar));
                    const savedUploadedTemplate = uploadedTemplate &&
                         savedTemplates.find(({ id }) => id === uploadedTemplate.id);
                    if (uploadedTemplate && !savedUploadedTemplate?.avatar) {
                         throw new Error("The server did not save the author image. Please try uploading it again.");
                    }
                    setAuthorTemplates(savedTemplates);
                    localStorage.setItem("admin_author_templates", JSON.stringify(savedTemplates));
                    showToast("Author templates saved successfully!", "success");
                    return true;
               }
               const error = await res.json();
               setAuthorTemplates(previousTemplates);
               showToast(error.error || "Failed to save author templates.", "error");
               return false;
          } catch (err) {
               console.error("Error saving author templates:", err);
               setAuthorTemplates(previousTemplates);
               showToast(err.message || "Failed to save author templates.", "error");
               return false;
          } finally {
               setSavingTemplates(false);
          }
     };

     const handleOpenCreateTpl = () => {
          setEditingTemplateId(null);
          setTplLabel("");
          setTplName("");
          setTplDesignation("");
          setTplBio("");
          setTplTwitter("");
          setTplLinkedin("");
          setTplAvatar(null);
          setShowTplForm(true);
     };

     const handleOpenEditTpl = (tpl) => {
          setEditingTemplateId(tpl.id);
          setTplLabel(tpl.label || tpl.name || "");
          setTplName(tpl.name || "");
          setTplDesignation(tpl.designation || "");
          setTplBio(tpl.bio || "");
          setTplTwitter(tpl.twitter || "");
          setTplLinkedin(tpl.linkedin || "");
          setTplAvatar(tpl.avatar || null);
          setShowTplForm(true);
     };

     const handleSaveTplForm = async (e) => {
          e.preventDefault();
          if (!tplName.trim()) {
               showToast("Author Name is required for template.", "error");
               return;
          }
          const newTplObj = {
               id: editingTemplateId || `tpl-${Date.now()}`,
               label: tplLabel.trim() || tplName.trim(),
               name: tplName.trim(),
               designation: tplDesignation.trim(),
               bio: tplBio.trim(),
               twitter: tplTwitter.trim(),
               linkedin: tplLinkedin.trim(),
               avatar: tplAvatar
          };

          let updatedList;
          if (editingTemplateId) {
               updatedList = authorTemplates.map(t => t.id === editingTemplateId ? newTplObj : t);
          } else {
               updatedList = [...authorTemplates, newTplObj];
          }
          if (await persistAuthorTemplates(updatedList)) setShowTplForm(false);
     };

     const handleDeleteTpl = async (tplId) => {
          if (!window.confirm("Are you sure you want to delete this author template?")) return;
          const updatedList = authorTemplates.filter(t => t.id !== tplId);
          await persistAuthorTemplates(updatedList);
     };

     const handleResetDefaultTpls = async () => {
          if (!window.confirm("Reset all templates back to 4 default templates?")) return;
          await persistAuthorTemplates(DEFAULT_AUTHOR_TEMPLATES);
     };

     const handleApplyTemplate = (tplId) => {
          setSelectedTemplateId(tplId);
          if (!tplId) return;
          const found = authorTemplates.find(t => t.id === tplId);
          if (found) {
               setAuthorName(found.name || '');
               setAuthorDesignation(found.designation || '');
               setAuthorBio(found.bio || '');
               setAuthorAvatar(found.avatar || null);
               setAuthorTwitter(found.twitter || '');
               setAuthorLinkedin(found.linkedin || '');
               showToast(`Author details pre-filled from "${found.label || found.name}"`, "success");
          }
     };

     const persistReviewerTemplates = async (templatesToSave) => {
          const previousTemplates = reviewerTemplates;
          setSavingReviewerTemplates(true);
          setReviewerTemplates(templatesToSave);
          try {
               const formData = new FormData();
               const templatesPayload = templatesToSave.map((template, index) => {
                    const { avatar, ...templateData } = template;
                    if (isImageFile(avatar)) {
                         formData.append(`templateReviewerAvatar_${index}`, avatar, avatar.name || "reviewer-avatar");
                         return { ...templateData, avatar: "" };
                    }
                    return { ...templateData, avatar: avatar || "" };
               });
               formData.append("data", JSON.stringify({ reviewerTemplates: templatesPayload }));
               const res = await fetch(`${API_URL}/blogs`, {
                    method: "PUT",
                    headers: {
                         "Authorization": `Bearer ${getAdminToken()}`
                    },
                    body: formData
               });
               if (res.ok) {
                    const result = await res.json();
                    const savedTemplates = result.reviewerTemplates || templatesPayload;
                    const uploadedTemplate = templatesToSave.find(({ avatar }) => isImageFile(avatar));
                    const savedUploadedTemplate = uploadedTemplate &&
                         savedTemplates.find(({ id }) => id === uploadedTemplate.id);
                    if (uploadedTemplate && !savedUploadedTemplate?.avatar) {
                         throw new Error("The server did not save the reviewer image. Please try uploading it again.");
                    }
                    setReviewerTemplates(savedTemplates);
                    localStorage.setItem("admin_reviewer_templates", JSON.stringify(savedTemplates));
                    showToast("Reviewer templates saved successfully!", "success");
                    return true;
               }
               const error = await res.json();
               setReviewerTemplates(previousTemplates);
               showToast(error.error || "Failed to save reviewer templates.", "error");
               return false;
          } catch (err) {
               console.error("Error saving reviewer templates:", err);
               setReviewerTemplates(previousTemplates);
               showToast(err.message || "Failed to save reviewer templates.", "error");
               return false;
          } finally {
               setSavingReviewerTemplates(false);
          }
     };

     const handleOpenCreateReviewerTpl = () => {
          setEditingReviewerTemplateId(null);
          setReviewerTplLabel("");
          setReviewerTplName("");
          setReviewerTplDesignation("");
          setReviewerTplBio("");
          setReviewerTplLinkedin("");
          setReviewerTplProfileLink("");
          setReviewerTplAvatar(null);
          setShowReviewerTplForm(true);
     };

     const handleOpenEditReviewerTpl = (tpl) => {
          setEditingReviewerTemplateId(tpl.id);
          setReviewerTplLabel(tpl.label || tpl.name || "");
          setReviewerTplName(tpl.name || "");
          setReviewerTplDesignation(tpl.designation || "");
          setReviewerTplBio(tpl.bio || "");
          setReviewerTplLinkedin(tpl.linkedin || "");
          setReviewerTplProfileLink(tpl.profileLink || "");
          setReviewerTplAvatar(tpl.avatar || null);
          setShowReviewerTplForm(true);
     };

     const handleSaveReviewerTplForm = async (e) => {
          e.preventDefault();
          if (!reviewerTplName.trim()) {
               showToast("Reviewer Name is required for template.", "error");
               return;
          }
          const newTplObj = {
               id: editingReviewerTemplateId || `rev-tpl-${Date.now()}`,
               label: reviewerTplLabel.trim() || reviewerTplName.trim(),
               name: reviewerTplName.trim(),
               designation: reviewerTplDesignation.trim(),
               bio: reviewerTplBio.trim(),
               linkedin: reviewerTplLinkedin.trim(),
               profileLink: reviewerTplProfileLink.trim(),
               avatar: reviewerTplAvatar
          };

          let updatedList;
          if (editingReviewerTemplateId) {
               updatedList = reviewerTemplates.map(t => t.id === editingReviewerTemplateId ? newTplObj : t);
          } else {
               updatedList = [...reviewerTemplates, newTplObj];
          }
          if (await persistReviewerTemplates(updatedList)) setShowReviewerTplForm(false);
     };

     const handleDeleteReviewerTpl = async (tplId) => {
          if (!window.confirm("Are you sure you want to delete this reviewer template?")) return;
          const updatedList = reviewerTemplates.filter(t => t.id !== tplId);
          await persistReviewerTemplates(updatedList);
     };

     const handleClearReviewer = () => {
          setReviewerAssigned(false);
          setSelectedReviewerTemplateId('');
          setReviewerName('');
          setReviewerDesignation('');
          setReviewerBio('');
          setReviewerLinkedin('');
          setReviewerProfileLink('');
          setReviewerAvatar(null);
     };

     const handleApplyReviewerTemplate = (tplId) => {
          setSelectedReviewerTemplateId(tplId);
          if (!tplId) return;
          const found = reviewerTemplates.find(t => t.id === tplId);
          if (found) {
               setReviewerAssigned(true);
               setReviewerName(found.name || '');
               setReviewerDesignation(found.designation || '');
               setReviewerBio(found.bio || '');
               setReviewerLinkedin(found.linkedin || '');
               setReviewerProfileLink(found.profileLink || '');
               setReviewerAvatar(found.avatar || null);
               showToast(`Reviewer assigned from "${found.label || found.name}"`, "success");
          }
     };

     const saveBlogPageTitles = async () => {
          try {
               setSavingTitles(true);
               const formData = new FormData();
               const heroPayload = {
                    starttitle: heroStarttitle,
                    endtitle: heroEndtitle,
                    image: (heroImage && heroImage instanceof File)
                         ? ""
                         : (typeof heroImage === "string" ? heroImage : ""),
                    heroImage: (heroImage && heroImage instanceof File)
                         ? ""
                         : (typeof heroImage === "string" ? heroImage : ""),
                    alt: heroAlt || ""
               };

               formData.append("data", JSON.stringify({
                    hero: heroPayload,
                    featuredblogs: {
                         starttitle: featuredStarttitle,
                         endtitle: featuredEndtitle
                    }
               }));

               if (heroImage && heroImage instanceof File) {
                    formData.append("pageHeroImage", heroImage);
               }

               const res = await fetch(`${API_URL}/blogs`, {
                    method: "PUT",
                    headers: {
                         "Authorization": `Bearer ${getAdminToken()}`
                    },
                    body: formData
               });
               if (res.ok) {
                    showToast("Blog page configuration saved successfully!", "success");
                    fetchBlogs();
               } else {
                    showToast("Failed to save blog page configuration.", "error");
               }
          } catch (err) {
               console.error("Error saving blog page configuration:", err);
               showToast("Server error occurred.", "error");
          } finally {
               setSavingTitles(false);
          }
     };

     const openUpload = () => {
          setEditItem(null);
          setTitle("");
          setAlt("");
          setDate("");
          setRead("");
          setContent("");
          setKeyTakeaways([]);
          setImage(null);
          setSeoTitle("");
          setSeoDescription("");
          setSlug("");
          setFeatured(false);
          setFaqTitle("");
          setFaqStartheading("");
          setFaqMidheading("");
          setFaqEndheading("");
          setFaqDescription("");
          setFaqItems([]);
          setAuthorName('');
          setAuthorDesignation('');
          setAuthorBio('');
          setAuthorAvatar(null);
          setAuthorTwitter('');
          setAuthorLinkedin('');
          setAuthorUpdatedDate('');
          setReviewerName('');
          setReviewerDesignation('');
          setReviewerBio('');
          setReviewerLinkedin('');
          setReviewerProfileLink('');
          setReviewerAvatar(null);
          setReviewerAssigned(false);
          setSelectedReviewerTemplateId('');
          setActiveModalSection('all');
          setSchemas([]);
          setBlogHeroImage(null);
          setCategory("UI UX DESIGN");
          setBadge("✓");
          setHeroStartHeading("");
          setHeroMidHeading("");
          setOverview("");
          setButtonText("READ ARTICLE");
          setSelectedTemplateId("");
          setShowModal(true);
     };

     const openEdit = (blog) => {
          setEditItem(blog);
          setTitle(blog.title || "");
          setAlt(blog.alt || "");
          setDate(blog.date || "");
          setRead(blog.read || "");
          
          // Content is stored as array of { data: string }
          const joinedContent = blog.content ? blog.content.map(c => c.data).join("") : "";
          setContent(joinedContent);
          setKeyTakeaways(Array.isArray(blog.keyTakeaways) ? blog.keyTakeaways : []);
          
          setImage(null);
          setSeoTitle(blog.seotitle || "");
          setSeoDescription(blog.seodescription || "");
          setSlug(blog.slug || "");
          setFeatured(blog.featured || false);
          setSchemas(blog.schemas || []);
          
          const blogFaq = blog.faq || {};
          if (Array.isArray(blogFaq)) {
               setFaqItems(blogFaq);
               setFaqTitle("");
               setFaqStartheading("");
               setFaqMidheading("");
               setFaqEndheading("");
               setFaqDescription("");
          } else {
               setFaqTitle(blogFaq.title || "");
               setFaqStartheading(blogFaq.startheading || "");
               setFaqMidheading(blogFaq.midheading || "");
               setFaqEndheading(blogFaq.endheading || "");
               setFaqDescription(blogFaq.description || "");
               setFaqItems(blogFaq.items || []);
          }

          const blogAuthor = blog.author || {};
          setAuthorName(blogAuthor.name || '');
          setAuthorDesignation(blogAuthor.designation || '');
          setAuthorBio(blogAuthor.bio || '');
          setAuthorAvatar(blogAuthor.avatar || null);
          setAuthorTwitter(blogAuthor.twitter || '');
          setAuthorLinkedin(blogAuthor.linkedin || '');
          setAuthorUpdatedDate(blogAuthor.updatedDate || '');

          const blogReviewer = blog.reviewer || blog.reviewedBy || {};
          setReviewerName(blogReviewer.name || '');
          setReviewerDesignation(blogReviewer.designation || '');
          setReviewerBio(blogReviewer.bio || '');
          setReviewerLinkedin(blogReviewer.linkedin || '');
          setReviewerProfileLink(blogReviewer.profileLink || '');
          setReviewerAvatar(blogReviewer.avatar || null);
          setReviewerAssigned(Boolean(blogReviewer.name && blogReviewer.name.trim()));
          setSelectedReviewerTemplateId('');
          setActiveModalSection('all');
          setBlogHeroImage(blog.heroImage || null);
          setCategory(blog.category || "UI UX DESIGN");
          setBadge(blog.badge || "✓");
          setHeroStartHeading(blog.heroStartHeading || "");
          setHeroMidHeading(blog.heroMidHeading || "");
          setOverview(blog.overview || "");
          setButtonText(blog.buttonText || "READ ARTICLE");
          setSelectedTemplateId("");
          setShowModal(true);
     };

     const saveBlog = async () => {
          setUploading(true);
          const formData = new FormData();

          formData.append("title", title);
          formData.append("alt", alt);
          formData.append("date", date);
          formData.append("read", read);
          formData.append("slug", slug);
          formData.append("seotitle", seotitle);
          formData.append("seodescription", seodescription);
          formData.append("featured", featured);

          // Wrap html content in schema's format: content: [{ data: content }]
          const contentArray = [{ data: content }];
          formData.append("content", JSON.stringify(contentArray));
          const cleanedTakeaways = keyTakeaways.map((item) => String(item || "").trim()).filter(Boolean);
          formData.append("keyTakeaways", JSON.stringify(cleanedTakeaways));
          const faqPayload = {
               title: faqTitle,
               startheading: faqStartheading,
               midheading: faqMidheading,
               endheading: faqEndheading,
               description: faqDescription,
               items: faqItems
          };
          formData.append("faq", JSON.stringify(faqPayload));

          const authorPayload = {
               name: authorName,
               designation: authorDesignation,
               bio: authorBio,
               avatar: typeof authorAvatar === "string" ? authorAvatar : "",
               twitter: authorTwitter,
               linkedin: authorLinkedin,
               updatedDate: authorUpdatedDate
          };
          formData.append('author', JSON.stringify(authorPayload));

          const hasValidReviewer = reviewerAssigned && Boolean(reviewerName.trim());
          const reviewerPayload = hasValidReviewer
               ? {
                    name: reviewerName.trim(),
                    designation: reviewerDesignation.trim(),
                    bio: reviewerBio.trim(),
                    linkedin: reviewerLinkedin.trim(),
                    profileLink: reviewerProfileLink.trim(),
                    avatar: typeof reviewerAvatar === "string" ? reviewerAvatar : ""
               }
               : {
                    name: "",
                    designation: "",
                    bio: "",
                    linkedin: "",
                    profileLink: "",
                    avatar: ""
               };
          formData.append('reviewer', JSON.stringify(reviewerPayload));
          formData.append('schemas', JSON.stringify(schemas));

          if (image) formData.append("image", image);
          if (blogHeroImage instanceof File) {
               formData.append("heroImage", blogHeroImage);
          } else if (typeof blogHeroImage === "string") {
               formData.append("heroImageUrl", blogHeroImage);
          }
          formData.append("category", category);
          formData.append("badge", badge);
          formData.append("heroStartHeading", heroStartHeading);
          formData.append("heroMidHeading", heroMidHeading);
          formData.append("overview", overview);
          formData.append("buttonText", buttonText);
          if (isImageFile(authorAvatar)) {
               formData.append("authorAvatar", authorAvatar, authorAvatar.name || "author-avatar");
          }
          if (hasValidReviewer && isImageFile(reviewerAvatar)) {
               formData.append("reviewerAvatar", reviewerAvatar, reviewerAvatar.name || "reviewer-avatar");
          }

          try {
               let res;
               if (editItem) {
                    res = await fetch(`${API_URL}/blogs/${editItem.slug || editItem._id}`, {
                         method: "PUT",
                         headers: {
                              "Authorization": `Bearer ${getAdminToken()}`
                         },
                         body: formData
                    });
               } else {
                    res = await fetch(`${API_URL}/blogs`, {
                         method: "POST",
                         headers: {
                              "Authorization": `Bearer ${getAdminToken()}`
                         },
                         body: formData
                    });
               }
               if (res.ok) {
                    const savedBlog = await res.json();
                    if (authorAvatar && !savedBlog?.author?.avatar) {
                         showToast("Blog saved, but author image was not returned by the server. Please try again.", "error");
                         return;
                    }
                    setShowModal(false);
                    fetchBlogs();
               } else {
                    const errData = await res.json();
                    showToast(errData.error || "Failed to save blog.", "error");
               }
          } catch (err) {
               console.error("Error saving blog:", err);
               showToast("Server error occurred.", "error");
          } finally {
               setUploading(false);
          }
     };

     const deleteBlogItem = async (blog) => {
          if (!window.confirm(`Are you sure you want to delete "${blog.title}"?`)) return;
          try {
               const res = await fetch(`${API_URL}/blogs/${blog.slug || blog._id}`, {
                    method: "DELETE"
               });
               if (res.ok) {
                    fetchBlogs();
               } else {
                    showToast("Failed to delete blog.", "error");
               }
          } catch (err) {
               console.error("Error deleting blog:", err);
               showToast("Server error occurred.", "error");
          }
     };

     const inputClass = "w-full px-4 py-2.5 rounded-xl border border-gray-200 bg-gray-50 text-sm text-gray-800 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-orange-500/20 focus:border-orange-500 focus:bg-white transition-all duration-200";
     const labelClass = "block text-xs font-bold text-gray-400 uppercase tracking-wider mb-1.5";

     return (
          <div className="min-h-screen bg-gray-50/50 pb-12 font-sans">
               <Breadcrumb />

               <div className="max-w-7xl mx-auto px-6 lg:px-10">
                    {/* Header */}
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
                         <div>
                              <h1 className="text-2xl font-bold text-gray-900 tracking-tight">
                                   Blog Manager
                              </h1>
                              <p className="text-gray-500 text-sm mt-1">
                                   Publish and edit educational blogs and news items.
                              </p>
                         </div>

                         <div className="flex items-center gap-3 shrink-0 flex-wrap sm:flex-nowrap">
                              <button
                                   onClick={() => setShowTemplatesModal(true)}
                                   className="inline-flex items-center gap-2 bg-white hover:bg-orange-50/60 border border-orange-200/80 text-orange-600 hover:text-orange-700 text-sm font-semibold px-4 py-2.5 rounded-xl shadow-xs transition-all duration-200 hover:-translate-y-0.5 cursor-pointer"
                              >
                                   <HiOutlineUserGroup className="w-4.5 h-4.5 text-orange-500" />
                                   <span>Author Templates</span>
                                   <span className="bg-orange-500 text-white text-[11px] px-2 py-0.5 rounded-full font-bold">
                                        {authorTemplates.length}
                                   </span>
                              </button>

                              <button
                                   onClick={() => setShowReviewerTemplatesModal(true)}
                                   className="inline-flex items-center gap-2 bg-white hover:bg-orange-50/60 border border-orange-200/80 text-orange-600 hover:text-orange-700 text-sm font-semibold px-4 py-2.5 rounded-xl shadow-xs transition-all duration-200 hover:-translate-y-0.5 cursor-pointer"
                              >
                                   <HiOutlineUserGroup className="w-4.5 h-4.5 text-orange-500" />
                                   <span>Reviewer Templates</span>
                                   <span className="bg-orange-500 text-white text-[11px] px-2 py-0.5 rounded-full font-bold">
                                        {reviewerTemplates.length}
                                   </span>
                              </button>

                              <button
                                   onClick={openUpload}
                                   className="inline-flex items-center gap-2 bg-orange-500 hover:bg-orange-600 text-white text-sm font-semibold px-5 py-2.5 rounded-xl shadow-md shadow-orange-200 transition-all duration-200 hover:-translate-y-0.5 cursor-pointer shrink-0"
                              >
                                   <HiOutlinePlus className="w-4 h-4 text-white" />
                                   <span>Upload Blog</span>
                              </button>
                         </div>
                    </div>

                    {/* Blog Page Configuration Card */}
                    <div className="bg-white rounded-2xl p-6 shadow-md shadow-gray-200/50 mb-8">
                         <h2 className="text-base font-bold text-gray-900 border-b border-gray-100 pb-3 mb-4 font-sans">Blog Page Configuration & Hero Graphic</h2>
                         <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                              <div className="space-y-1.5">
                                   <label className={labelClass}>Hero Start Title</label>
                                   <input
                                        value={heroStarttitle}
                                        onChange={(e) => setHeroStarttitle(e.target.value)}
                                        placeholder="e.g. Our Latest"
                                        className={inputClass}
                                   />
                              </div>
                              <div className="space-y-1.5">
                                   <label className={labelClass}>Hero End Title</label>
                                   <input
                                        value={heroEndtitle}
                                        onChange={(e) => setHeroEndtitle(e.target.value)}
                                        placeholder="e.g. Blogs"
                                        className={inputClass}
                                   />
                              </div>

                              {/* Hero Right Graphic Uploader */}
                              <div className="space-y-1.5 md:col-span-2">
                                   <div className="flex items-center justify-between">
                                        <label className={labelClass}>Hero Right Graphic (Illustration / Banner Graphic)</label>
                                        {heroImage && (
                                             <span className="text-[11px] font-semibold text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded-md border border-emerald-200">
                                                  Custom Graphic Selected
                                             </span>
                                        )}
                                   </div>
                                   <ImageUploader
                                        setImage={setHeroImage}
                                        initialImage={typeof heroImage === "string" ? heroImage : null}
                                   />
                                   <p className="text-[11px] text-gray-400 mt-1">
                                        Upload right-side graphic illustration for the Blogs page hero (PNG with transparent background recommended).
                                   </p>
                              </div>

                              <div className="space-y-1.5 md:col-span-2">
                                   <label className={labelClass}>Hero Graphic Image URL / Path (Alternative to upload)</label>
                                   <input
                                        value={typeof heroImage === "string" ? heroImage : ""}
                                        onChange={(e) => setHeroImage(e.target.value)}
                                        placeholder="e.g. /images/blogs-hero-graphic.png or https://res.cloudinary.com/..."
                                        className={inputClass}
                                   />
                              </div>

                              <div className="space-y-1.5 md:col-span-2">
                                   <label className={labelClass}>Hero Graphic Alt Text</label>
                                   <input
                                        value={heroAlt}
                                        onChange={(e) => setHeroAlt(e.target.value)}
                                        placeholder="e.g. Our Latest Blogs Graphic"
                                        className={inputClass}
                                   />
                              </div>

                              <div className="space-y-1.5">
                                   <label className={labelClass}>Featured Start Title</label>
                                   <input
                                        value={featuredStarttitle}
                                        onChange={(e) => setFeaturedStarttitle(e.target.value)}
                                        placeholder="e.g. Featured"
                                        className={inputClass}
                                   />
                              </div>
                              <div className="space-y-1.5">
                                   <label className={labelClass}>Featured End Title</label>
                                   <input
                                        value={featuredEndtitle}
                                        onChange={(e) => setFeaturedEndtitle(e.target.value)}
                                        placeholder="e.g. Stories"
                                        className={inputClass}
                                   />
                              </div>
                         </div>
                         <div className="mt-4 flex justify-end">
                              <button
                                   onClick={saveBlogPageTitles}
                                   disabled={savingTitles}
                                   className="bg-orange-500 hover:bg-orange-600 disabled:bg-orange-300 text-white text-xs font-bold px-5 py-2.5 rounded-xl shadow-md transition-all duration-200 cursor-pointer disabled:cursor-not-allowed"
                              >
                                   {savingTitles ? "Saving..." : "Save Blog Configuration"}
                              </button>
                         </div>
                    </div>

                    {/* Blog Card Grid */}
                    {blogs.length === 0 ? (
                         <div className="flex flex-col items-center justify-center py-24 bg-white rounded-2xl p-6 shadow-md shadow-gray-200/40 text-center">
                              <div className="w-14 h-14 bg-gray-50 rounded-2xl shadow-sm shadow-gray-150/40 flex items-center justify-center text-gray-400 mb-4">
                                   <HiOutlineBookOpen className="w-6 h-6" />
                              </div>
                              <p className="text-gray-900 text-base font-semibold">No blogs found</p>
                              <p className="text-gray-400 text-xs mt-1">Click "Upload Blog" to add your first article</p>
                         </div>
                    ) : (
                         <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-8">
                              {blogs.map(blog => (
                                   <div
                                        key={blog._id}
                                        className="bg-white rounded-2xl shadow-md shadow-gray-200/40 overflow-hidden hover:shadow-md transition-all duration-200 group flex flex-col justify-between"
                                   >
                                        <div className="relative overflow-hidden aspect-16/10">
                                             <img
                                                  src={blog.image}
                                                  className="w-full h-full object-cover group-hover:scale-103 transition-transform duration-300"
                                                  alt={blog.title}
                                             />
                                             {blog.read && (
                                                  <span className="absolute top-3 left-3 bg-white/95 backdrop-blur-sm text-orange-600 text-[10px] font-bold px-2.5 py-1 rounded-full border border-orange-100 uppercase tracking-wider shadow-sm flex items-center gap-1">
                                                       <HiOutlineClock className="w-3 h-3" />
                                                       {blog.read}
                                                  </span>
                                             )}
                                             {blog.featured && (
                                                  <span className="absolute top-3 right-3 bg-orange-500 text-white text-[10px] font-bold px-2.5 py-1 rounded-full uppercase tracking-wider shadow-sm">
                                                       Featured
                                                  </span>
                                             )}
                                        </div>

                                        <div className="p-5 flex-1 flex flex-col justify-between space-y-4">
                                             <div className="space-y-2">
                                                  <h2 className="font-bold text-gray-900 text-base leading-snug line-clamp-2" title={blog.title}>
                                                       {blog.title}
                                                  </h2>
                                                  <p className="text-xs text-gray-400 line-clamp-3 leading-normal">
                                                       {blog.seodescription}
                                                  </p>
                                             </div>

                                             <div className="flex items-center justify-between text-[11px] text-gray-400 border-y border-gray-100 py-3 mt-auto">
                                                  <span className="font-semibold text-gray-500">
                                                       Slug: {blog.slug}
                                                  </span>
                                                  <span className="flex items-center gap-1">
                                                       <HiOutlineCalendar className="w-3.5 h-3.5 text-gray-300" />
                                                       <span>{blog.date}</span>
                                                  </span>
                                             </div>

                                             <div className="flex items-center justify-between text-[11px]">
                                                  <span className="text-gray-400 font-medium">Reviewer:</span>
                                                  {(blog.reviewer?.name || blog.reviewedBy?.name) ? (
                                                       <span className="font-semibold text-emerald-700 bg-emerald-50 border border-emerald-200/70 px-2 py-0.5 rounded-full truncate max-w-44">
                                                            {blog.reviewer?.name || blog.reviewedBy?.name}
                                                       </span>
                                                  ) : (
                                                       <span className="font-medium text-gray-400 bg-gray-100 px-2 py-0.5 rounded-full">
                                                            Not Assigned
                                                       </span>
                                                  )}
                                             </div>

                                             <div className="flex gap-2.5 pt-2">
                                                  <button
                                                       onClick={() => openEdit(blog)}
                                                       className="flex-1 flex items-center justify-center gap-1.5 bg-orange-550/10 hover:bg-orange-500/20 text-orange-600 text-xs font-bold py-2.5 rounded-xl transition-colors duration-200 cursor-pointer"
                                                  >
                                                       Edit
                                                  </button>
                                                  <button
                                                       onClick={() => deleteBlogItem(blog)}
                                                       className="flex-1 flex items-center justify-center gap-1.5 bg-red-50 hover:bg-red-100 text-red-500 text-xs font-bold py-2.5 rounded-xl transition-colors duration-200 cursor-pointer"
                                                  >
                                                       Delete
                                                  </button>
                                             </div>
                                        </div>
                                   </div>
                              ))}
                         </div>
                    )}
               </div>

               {/* Add / Edit Blog Post Modal */}
               {showModal && (
                    <div className="fixed inset-0 bg-black/50 backdrop-blur-xs flex items-center justify-center z-50 p-3 sm:p-5">
                         <div className="bg-gray-50 w-full max-w-4xl rounded-2xl shadow-2xl border border-gray-200 max-h-[92vh] flex flex-col overflow-hidden">
                              {/* Modal Header */}
                              <div className="bg-white border-b border-gray-200/80 px-6 sm:px-7 pt-5 pb-3.5 shrink-0">
                                   <div className="flex items-start justify-between gap-4">
                                        <div>
                                             <h2 className="text-lg font-bold text-gray-900 tracking-tight">
                                                  {editItem ? "Edit Blog Post" : "Upload Blog Post"}
                                             </h2>
                                             <p className="text-xs text-gray-500 mt-0.5">
                                                  Organized by section — jump directly to any group or edit all fields in one view.
                                             </p>
                                        </div>
                                        <button
                                             type="button"
                                             onClick={() => setShowModal(false)}
                                             className="w-8 h-8 flex items-center justify-center rounded-full bg-gray-100 hover:bg-gray-200 text-gray-500 transition-colors cursor-pointer shrink-0"
                                        >
                                             ✕
                                        </button>
                                   </div>

                                   {/* Clean Section Filter Pills */}
                                   <div className="flex items-center gap-2 overflow-x-auto pt-3.5 pb-0.5">
                                        {[
                                             { id: "all", label: "All Sections" },
                                             { id: "basic", label: "Basic & Hero" },
                                             { id: "content", label: "Media, Takeaways & Content" },
                                             { id: "author", label: "Author & Reviewer" },
                                             { id: "seo", label: "SEO, Schema & FAQs" }
                                        ].map((tab) => (
                                             <button
                                                  key={tab.id}
                                                  type="button"
                                                  onClick={() => setActiveModalSection(tab.id)}
                                                  className={`px-3.5 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap transition-all cursor-pointer ${
                                                       activeModalSection === tab.id
                                                            ? "bg-orange-500 text-white shadow-xs"
                                                            : "bg-gray-100 text-gray-600 hover:bg-gray-200/70 hover:text-gray-900"
                                                  }`}
                                             >
                                                  {tab.label}
                                             </button>
                                        ))}
                                   </div>
                              </div>

                              {/* Modal Content */}
                              <div className="px-5 sm:px-7 py-6 space-y-6 overflow-y-auto flex-1">

                                   {/* 1. BASIC INFO & HERO */}
                                   {(activeModalSection === "all" || activeModalSection === "basic") && (
                                        <div className="bg-white rounded-2xl border border-gray-200/80 p-5 sm:p-6 shadow-xs space-y-5">
                                             <div className="flex items-center gap-2.5 border-b border-gray-100 pb-3">
                                                  <span className="w-7 h-7 rounded-lg bg-orange-50 text-orange-600 flex items-center justify-center">
                                                       <HiOutlineDocumentText className="w-4 h-4" />
                                                  </span>
                                                  <div>
                                                       <h3 className="text-sm font-bold text-gray-900">Basic Details & Hero</h3>
                                                       <p className="text-[11px] text-gray-400">Title, publishing info, slug, and hero banner styling</p>
                                                  </div>
                                             </div>

                                             <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                                  <div className="space-y-1.5">
                                                       <label className={labelClass}>Blog Title *</label>
                                                       <input
                                                            value={title}
                                                            onChange={(e) => setTitle(e.target.value)}
                                                            placeholder="e.g. Master UX Design in 30 Days"
                                                            className={inputClass}
                                                            required
                                                       />
                                                  </div>
                                                  <div className="space-y-1.5">
                                                       <label className={labelClass}>URL Slug / Path</label>
                                                       <input
                                                            value={slug}
                                                            onChange={(e) => setSlug(e.target.value)}
                                                            placeholder="e.g. master-ux-design"
                                                            className={inputClass}
                                                       />
                                                  </div>
                                                  <div className="space-y-1.5">
                                                       <label className={labelClass}>Publish Date</label>
                                                       <input
                                                            type="text"
                                                            value={date}
                                                            placeholder="e.g. June 19, 2026"
                                                            onChange={(e) => setDate(e.target.value)}
                                                            className={inputClass}
                                                            required
                                                       />
                                                  </div>
                                                  <div className="space-y-1.5">
                                                       <label className={labelClass}>Reading Time</label>
                                                       <input
                                                            value={read}
                                                            onChange={(e) => setRead(e.target.value)}
                                                            placeholder="e.g. 5 min read"
                                                            className={inputClass}
                                                            required
                                                       />
                                                  </div>
                                                  <div className="space-y-1.5">
                                                       <label className={labelClass}>Blog Category / Tag</label>
                                                       <input
                                                            value={category}
                                                            onChange={(e) => setCategory(e.target.value)}
                                                            placeholder="e.g. UI UX DESIGN or ARTICLE"
                                                            className={inputClass}
                                                       />
                                                  </div>
                                                  <div className="space-y-1.5">
                                                       <label className={labelClass}>Badge Icon / Symbol</label>
                                                       <input
                                                            value={badge}
                                                            onChange={(e) => setBadge(e.target.value)}
                                                            placeholder="e.g. ✓ or ★"
                                                            className={inputClass}
                                                       />
                                                  </div>
                                             </div>

                                             <label
                                                  htmlFor="featured-checkbox"
                                                  className="flex items-center gap-2.5 p-3.5 rounded-xl bg-gray-50 border border-gray-200/80 cursor-pointer select-none hover:bg-orange-50/40 transition-colors"
                                             >
                                                  <input
                                                       type="checkbox"
                                                       id="featured-checkbox"
                                                       checked={featured}
                                                       onChange={(e) => setFeatured(e.target.checked)}
                                                       className="w-4 h-4 text-orange-500 border-gray-300 rounded focus:ring-orange-500 cursor-pointer"
                                                  />
                                                  <span className="text-xs font-semibold text-gray-700">
                                                       Mark as Featured Blog (shows in the Featured Blogs section)
                                                  </span>
                                             </label>

                                             {/* Hero Customization Sub-block */}
                                             <div className="pt-2 border-t border-gray-100 space-y-4">
                                                  <p className="text-[11px] font-bold text-gray-500 uppercase tracking-wider">Hero Headings & Right Graphic (Optional)</p>

                                                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                                       <div className="space-y-1.5">
                                                            <label className={labelClass}>Hero Start Heading (White)</label>
                                                            <input
                                                                 value={heroStartHeading}
                                                                 onChange={(e) => setHeroStartHeading(e.target.value)}
                                                                 placeholder="Optional: Line 1 white heading"
                                                                 className={inputClass}
                                                            />
                                                       </div>
                                                       <div className="space-y-1.5">
                                                            <label className={labelClass}>Hero Mid Heading (Yellow)</label>
                                                            <input
                                                                 value={heroMidHeading}
                                                                 onChange={(e) => setHeroMidHeading(e.target.value)}
                                                                 placeholder="Optional: Line 2 yellow heading"
                                                                 className={inputClass}
                                                            />
                                                       </div>
                                                       <div className="space-y-1.5">
                                                            <label className={labelClass}>Hero Overview / Summary</label>
                                                            <input
                                                                 value={overview}
                                                                 onChange={(e) => setOverview(e.target.value)}
                                                                 placeholder="Brief summary under hero title"
                                                                 className={inputClass}
                                                            />
                                                       </div>
                                                       <div className="space-y-1.5">
                                                            <label className={labelClass}>Hero Button Text</label>
                                                            <input
                                                                 value={buttonText}
                                                                 onChange={(e) => setButtonText(e.target.value)}
                                                                 placeholder="e.g. READ ARTICLE"
                                                                 className={inputClass}
                                                            />
                                                       </div>
                                                  </div>

                                                  <div className="space-y-1.5">
                                                       <div className="flex items-center justify-between">
                                                            <label className={labelClass}>Hero Right Graphic / Illustration</label>
                                                            <span className="text-[10px] font-semibold text-gray-400">3D icon or article illustration</span>
                                                       </div>
                                                       <ImageUploader
                                                            setImage={setBlogHeroImage}
                                                            initialImage={typeof blogHeroImage === "string" ? blogHeroImage : (typeof editItem?.heroImage === "string" ? editItem.heroImage : null)}
                                                       />
                                                  </div>
                                             </div>
                                        </div>
                                   )}

                                   {/* 2. MEDIA & ARTICLE CONTENT */}
                                   {(activeModalSection === "all" || activeModalSection === "content") && (
                                        <div className="bg-white rounded-2xl border border-gray-200/80 p-5 sm:p-6 shadow-xs space-y-5">
                                             <div className="flex items-center gap-2.5 border-b border-gray-100 pb-3">
                                                  <span className="w-7 h-7 rounded-lg bg-orange-50 text-orange-600 flex items-center justify-center">
                                                       <HiOutlinePhotograph className="w-4 h-4" />
                                                  </span>
                                                  <div>
                                                       <h3 className="text-sm font-bold text-gray-900">Cover Image & Article Content</h3>
                                                       <p className="text-[11px] text-gray-400">Recommended cover ratio 900 × 600 px (3:2) and full article body</p>
                                                  </div>
                                             </div>

                                             <div className="grid grid-cols-1 gap-4">
                                                  <div className="space-y-1.5">
                                                       <div className="flex items-center justify-between">
                                                            <label className={labelClass}>Cover Image</label>
                                                            <span className="text-[10px] font-semibold text-orange-600 bg-orange-50 px-2 py-0.5 rounded-md">900 × 600 px (3:2)</span>
                                                       </div>
                                                       <ImageUploader setImage={setImage} initialImage={editItem?.image} />
                                                  </div>
                                                  <div className="space-y-1.5">
                                                       <label className={labelClass}>Cover Image Alt Text</label>
                                                       <input
                                                            value={alt}
                                                            onChange={(e) => setAlt(e.target.value)}
                                                            placeholder="e.g. Person studying interface design mockup"
                                                            className={inputClass}
                                                       />
                                                  </div>
                                                  <div className="space-y-3 pt-3 border-t border-gray-100">
                                                       <div className="flex flex-wrap items-center justify-between gap-2">
                                                            <div>
                                                                 <label className={labelClass}>Key Takeaways (Summary Box)</label>
                                                                 <p className="text-[11px] text-gray-400">
                                                                      Add 3–6 short bullet points shown after the blog introduction. Tip: Use &quot;Lead Title: details&quot; to auto-bold the lead-in.
                                                                 </p>
                                                            </div>
                                                            <span className="text-[11px] font-semibold text-orange-600 bg-orange-50 px-2.5 py-0.5 rounded-full border border-orange-100">
                                                                 {keyTakeaways.filter((t) => String(t || "").trim()).length} / 6 Points
                                                            </span>
                                                       </div>

                                                       <div className="space-y-2.5">
                                                            {keyTakeaways.map((point, index) => (
                                                                 <div key={index} className="flex items-start gap-2.5">
                                                                      <span className="mt-2.5 text-xs font-bold text-gray-400 w-5 text-center shrink-0">
                                                                           {index + 1}.
                                                                      </span>
                                                                      <textarea
                                                                           value={point}
                                                                           onChange={(e) => {
                                                                                const val = e.target.value;
                                                                                setKeyTakeaways((prev) => prev.map((item, i) => (i === index ? val : item)));
                                                                           }}
                                                                           placeholder="e.g. Clear visual hierarchy: Group related actions so learners scan faster."
                                                                           rows={2}
                                                                           className={inputClass}
                                                                      />
                                                                      <button
                                                                           type="button"
                                                                           onClick={() => setKeyTakeaways((prev) => prev.filter((_, i) => i !== index))}
                                                                           className="mt-1.5 w-8 h-8 flex items-center justify-center rounded-xl bg-red-50 hover:bg-red-100 text-red-500 transition-colors cursor-pointer shrink-0"
                                                                           title="Remove Takeaway"
                                                                      >
                                                                           <HiOutlineTrash className="w-4 h-4" />
                                                                      </button>
                                                                 </div>
                                                            ))}

                                                            {keyTakeaways.length < 6 ? (
                                                                 <button
                                                                      type="button"
                                                                      onClick={() => setKeyTakeaways((prev) => [...prev, ""])}
                                                                      className="w-full py-2.5 border-2 border-dashed border-gray-300 rounded-xl text-gray-500 hover:text-orange-500 hover:border-orange-500 transition-all font-semibold text-xs flex items-center justify-center gap-1.5 cursor-pointer bg-gray-50/50 hover:bg-white"
                                                                 >
                                                                      <HiOutlinePlus className="w-4 h-4" />
                                                                      Add Key Takeaway Point
                                                                 </button>
                                                            ) : (
                                                                 <p className="text-[11px] font-medium text-amber-600 bg-amber-50 px-3 py-2 rounded-xl border border-amber-200/80">
                                                                      Maximum 6 Key Takeaways reached (recommended 3–6 bullet points).
                                                                 </p>
                                                            )}
                                                       </div>
                                                  </div>

                                                  <div className="space-y-1.5 pt-3 border-t border-gray-100">
                                                       <label className={labelClass}>Article Content</label>
                                                       <div className="rounded-xl overflow-hidden border border-gray-200 bg-white">
                                                            <Editor value={content} onChange={setContent} />
                                                       </div>
                                                  </div>
                                             </div>
                                        </div>
                                   )}

                                   {/* 3. AUTHOR & REVIEWED BY (Reviewed By directly below Author) */}
                                   {(activeModalSection === "all" || activeModalSection === "author") && (
                                        <div className="space-y-5">
                                             {/* Author Information Card */}
                                             <div className="bg-white rounded-2xl border border-gray-200/80 p-5 sm:p-6 shadow-xs space-y-4">
                                                  <div className="flex flex-wrap items-center justify-between gap-2 border-b border-gray-100 pb-3">
                                                       <div className="flex items-center gap-2.5">
                                                            <span className="w-7 h-7 rounded-lg bg-orange-50 text-orange-600 flex items-center justify-center">
                                                                 <HiOutlineUser className="w-4 h-4" />
                                                            </span>
                                                            <div>
                                                                 <h3 className="text-sm font-bold text-gray-900">Author Information</h3>
                                                                 <p className="text-[11px] text-gray-400">Displayed in the Written By & About the Author section</p>
                                                            </div>
                                                       </div>
                                                       <div className="flex items-center gap-2">
                                                            {authorTemplates.length > 0 && (
                                                                 <span className="text-[11px] text-orange-600 font-semibold bg-orange-50 px-2.5 py-0.5 rounded-full border border-orange-100">
                                                                      {authorTemplates.length} Templates
                                                                 </span>
                                                            )}
                                                            <button
                                                                 type="button"
                                                                 onClick={() => {
                                                                      setShowModal(false);
                                                                      setShowTemplatesModal(true);
                                                                 }}
                                                                 className="text-[11px] font-bold text-orange-600 hover:text-orange-700 underline cursor-pointer"
                                                            >
                                                                 Manage Templates
                                                            </button>
                                                       </div>
                                                  </div>

                                                  <div className="bg-orange-50/50 p-3.5 rounded-xl border border-orange-200/70 space-y-2">
                                                       <label className="text-[11px] font-bold text-orange-900 uppercase tracking-wider flex items-center gap-1.5">
                                                            <HiOutlineSparkles className="w-3.5 h-3.5 text-orange-500" />
                                                            Quick Fill from Author Template
                                                       </label>
                                                       <select
                                                            value={selectedTemplateId}
                                                            onChange={(e) => handleApplyTemplate(e.target.value)}
                                                            className="w-full px-3.5 py-2 rounded-xl border border-orange-200 bg-white text-xs font-semibold text-gray-800 focus:outline-none focus:ring-2 focus:ring-orange-500/20 focus:border-orange-500 cursor-pointer"
                                                       >
                                                            <option value="">-- Choose Author Template --</option>
                                                            {authorTemplates.map((tpl) => (
                                                                 <option key={tpl.id} value={tpl.id}>
                                                                      {tpl.label || tpl.name} ({tpl.designation || 'Author'})
                                                                 </option>
                                                            ))}
                                                       </select>
                                                  </div>

                                                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                                       <div className="space-y-1.5">
                                                            <label className={labelClass}>Author Name</label>
                                                            <input
                                                                 value={authorName}
                                                                 onChange={(e) => setAuthorName(e.target.value)}
                                                                 placeholder="e.g. Vipul Rajput"
                                                                 className={inputClass}
                                                            />
                                                       </div>
                                                       <div className="space-y-1.5">
                                                            <label className={labelClass}>Author Designation</label>
                                                            <input
                                                                 value={authorDesignation}
                                                                 onChange={(e) => setAuthorDesignation(e.target.value)}
                                                                 placeholder="e.g. SEO & AEO Expert"
                                                                 className={inputClass}
                                                            />
                                                       </div>
                                                       <div className="space-y-1.5 sm:col-span-2">
                                                            <label className={labelClass}>Author LinkedIn URL</label>
                                                            <input
                                                                 value={authorLinkedin}
                                                                 onChange={(e) => setAuthorLinkedin(e.target.value)}
                                                                 placeholder="https://www.linkedin.com/in/username"
                                                                 className={inputClass}
                                                            />
                                                       </div>
                                                       <div className="space-y-1.5 sm:col-span-2">
                                                            <label className={labelClass}>Author Bio</label>
                                                            <textarea
                                                                 value={authorBio}
                                                                 onChange={(e) => setAuthorBio(e.target.value)}
                                                                 placeholder="Short bio about the author..."
                                                                 rows={3}
                                                                 className={inputClass}
                                                            />
                                                       </div>
                                                       <div className="space-y-1.5 sm:col-span-2">
                                                            <label className={labelClass}>Author Image</label>
                                                            <ImageUploader setImage={setAuthorAvatar} initialImage={authorAvatar} />
                                                       </div>
                                                  </div>
                                             </div>

                                             {/* Reviewed By Information Card (Directly Below Author) */}
                                             <div className="bg-white rounded-2xl border border-gray-200/80 p-5 sm:p-6 shadow-xs space-y-4">
                                                  <div className="flex flex-wrap items-center justify-between gap-2 border-b border-gray-100 pb-3">
                                                       <div className="flex items-center gap-2.5">
                                                            <span className="w-7 h-7 rounded-lg bg-emerald-50 text-emerald-600 flex items-center justify-center">
                                                                 <HiOutlineShieldCheck className="w-4 h-4" />
                                                            </span>
                                                            <div>
                                                                 <div className="flex items-center gap-2">
                                                                      <h3 className="text-sm font-bold text-gray-900">Reviewed By Information</h3>
                                                                      <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full border ${
                                                                           reviewerAssigned && reviewerName.trim()
                                                                                ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                                                                                : "bg-gray-100 text-gray-500 border-gray-200"
                                                                      }`}>
                                                                           {reviewerAssigned && reviewerName.trim() ? "Assigned" : "No Reviewer"}
                                                                      </span>
                                                                 </div>
                                                                 <p className="text-[11px] text-gray-400">Assign an approved reviewer or leave unassigned to hide the card</p>
                                                            </div>
                                                       </div>
                                                       <div className="flex items-center gap-2.5">
                                                            <button
                                                                 type="button"
                                                                 onClick={() => {
                                                                      setShowModal(false);
                                                                      setShowReviewerTemplatesModal(true);
                                                                 }}
                                                                 className="text-[11px] font-bold text-emerald-700 hover:text-emerald-800 underline cursor-pointer"
                                                            >
                                                                 Manage Approved Reviewers
                                                            </button>
                                                            {reviewerAssigned && (
                                                                 <button
                                                                      type="button"
                                                                      onClick={handleClearReviewer}
                                                                      className="text-[11px] font-bold text-red-600 hover:text-red-700 bg-red-50 hover:bg-red-100 px-2.5 py-1 rounded-lg transition-colors cursor-pointer"
                                                                 >
                                                                      Remove Reviewer
                                                                 </button>
                                                            )}
                                                       </div>
                                                  </div>

                                                  <div className="bg-emerald-50/50 p-3.5 rounded-xl border border-emerald-200/70 space-y-2">
                                                       <label className="text-[11px] font-bold text-emerald-900 uppercase tracking-wider flex items-center gap-1.5">
                                                            <HiOutlineSparkles className="w-3.5 h-3.5 text-emerald-600" />
                                                            Assign Approved Reviewer from Saved Profiles
                                                       </label>
                                                       <select
                                                            value={selectedReviewerTemplateId}
                                                            onChange={(e) => handleApplyReviewerTemplate(e.target.value)}
                                                            className="w-full px-3.5 py-2 rounded-xl border border-emerald-200 bg-white text-xs font-semibold text-gray-800 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 cursor-pointer"
                                                       >
                                                            <option value="">-- Select Approved Reviewer ({reviewerTemplates.length} saved) --</option>
                                                            {reviewerTemplates.map((tpl) => (
                                                                 <option key={tpl.id} value={tpl.id}>
                                                                      {tpl.label || tpl.name}{tpl.designation ? ` (${tpl.designation})` : ""}
                                                                 </option>
                                                            ))}
                                                       </select>
                                                  </div>

                                                  {!reviewerAssigned ? (
                                                       <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-4 rounded-xl bg-gray-50 border border-dashed border-gray-300">
                                                            <p className="text-xs text-gray-500">
                                                                 No reviewer assigned to this blog. The Reviewed By card will remain hidden on the blog page.
                                                            </p>
                                                            <button
                                                                 type="button"
                                                                 onClick={() => setReviewerAssigned(true)}
                                                                 className="inline-flex items-center justify-center gap-1.5 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold px-4 py-2 rounded-xl transition-colors cursor-pointer shrink-0"
                                                            >
                                                                 <HiOutlinePlus className="w-3.5 h-3.5" />
                                                                 Assign Reviewer
                                                            </button>
                                                       </div>
                                                  ) : (
                                                       <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                                            <div className="space-y-1.5">
                                                                 <label className={labelClass}>Reviewer Name *</label>
                                                                 <input
                                                                      value={reviewerName}
                                                                      onChange={(e) => setReviewerName(e.target.value)}
                                                                      placeholder="Enter approved reviewer full name"
                                                                      className={inputClass}
                                                                 />
                                                            </div>
                                                            <div className="space-y-1.5">
                                                                 <label className={labelClass}>Designation / Professional Role</label>
                                                                 <input
                                                                      value={reviewerDesignation}
                                                                      onChange={(e) => setReviewerDesignation(e.target.value)}
                                                                      placeholder="Enter approved designation or role"
                                                                      className={inputClass}
                                                                 />
                                                            </div>
                                                            <div className="space-y-1.5">
                                                                 <label className={labelClass}>Reviewer LinkedIn URL</label>
                                                                 <input
                                                                      value={reviewerLinkedin}
                                                                      onChange={(e) => setReviewerLinkedin(e.target.value)}
                                                                      placeholder="https://www.linkedin.com/in/username"
                                                                      className={inputClass}
                                                                 />
                                                            </div>
                                                            <div className="space-y-1.5">
                                                                 <label className={labelClass}>Profile Link (Optional)</label>
                                                                 <input
                                                                      value={reviewerProfileLink}
                                                                      onChange={(e) => setReviewerProfileLink(e.target.value)}
                                                                      placeholder="https://..."
                                                                      className={inputClass}
                                                                 />
                                                            </div>
                                                            <div className="space-y-1.5 sm:col-span-2">
                                                                 <label className={labelClass}>Short Professional Bio</label>
                                                                 <textarea
                                                                      value={reviewerBio}
                                                                      onChange={(e) => setReviewerBio(e.target.value)}
                                                                      placeholder="Enter approved short professional bio..."
                                                                      rows={3}
                                                                      className={inputClass}
                                                                 />
                                                            </div>
                                                            <div className="space-y-1.5 sm:col-span-2">
                                                                 <label className={labelClass}>Reviewer Profile Photo</label>
                                                                 <ImageUploader setImage={setReviewerAvatar} initialImage={reviewerAvatar} />
                                                            </div>
                                                       </div>
                                                  )}
                                             </div>
                                        </div>
                                   )}








                                   {/* 4. SEO, SCHEMAS & FAQS */}
                                   {(activeModalSection === "all" || activeModalSection === "seo") && (
                                        <div className="space-y-5">
                                             {/* SEO & Schemas Card */}
                                             <div className="bg-white rounded-2xl border border-gray-200/80 p-5 sm:p-6 shadow-xs space-y-5">
                                                  <div className="flex items-center gap-2.5 border-b border-gray-100 pb-3">
                                                       <span className="w-7 h-7 rounded-lg bg-orange-50 text-orange-600 flex items-center justify-center">
                                                            <HiOutlineSearch className="w-4 h-4" />
                                                       </span>
                                                       <div>
                                                            <h3 className="text-sm font-bold text-gray-900">SEO & Structured Data</h3>
                                                            <p className="text-[11px] text-gray-400">Meta title, search snippet description, and JSON-LD schema scripts</p>
                                                       </div>
                                                  </div>

                                                  <div className="space-y-4">
                                                       <div className="space-y-1.5">
                                                            <label className={labelClass}>SEO Title</label>
                                                            <input
                                                                 value={seotitle}
                                                                 onChange={(e) => setSeoTitle(e.target.value)}
                                                                 placeholder="SEO Optimized Page Title"
                                                                 className={inputClass}
                                                            />
                                                       </div>
                                                       <div className="space-y-1.5">
                                                            <label className={labelClass}>SEO Description</label>
                                                            <textarea
                                                                 value={seodescription}
                                                                 onChange={(e) => setSeoDescription(e.target.value)}
                                                                 placeholder="Optimize SEO description for search results snippet..."
                                                                 rows={2}
                                                                 className={inputClass}
                                                            />
                                                       </div>
                                                  </div>

                                                  <div className="pt-3 border-t border-gray-100 space-y-3">
                                                       <p className="text-[11px] font-bold text-gray-500 uppercase tracking-wider">JSON-LD Schema Scripts</p>
                                                       {schemas.map((schema, index) => (
                                                            <div key={index} className="flex gap-2 items-start">
                                                                 <textarea
                                                                      value={schema}
                                                                      onChange={e => {
                                                                           const newSchemas = [...schemas];
                                                                           newSchemas[index] = e.target.value;
                                                                           setSchemas(newSchemas);
                                                                      }}
                                                                      placeholder='e.g. {"@context": "https://schema.org", "@type": "BlogPosting", ...}'
                                                                      rows={2}
                                                                      className={inputClass}
                                                                 />
                                                                 <button
                                                                      type="button"
                                                                      onClick={() => {
                                                                           const newSchemas = schemas.filter((_, idx) => idx !== index);
                                                                           setSchemas(newSchemas);
                                                                      }}
                                                                      className="px-2.5 py-2 bg-red-50 hover:bg-red-100 text-red-500 rounded-xl text-xs transition-colors cursor-pointer mt-0.5"
                                                                 >
                                                                      ✕
                                                                 </button>
                                                            </div>
                                                       ))}
                                                       <button
                                                            type="button"
                                                            onClick={() => setSchemas([...schemas, ''])}
                                                            className="text-orange-600 hover:text-orange-700 text-xs font-bold inline-flex items-center gap-1 cursor-pointer"
                                                       >
                                                            <HiOutlinePlus className="w-3.5 h-3.5" />
                                                            Add Schema Script
                                                       </button>
                                                  </div>
                                             </div>

                                             {/* FAQ Card */}
                                             <div className="bg-white rounded-2xl border border-gray-200/80 p-5 sm:p-6 shadow-xs space-y-5">
                                                  <div className="flex items-center justify-between border-b border-gray-100 pb-3">
                                                       <div>
                                                            <h3 className="text-sm font-bold text-gray-900">Frequently Asked Questions (FAQs)</h3>
                                                            <p className="text-[11px] text-gray-400">Section headings and Q&A items rendered at the bottom of the blog</p>
                                                       </div>
                                                       <span className="text-[11px] font-semibold text-gray-500 bg-gray-100 px-2.5 py-0.5 rounded-full">
                                                            {faqItems.length} Item(s)
                                                       </span>
                                                  </div>

                                                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                                       <div className="space-y-1.5">
                                                            <label className={labelClass}>FAQ Section Title</label>
                                                            <input
                                                                 value={faqTitle}
                                                                 onChange={(e) => setFaqTitle(e.target.value)}
                                                                 placeholder="e.g. FAQ"
                                                                 className={inputClass}
                                                            />
                                                       </div>
                                                       <div className="space-y-1.5">
                                                            <label className={labelClass}>FAQ Start Heading</label>
                                                            <input
                                                                 value={faqStartheading}
                                                                 onChange={(e) => setFaqStartheading(e.target.value)}
                                                                 placeholder="e.g. All You"
                                                                 className={inputClass}
                                                            />
                                                       </div>
                                                       <div className="space-y-1.5">
                                                            <label className={labelClass}>FAQ Mid Heading</label>
                                                            <input
                                                                 value={faqMidheading}
                                                                 onChange={(e) => setFaqMidheading(e.target.value)}
                                                                 placeholder="e.g. Need"
                                                                 className={inputClass}
                                                            />
                                                       </div>
                                                       <div className="space-y-1.5">
                                                            <label className={labelClass}>FAQ End Heading</label>
                                                            <input
                                                                 value={faqEndheading}
                                                                 onChange={(e) => setFaqEndheading(e.target.value)}
                                                                 placeholder="e.g. To Know"
                                                                 className={inputClass}
                                                            />
                                                       </div>
                                                       <div className="space-y-1.5 sm:col-span-2">
                                                            <label className={labelClass}>FAQ Section Description</label>
                                                            <textarea
                                                                 value={faqDescription}
                                                                 onChange={(e) => setFaqDescription(e.target.value)}
                                                                 placeholder="FAQ section description..."
                                                                 rows={2}
                                                                 className={inputClass}
                                                            />
                                                       </div>
                                                  </div>

                                                  <div className="pt-2 border-t border-gray-100 space-y-3">
                                                       {faqItems.map((item, index) => (
                                                            <div key={index} className="p-4 bg-gray-50 rounded-xl border border-gray-200/80 relative space-y-3">
                                                                 <button
                                                                      type="button"
                                                                      onClick={() => {
                                                                           setFaqItems(prev => prev.filter((_, i) => i !== index));
                                                                      }}
                                                                      className="absolute top-3 right-3 w-7 h-7 flex items-center justify-center rounded-full bg-red-50 hover:bg-red-100 text-red-500 transition-colors cursor-pointer"
                                                                 >
                                                                      <HiOutlineTrash className="text-sm" />
                                                                 </button>
                                                                 <div className="space-y-1.5 pr-9">
                                                                      <label className={labelClass}>Question {index + 1}</label>
                                                                      <input
                                                                           value={item.ques}
                                                                           onChange={(e) => {
                                                                                const val = e.target.value;
                                                                                setFaqItems(prev => prev.map((f, i) => i === index ? { ...f, ques: val } : f));
                                                                           }}
                                                                           placeholder="e.g. What is UI UX?"
                                                                           className={inputClass}
                                                                           required
                                                                      />
                                                                 </div>
                                                                 <div className="space-y-1.5 pr-9">
                                                                      <label className={labelClass}>Answer {index + 1}</label>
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
                                                            className="w-full py-3 border-2 border-dashed border-gray-300 rounded-xl text-gray-500 hover:text-orange-500 hover:border-orange-500 transition-all font-semibold text-xs flex items-center justify-center gap-1.5 cursor-pointer bg-white"
                                                       >
                                                            <HiOutlinePlus className="text-sm" />
                                                            Add FAQ Item
                                                       </button>
                                                  </div>
                                             </div>
                                        </div>
                                   )}

                              </div>

                              {/* Modal Footer */}
                              <div className="flex items-center justify-between gap-3 px-6 sm:px-7 py-4 border-t border-gray-200/80 bg-white shrink-0">
                                   <span className="text-[11px] text-gray-400 hidden sm:inline">
                                        {title ? "Ready to save changes" : "Enter a Blog Title to enable saving"}
                                   </span>
                                   <div className="flex items-center gap-3 ml-auto">
                                        <button
                                             type="button"
                                             onClick={() => setShowModal(false)}
                                             className="px-5 py-2.5 text-sm font-semibold text-gray-600 hover:text-gray-800 bg-gray-100 hover:bg-gray-200 rounded-xl transition-colors cursor-pointer"
                                        >
                                             Cancel
                                        </button>
                                        <button
                                             type="button"
                                             onClick={saveBlog}
                                             disabled={uploading || !title}
                                             className={`px-6 py-2.5 text-sm font-semibold text-white rounded-xl shadow-md transition-all duration-200 cursor-pointer flex items-center gap-2 ${
                                                  uploading || !title
                                                       ? "bg-gray-300 text-gray-500 cursor-not-allowed shadow-none"
                                                       : "bg-orange-500 hover:bg-orange-600 shadow-orange-200 hover:-translate-y-0.5"
                                             }`}
                                        >
                                             {uploading ? (
                                                  <>
                                                       <div className="w-3.5 h-3.5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                                                       <span>{isImageFile(authorAvatar) || isImageFile(reviewerAvatar) ? "Uploading images..." : "Saving..."}</span>
                                                  </>
                                             ) : (
                                                  <span>{editItem ? "Save Changes" : "Publish Blog"}</span>
                                             )}
                                        </button>
                                   </div>
                              </div>
                         </div>
                    </div>
               )}

               {/* Author Templates Management Modal */}
               {showTemplatesModal && (
                    <div className="fixed inset-0 bg-black/40 backdrop-blur-sm flex items-center justify-center z-50 p-4">
                         <div className="bg-white w-full max-w-3xl rounded-2xl shadow-2xl max-h-[90vh] overflow-y-auto flex flex-col justify-between">
                              {/* Modal Header */}
                              <div className="flex items-center justify-between px-7 py-5 border-b border-gray-100 sticky top-0 bg-white rounded-t-2xl z-10">
                                   <div>
                                        <div className="flex items-center gap-2">
                                             <div className="w-8 h-8 rounded-xl bg-orange-500/10 text-orange-600 flex items-center justify-center">
                                                  <HiOutlineUserGroup className="w-5 h-5" />
                                             </div>
                                             <h2 className="text-lg font-bold text-gray-900">
                                                  Blog Author Templates
                                             </h2>
                                        </div>
                                        <p className="text-xs text-gray-400 mt-1">
                                             Manage saved author profiles, including profile images, to pre-fill blog author details.
                                        </p>
                                   </div>
                                   <button
                                        onClick={() => {
                                             setShowTemplatesModal(false);
                                             setShowTplForm(false);
                                        }}
                                        className="w-8 h-8 flex items-center justify-center rounded-full bg-gray-100 hover:bg-gray-200 text-gray-500 transition-colors cursor-pointer"
                                   >
                                        ✕
                                   </button>
                              </div>

                              {/* Modal Body */}
                              <div className="px-7 py-6 space-y-6">
                                   {/* Action Header */}
                                   <div className="flex items-center justify-between flex-wrap gap-3 bg-gray-50 p-4 rounded-xl border border-gray-200/70">
                                        <div>
                                             <p className="text-xs font-bold text-gray-800 uppercase tracking-wider">
                                                  Saved Profiles ({authorTemplates.length})
                                             </p>
                                             <p className="text-[11px] text-gray-500 mt-0.5">
                                                  Create template profiles for different authors or guest writers.
                                             </p>
                                        </div>
                                        <div className="flex items-center gap-2">
                                             <button
                                                  type="button"
                                                  onClick={handleResetDefaultTpls}
                                                  disabled={savingTemplates}
                                                  className="text-xs font-semibold text-gray-600 hover:text-gray-900 bg-white border border-gray-200 px-3 py-2 rounded-xl transition-all cursor-pointer shadow-xs hover:bg-gray-50"
                                             >
                                                  Reset Defaults
                                             </button>
                                             <button
                                                  type="button"
                                                  onClick={handleOpenCreateTpl}
                                                  className="inline-flex items-center gap-1.5 bg-orange-500 hover:bg-orange-600 text-white text-xs font-bold px-4 py-2 rounded-xl transition-all cursor-pointer shadow-xs"
                                             >
                                                  <HiOutlinePlus className="w-4 h-4" />
                                                  Add New Template
                                             </button>
                                        </div>
                                   </div>

                                   {/* Inline Create/Edit Form */}
                                   {showTplForm && (
                                        <form onSubmit={handleSaveTplForm} className="bg-orange-50/40 p-5 rounded-2xl border border-orange-200 space-y-4 shadow-sm">
                                             <div className="flex items-center justify-between border-b border-orange-100 pb-2">
                                                  <h3 className="text-xs font-bold text-orange-900 uppercase tracking-wider flex items-center gap-1.5">
                                                       <HiOutlinePencil className="w-4 h-4 text-orange-500" />
                                                       {editingTemplateId ? "Edit Author Template" : "Create New Author Template"}
                                                  </h3>
                                                  <button
                                                       type="button"
                                                       onClick={() => setShowTplForm(false)}
                                                       className="text-xs text-gray-400 hover:text-gray-600 cursor-pointer"
                                                  >
                                                       Cancel
                                                  </button>
                                             </div>

                                             <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                                  <div className="space-y-1.5 sm:col-span-2">
                                                       <label className={labelClass}>Template Label / Display Name</label>
                                                       <input
                                                            value={tplLabel}
                                                            onChange={(e) => setTplLabel(e.target.value)}
                                                            placeholder="e.g. Vipul Rajput - Senior Designer"
                                                            className={inputClass}
                                                            required
                                                       />
                                                  </div>
                                                  <div className="space-y-1.5">
                                                       <label className={labelClass}>Author Name</label>
                                                       <input
                                                            value={tplName}
                                                            onChange={(e) => setTplName(e.target.value)}
                                                            placeholder="e.g. Vipul Rajput"
                                                            className={inputClass}
                                                            required
                                                       />
                                                  </div>
                                                  <div className="space-y-1.5">
                                                       <label className={labelClass}>Author Designation</label>
                                                       <input
                                                            value={tplDesignation}
                                                            onChange={(e) => setTplDesignation(e.target.value)}
                                                            placeholder="e.g. Senior Product Designer"
                                                            className={inputClass}
                                                       />
                                                  </div>
                                                  <div className="space-y-1.5 sm:col-span-2">
                                                       <label className={labelClass}>Author LinkedIn URL</label>
                                                       <input
                                                            value={tplLinkedin}
                                                            onChange={(e) => setTplLinkedin(e.target.value)}
                                                            placeholder="e.g. https://www.linkedin.com/in/username"
                                                            className={inputClass}
                                                       />
                                                  </div>
                                                  <div className="space-y-1.5 sm:col-span-2">
                                                       <label className={labelClass}>Author Bio</label>
                                                       <textarea
                                                            value={tplBio}
                                                            onChange={(e) => setTplBio(e.target.value)}
                                                            placeholder="Brief bio about the author..."
                                                            rows={2}
                                                            className={inputClass}
                                                       />
                                                  </div>
                                                  <div className="space-y-1.5 sm:col-span-2">
                                                       <label className={labelClass}>Author Image</label>
                                                       <ImageUploader setImage={setTplAvatar} initialImage={tplAvatar} />
                                                  </div>
                                             </div>

                                             <div className="flex justify-end gap-2 pt-2">
                                                  <button
                                                       type="button"
                                                       onClick={() => setShowTplForm(false)}
                                                       disabled={savingTemplates}
                                                       className="px-4 py-2 text-xs font-semibold text-gray-600 bg-white border border-gray-200 rounded-xl hover:bg-gray-50 cursor-pointer"
                                                  >
                                                       Cancel
                                                  </button>
                                                  <button
                                                       type="submit"
                                                       disabled={savingTemplates}
                                                       className="px-5 py-2 text-xs font-bold text-white bg-orange-500 hover:bg-orange-600 rounded-xl shadow-xs cursor-pointer flex items-center gap-1.5"
                                                  >
                                                       {savingTemplates ? (
                                                            <>
                                                                 <span className="h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent" aria-hidden="true" />
                                                                 <span>{isImageFile(tplAvatar) ? "Uploading image..." : "Saving..."}</span>
                                                            </>
                                                       ) : (
                                                            <>
                                                                 <HiOutlineCheck className="w-4 h-4" />
                                                                 <span>{editingTemplateId ? "Update Template" : "Save Template"}</span>
                                                            </>
                                                       )}
                                                  </button>
                                             </div>
                                        </form>
                                   )}

                                   {/* Template Cards List */}
                                   <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                        {authorTemplates.map((tpl) => (
                                             <div
                                                  key={tpl.id}
                                                  className="bg-white rounded-xl p-4 border border-gray-200/80 shadow-xs hover:shadow-md transition-all duration-200 flex flex-col justify-between space-y-3 group"
                                             >
                                                  <div>
                                                       <div className="flex items-start justify-between gap-2">
                                                            <div className="flex items-start gap-3">
                                                                 {tpl.avatar && typeof tpl.avatar === "string" && (
                                                                      <img src={tpl.avatar} alt="" className="h-10 w-10 shrink-0 rounded-full object-cover" />
                                                                 )}
                                                                 <div>
                                                                 <h4 className="font-bold text-gray-900 text-sm">
                                                                      {tpl.label || tpl.name}
                                                                 </h4>
                                                                 {tpl.designation && (
                                                                      <span className="inline-block mt-0.5 text-[11px] font-semibold text-orange-600 bg-orange-50 px-2 py-0.5 rounded-md border border-orange-100">
                                                                           {tpl.designation}
                                                                      </span>
                                                                 )}
                                                                 </div>
                                                            </div>
                                                            <div className="flex items-center gap-1 opacity-90">
                                                                 <button
                                                                      type="button"
                                                                      onClick={() => handleOpenEditTpl(tpl)}
                                                                      className="p-1.5 rounded-lg bg-gray-100 hover:bg-orange-100 hover:text-orange-600 text-gray-500 transition-colors cursor-pointer"
                                                                      title="Edit Template"
                                                                 >
                                                                      <HiOutlinePencil className="w-3.5 h-3.5" />
                                                                 </button>
                                                                 <button
                                                                      type="button"
                                                                      onClick={() => handleDeleteTpl(tpl.id)}
                                                                      className="p-1.5 rounded-lg bg-gray-100 hover:bg-red-100 hover:text-red-600 text-gray-500 transition-colors cursor-pointer"
                                                                      title="Delete Template"
                                                                 >
                                                                      <HiOutlineTrash className="w-3.5 h-3.5" />
                                                                 </button>
                                                            </div>
                                                       </div>

                                                       <p className="text-xs text-gray-500 line-clamp-2 mt-2.5 leading-relaxed">
                                                            {tpl.bio || "No bio provided."}
                                                       </p>
                                                  </div>

                                                  <div className="pt-2 border-t border-gray-100 flex items-center justify-between text-[11px] text-gray-400">
                                                       <div className="truncate max-w-45">
                                                            <span className="font-medium text-gray-600">{tpl.name}</span>
                                                       </div>
                                                       <div className="flex items-center gap-2">
                                                            {formatExternalUrl(tpl.linkedin) && (
                                                                 <a
                                                                      href={formatExternalUrl(tpl.linkedin)}
                                                                      target="_blank"
                                                                      rel="noopener noreferrer"
                                                                      className="text-[10px] text-blue-600 hover:underline font-medium"
                                                                 >
                                                                      LinkedIn
                                                                 </a>
                                                            )}
                                                            <span className="text-[10px] text-orange-600 font-medium">Author</span>
                                                       </div>
                                                  </div>
                                             </div>
                                        ))}
                                   </div>
                              </div>

                              {/* Modal Footer */}
                              <div className="flex items-center justify-end px-7 py-4 border-t border-gray-100 bg-white sticky bottom-0 rounded-b-2xl">
                                   <button
                                        onClick={() => {
                                             setShowTemplatesModal(false);
                                             setShowTplForm(false);
                                        }}
                                        className="px-6 py-2.5 text-xs font-bold text-gray-700 bg-gray-100 hover:bg-gray-200 rounded-xl transition-colors cursor-pointer"
                                   >
                                        Close
                                   </button>
                              </div>
                         </div>
                    </div>
               )}

               {/* ================= REVIEWER TEMPLATES MANAGEMENT MODAL ================= */}
               {showReviewerTemplatesModal && (
                    <div
                         className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-xs overflow-y-auto"
                         onClick={() => {
                              setShowReviewerTemplatesModal(false);
                              setShowReviewerTplForm(false);
                         }}
                    >
                         <div
                              className="relative w-full max-w-3xl my-8 bg-white rounded-2xl shadow-2xl border border-gray-100 overflow-hidden flex flex-col max-h-[90vh]"
                              onClick={(e) => e.stopPropagation()}
                         >
                              {/* Modal Header */}
                              <div className="flex items-center justify-between px-7 py-5 border-b border-gray-100 bg-white sticky top-0 z-10">
                                   <div>
                                        <div className="flex items-center gap-2">
                                             <div className="w-8 h-8 rounded-lg bg-emerald-50 text-emerald-600 flex items-center justify-center">
                                                  <HiOutlineUserGroup className="w-4 h-4" />
                                             </div>
                                             <h2 className="text-lg font-bold text-gray-900">
                                                  Blog Reviewer Templates
                                             </h2>
                                        </div>
                                        <p className="text-xs text-gray-400 mt-1">
                                             Manage saved reviewer profiles, including profile images, to pre-fill blog reviewer details.
                                        </p>
                                   </div>
                                   <button
                                        onClick={() => {
                                             setShowReviewerTemplatesModal(false);
                                             setShowReviewerTplForm(false);
                                        }}
                                        className="w-8 h-8 flex items-center justify-center rounded-full bg-gray-100 hover:bg-gray-200 text-gray-500 transition-colors cursor-pointer"
                                   >
                                        ✕
                                   </button>
                              </div>

                              {/* Modal Body */}
                              <div className="px-7 py-6 space-y-6 overflow-y-auto flex-1">
                                   {/* Action Header */}
                                   <div className="flex items-center justify-between flex-wrap gap-3 bg-gray-50 p-4 rounded-xl border border-gray-200/70">
                                        <div>
                                             <p className="text-xs font-bold text-gray-800 uppercase tracking-wider">
                                                  Saved Reviewers ({reviewerTemplates.length})
                                             </p>
                                             <p className="text-[11px] text-gray-500 mt-0.5">
                                                  Create template profiles for reviewers and subject matter experts.
                                             </p>
                                        </div>
                                        <div className="flex items-center gap-2">
                                             <button
                                                  type="button"
                                                  onClick={handleOpenCreateReviewerTpl}
                                                  className="inline-flex items-center gap-1.5 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold px-4 py-2 rounded-xl transition-all cursor-pointer shadow-xs"
                                             >
                                                  <HiOutlinePlus className="w-4 h-4" />
                                                  Add New Reviewer
                                             </button>
                                        </div>
                                   </div>

                                   {/* Inline Create/Edit Form */}
                                   {showReviewerTplForm && (
                                        <form onSubmit={handleSaveReviewerTplForm} className="bg-emerald-50/40 p-5 rounded-2xl border border-emerald-200 space-y-4 shadow-sm">
                                             <div className="flex items-center justify-between border-b border-emerald-100 pb-2">
                                                  <h3 className="text-xs font-bold text-emerald-900 uppercase tracking-wider flex items-center gap-1.5">
                                                       <HiOutlinePencil className="w-4 h-4 text-emerald-600" />
                                                       {editingReviewerTemplateId ? "Edit Reviewer Template" : "Create New Reviewer Template"}
                                                  </h3>
                                                  <button
                                                       type="button"
                                                       onClick={() => setShowReviewerTplForm(false)}
                                                       className="text-xs text-gray-400 hover:text-gray-600 cursor-pointer"
                                                  >
                                                       Cancel
                                                  </button>
                                             </div>

                                             <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                                  <div className="space-y-1.5 sm:col-span-2">
                                                       <label className={labelClass}>Template Label / Display Name</label>
                                                       <input
                                                            value={reviewerTplLabel}
                                                            onChange={(e) => setReviewerTplLabel(e.target.value)}
                                                            placeholder="e.g. Full Name - Role"
                                                            className={inputClass}
                                                            required
                                                       />
                                                  </div>
                                                  <div className="space-y-1.5 sm:col-span-2">
                                                       <label className={labelClass}>Reviewer Name</label>
                                                       <input
                                                            value={reviewerTplName}
                                                            onChange={(e) => setReviewerTplName(e.target.value)}
                                                            placeholder="Enter approved reviewer full name"
                                                            className={inputClass}
                                                            required
                                                       />
                                                  </div>
                                                  <div className="space-y-1.5 sm:col-span-2">
                                                       <label className={labelClass}>Reviewer Designation</label>
                                                       <input
                                                            value={reviewerTplDesignation}
                                                            onChange={(e) => setReviewerTplDesignation(e.target.value)}
                                                            placeholder="Enter approved role / designation"
                                                            className={inputClass}
                                                       />
                                                  </div>
                                                  <div className="space-y-1.5 sm:col-span-2">
                                                       <label className={labelClass}>Reviewer LinkedIn URL</label>
                                                       <input
                                                            value={reviewerTplLinkedin}
                                                            onChange={(e) => setReviewerTplLinkedin(e.target.value)}
                                                            placeholder="e.g. https://www.linkedin.com/in/username"
                                                            className={inputClass}
                                                       />
                                                  </div>
                                                  <div className="space-y-1.5 sm:col-span-2">
                                                       <label className={labelClass}>Profile Link (Optional)</label>
                                                       <input
                                                            value={reviewerTplProfileLink}
                                                            onChange={(e) => setReviewerTplProfileLink(e.target.value)}
                                                            placeholder="https://..."
                                                            className={inputClass}
                                                       />
                                                  </div>
                                                  <div className="space-y-1.5 sm:col-span-2">
                                                       <label className={labelClass}>Reviewer Bio</label>
                                                       <textarea
                                                            value={reviewerTplBio}
                                                            onChange={(e) => setReviewerTplBio(e.target.value)}
                                                            placeholder="Brief bio about the reviewer..."
                                                            rows={3}
                                                            className={inputClass}
                                                       />
                                                  </div>
                                                  <div className="space-y-1.5 sm:col-span-2">
                                                       <label className={labelClass}>Reviewer Image</label>
                                                       <ImageUploader setImage={setReviewerTplAvatar} initialImage={reviewerTplAvatar} />
                                                  </div>
                                             </div>

                                             <div className="flex justify-end gap-2 pt-2">
                                                  <button
                                                       type="button"
                                                       onClick={() => setShowReviewerTplForm(false)}
                                                       disabled={savingReviewerTemplates}
                                                       className="px-4 py-2 text-xs font-semibold text-gray-600 bg-white border border-gray-200 rounded-xl hover:bg-gray-50 cursor-pointer"
                                                  >
                                                       Cancel
                                                  </button>
                                                  <button
                                                       type="submit"
                                                       disabled={savingReviewerTemplates}
                                                       className="px-5 py-2 text-xs font-bold text-white bg-emerald-600 hover:bg-emerald-700 rounded-xl shadow-xs cursor-pointer flex items-center gap-1.5"
                                                  >
                                                       {savingReviewerTemplates ? (
                                                            <>
                                                                 <span className="h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent" aria-hidden="true" />
                                                                 <span>{isImageFile(reviewerTplAvatar) ? "Uploading image..." : "Saving..."}</span>
                                                            </>
                                                       ) : (
                                                            <>
                                                                 <HiOutlineCheck className="w-4 h-4" />
                                                                 <span>{editingReviewerTemplateId ? "Update Template" : "Save Template"}</span>
                                                            </>
                                                       )}
                                                  </button>
                                             </div>
                                        </form>
                                   )}

                                   {/* Template Cards List */}
                                   <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                        {reviewerTemplates.map((tpl) => (
                                             <div
                                                  key={tpl.id}
                                                  className="bg-white rounded-xl p-4 border border-gray-200/80 shadow-xs hover:shadow-md transition-all duration-200 flex flex-col justify-between space-y-3 group"
                                             >
                                                  <div>
                                                       <div className="flex items-start justify-between gap-2">
                                                            <div className="flex items-start gap-3">
                                                                 {tpl.avatar && typeof tpl.avatar === "string" && (
                                                                      <img src={tpl.avatar} alt="" className="h-10 w-10 shrink-0 rounded-full object-cover ring-1 ring-emerald-200" />
                                                                 )}
                                                                 <div>
                                                                      <h4 className="font-bold text-gray-900 text-sm">
                                                                           {tpl.label || tpl.name}
                                                                      </h4>
                                                                      {tpl.designation && (
                                                                           <span className="inline-block mt-0.5 text-[11px] font-semibold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-md border border-emerald-100">
                                                                                {tpl.designation}
                                                                           </span>
                                                                      )}
                                                                 </div>
                                                            </div>
                                                            <div className="flex items-center gap-1 opacity-90">
                                                                 <button
                                                                      type="button"
                                                                      onClick={() => handleOpenEditReviewerTpl(tpl)}
                                                                      className="p-1.5 rounded-lg bg-gray-100 hover:bg-emerald-100 hover:text-emerald-700 text-gray-500 transition-colors cursor-pointer"
                                                                      title="Edit Template"
                                                                 >
                                                                      <HiOutlinePencil className="w-3.5 h-3.5" />
                                                                 </button>
                                                                 <button
                                                                      type="button"
                                                                      onClick={() => handleDeleteReviewerTpl(tpl.id)}
                                                                      className="p-1.5 rounded-lg bg-gray-100 hover:bg-red-100 hover:text-red-600 text-gray-500 transition-colors cursor-pointer"
                                                                      title="Delete Template"
                                                                 >
                                                                      <HiOutlineTrash className="w-3.5 h-3.5" />
                                                                 </button>
                                                            </div>
                                                       </div>

                                                       <p className="text-xs text-gray-500 line-clamp-3 mt-2.5 leading-relaxed">
                                                            {tpl.bio || "No bio provided."}
                                                       </p>
                                                  </div>

                                                  <div className="pt-2 border-t border-gray-100 flex items-center justify-between text-[11px] text-gray-400">
                                                       <div className="truncate max-w-45">
                                                            <span className="font-medium text-gray-600">{tpl.name}</span>
                                                       </div>
                                                       <div className="flex items-center gap-2">
                                                            {formatExternalUrl(tpl.linkedin || (/linkedin\.com/i.test(tpl.profileLink || "") ? tpl.profileLink : "")) && (
                                                                 <a
                                                                      href={formatExternalUrl(tpl.linkedin || tpl.profileLink)}
                                                                      target="_blank"
                                                                      rel="noopener noreferrer"
                                                                      className="text-[10px] text-blue-600 hover:underline font-medium"
                                                                 >
                                                                      LinkedIn
                                                                 </a>
                                                            )}
                                                            <span className="text-[10px] text-emerald-600 font-medium">Reviewer</span>
                                                       </div>
                                                  </div>
                                             </div>
                                        ))}
                                   </div>
                              </div>

                              {/* Modal Footer */}
                              <div className="flex items-center justify-end px-7 py-4 border-t border-gray-100 bg-white sticky bottom-0 rounded-b-2xl">
                                   <button
                                        onClick={() => {
                                             setShowReviewerTemplatesModal(false);
                                             setShowReviewerTplForm(false);
                                        }}
                                        className="px-6 py-2.5 text-xs font-bold text-gray-700 bg-gray-100 hover:bg-gray-200 rounded-xl transition-colors cursor-pointer"
                                   >
                                        Close
                                   </button>
                              </div>
                         </div>
                    </div>
               )}
          </div>
     );
}