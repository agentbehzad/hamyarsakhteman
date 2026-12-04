// Shared types between client and server (hand-maintained, matches API responses)

export type PublicCity = {
  id: string;
  slug: string;
  name: string;
  province: string;
};

export type PublicCategory = {
  id: string;
  slug: string;
  name: string;
  type: "service" | "material";
  parentId: string | null;
  level: number; // 1 = sector ... 5 = specialty
  order: number; // sort order among siblings
  icon: string | null;
  description: string | null;
  commissionRate: number; // explicit on this node (0 = inherit from ancestors)
};

export type CategoryCount = { categoryId: string; count: number };

export type ProCardData = {
  id: string;
  slug: string;
  title: string;
  type: "service" | "material";
  bio: string | null;
  ratingAvg: number;
  ratingCount: number;
  verified: boolean;
  plan: string;
  citySlug: string;
  cityName: string;
  categorySlug: string;
  categoryName: string;
};

export type ReviewData = {
  id: string;
  rating: number;
  comment: string;
  createdAt: string;
  userName: string;
  verifiedPurchase: boolean;
};

export type ProjectData = {
  id: string;
  title: string;
  description: string;
  beforeImage: string | null;
  afterImage: string | null;
  gallery: string[];
  proSlug: string;
  proTitle: string;
  categorySlug: string;
  categoryName: string;
  citySlug: string;
  cityName: string;
  createdAt: string;
};

export type PostCardData = {
  slug: string;
  title: string;
  excerpt: string;
  category: string;
  coverImage: string | null;
  publishedAt: string | null;
};

export type ProDetailData = ProCardData & {
  address: string | null;
  phoneMasked: string | null;
  whatsapp: string | null;
  viewCount: number;
  createdAt: string;
  bioFull: string;
  reviews: ReviewData[];
  projects: ProjectData[];
  relatedPosts: PostCardData[];
};

export type LeadData = {
  id: string;
  trackingCode: string;
  name: string;
  phone: string;
  description: string;
  budgetRange: string | null;
  status: "new" | "contacted" | "won" | "lost";
  commissionAmount: number;
  commissionPaid: boolean;
  proResponseNote: string | null;
  createdAt: string;
  proTitle: string;
  proSlug: string;
  proPhone: string | null; // full phone — only for the lead owner (user) / pro / admin
  proCategoryName: string;
  proCityName: string;
  userName: string | null;
  userEmail: string | null;
};

export type FaqItem = { q: string; a: string };

export type CityCategoryContentData = {
  intro: string;
  faq: FaqItem[];
  source: "seed" | "generated";
};

// Category node with resolved context (used by tree pages / admin)
export type CategoryTreeNode = PublicCategory & {
  childrenCount: number;
  prosCount: number; // direct pros on this node (not subtree)
};
