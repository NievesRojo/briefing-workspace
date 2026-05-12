export const currentUser = {
  id: 1,
  name: "Jordan Rivera",
  role: "Admin",
  avatar: "JR",
  title: "Creative Director",
};

export const teamMembers = [
  { id: 1, name: "Jordan Rivera", role: "Admin", title: "Creative Director", avatar: "JR", color: "#22c55e", capacity: 40 },
  { id: 2, name: "Maya Chen", role: "Member", title: "Senior Designer", avatar: "MC", color: "#f59e0b", capacity: 40 },
  { id: 3, name: "Luis Ortega", role: "Member", title: "Motion Designer", avatar: "LO", color: "#3b82f6", capacity: 40 },
  { id: 4, name: "Priya Nair", role: "Member", title: "Copywriter", avatar: "PN", color: "#a855f7", capacity: 32 },
  { id: 5, name: "Tom Becker", role: "Member", title: "Marketing Strategist", avatar: "TB", color: "#ec4899", capacity: 40 },
];

const today = new Date("2026-05-07");
const d = (daysOffset) => {
  const dt = new Date(today);
  dt.setDate(dt.getDate() + daysOffset);
  return dt.toISOString().split("T")[0];
};

export const tasks = [
  { id: 1,  title: "Q2 Brand Refresh — Homepage Hero Banner",      project: "Brand Refresh",   assignedTo: [2],    priority: "Urgent", status: "Doing",              dueDate: d(-1),  tags: ["Design", "Web"],          estimatedHours: 6,  description: "Redesign the homepage hero banner for Q2 launch." },
  { id: 2,  title: "Social Media Kit — Instagram Stories Pack",     project: "Social Q2",       assignedTo: [2, 3], priority: "High",   status: "Doing",              dueDate: d(1),   tags: ["Social Media", "Design"], estimatedHours: 8,  description: "Create 10 Insta story templates for May campaign." },
  { id: 3,  title: "Email Newsletter — May Edition Copy",           project: "Email Marketing", assignedTo: [4],    priority: "High",   status: "To do",              dueDate: d(2),   tags: ["Email", "Copy"],          estimatedHours: 4,  description: "Write copy for the May newsletter." },
  { id: 4,  title: "Product Launch Video — 30s Cut",                project: "Product Launch",  assignedTo: [3],    priority: "Urgent", status: "Awaiting feedback",  dueDate: d(3),   tags: ["Video"],                  estimatedHours: 12, description: "Final cut of 30-second product promo video." },
  { id: 5,  title: "Paid Ad Creative — Facebook Carousel",          project: "Paid Ads",        assignedTo: [2],    priority: "Medium", status: "To do",              dueDate: d(4),   tags: ["Social Media", "Design"], estimatedHours: 5,  description: "Design 5-frame Facebook carousel for paid campaign." },
  { id: 6,  title: "Brand Guidelines Update — Typography Section",  project: "Brand Refresh",   assignedTo: [1],    priority: "Low",    status: "Backlog",            dueDate: d(5),   tags: ["Design", "Docs"],         estimatedHours: 3,  description: "Update typography section in brand guidelines doc." },
  { id: 7,  title: "Trade Show Booth Graphics — Pull-up Banners",   project: "Events",          assignedTo: [2, 1], priority: "High",   status: "In radar",           dueDate: d(6),   tags: ["Print", "Design"],        estimatedHours: 8,  description: "Design 3 pull-up banners for upcoming trade show." },
  { id: 8,  title: "Landing Page Copy — Summer Sale",               project: "Email Marketing", assignedTo: [4, 5], priority: "Medium", status: "Doing",              dueDate: d(7),   tags: ["Web", "Copy"],            estimatedHours: 6,  description: "Write landing page copy for summer sale campaign." },
  { id: 9,  title: "Monthly Analytics Report — April",              project: "Reporting",       assignedTo: [5],    priority: "Medium", status: "Completed",          dueDate: d(-3),  tags: ["Reporting"],              estimatedHours: 4,  description: "Compile and send April analytics deck." },
  { id: 10, title: "Client Pitch Deck — TechCorp Proposal",         project: "New Business",    assignedTo: [1, 4], priority: "Urgent", status: "Completed",          dueDate: d(-5),  tags: ["Design", "Docs"],         estimatedHours: 10, description: "Design and write TechCorp pitch deck." },
  { id: 11, title: "YouTube Thumbnail Series — 8 Thumbnails",       project: "Social Q2",       assignedTo: [3],    priority: "Low",    status: "Backlog",            dueDate: d(10),  tags: ["Video", "Design"],        estimatedHours: 4,  description: "Create 8 YouTube thumbnails for May video series." },
  { id: 12, title: "Blog Post Illustrations — 4 Headers",           project: "Content",         assignedTo: [2],    priority: "Low",    status: "In radar",           dueDate: d(12),  tags: ["Design", "Illustration"], estimatedHours: 5,  description: "Illustrate header images for 4 upcoming blog posts." },
  { id: 13, title: "Homepage A/B Test — CTA Button Variants",       project: "Brand Refresh",   assignedTo: [1, 5], priority: "Medium", status: "Ready for test",     dueDate: d(8),   tags: ["Web", "Design"],          estimatedHours: 3,  description: "Set up A/B test for CTA button copy and color." },
  { id: 14, title: "Podcast Cover Art — Season 3",                  project: "Content",         assignedTo: [2],    priority: "Low",    status: "Ready for test",     dueDate: d(14),  tags: ["Design", "Illustration"], estimatedHours: 2,  description: "Design cover art for Season 3 of the brand podcast." },
];

export const activityFeed = [
  { id: 1, user: teamMembers[1], action: "completed", target: "Monthly Analytics Report", time: "2 hours ago", type: "task" },
  { id: 2, user: teamMembers[2], action: "uploaded", target: "product-launch-v2.mp4", time: "3 hours ago", type: "file" },
  { id: 3, user: teamMembers[3], action: "commented on", target: "Email Newsletter — May Edition Copy", time: "5 hours ago", type: "comment" },
  { id: 4, user: teamMembers[0], action: "assigned", target: "Trade Show Booth Graphics to Maya Chen", time: "Yesterday", type: "assign" },
  { id: 5, user: teamMembers[1], action: "moved to In Review", target: "Product Launch Video — 30s Cut", time: "Yesterday", type: "status" },
  { id: 6, user: teamMembers[4], action: "uploaded", target: "summer-sale-brief.pdf", time: "2 days ago", type: "file" },
];

export const assets = [
  { id: 1, name: "Brand-Guidelines-v3.pdf", folder: "Brand Guidelines", type: "PDF", size: "4.2 MB", uploader: teamMembers[0], uploadedAt: d(-10), tags: ["Brand", "Guidelines"], thumbnail: null },
  { id: 2, name: "Logo-Pack-2026.zip", folder: "Brand Guidelines", type: "ZIP", size: "18.5 MB", uploader: teamMembers[1], uploadedAt: d(-8), tags: ["Logo", "Brand"], thumbnail: null },
  { id: 3, name: "instagram-stories-template.psd", folder: "Campaigns/Social Q2", type: "PSD", size: "55 MB", uploader: teamMembers[1], uploadedAt: d(-2), tags: ["Social Media", "Template"], thumbnail: null },
  { id: 4, name: "product-launch-v2.mp4", folder: "Campaigns/Product Launch", type: "Video", size: "220 MB", uploader: teamMembers[2], uploadedAt: d(0), tags: ["Video"], thumbnail: null },
  { id: 5, name: "email-header-may.png", folder: "Campaigns/Email Marketing", type: "Image", size: "1.1 MB", uploader: teamMembers[1], uploadedAt: d(-1), tags: ["Email", "Design"], thumbnail: null },
  { id: 6, name: "summer-sale-brief.pdf", folder: "Briefs", type: "PDF", size: "890 KB", uploader: teamMembers[4], uploadedAt: d(-2), tags: ["Brief"], thumbnail: null },
];
