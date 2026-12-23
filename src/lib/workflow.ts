export const APPLICATION_STATUSES = [
  "draft",
  "submitted",
  "under_review",
  "returned",
  "approved",
  "rejected",
  "registered",
] as const;

export type ApplicationStatus = (typeof APPLICATION_STATUSES)[number];
export type ReviewAction = "start_review" | "approve" | "reject" | "return";

export const statusLabels: Record<ApplicationStatus, string> = {
  draft: "Draft",
  submitted: "Submitted",
  under_review: "Under review",
  returned: "Changes requested",
  approved: "Approved · payment pending",
  rejected: "Rejected",
  registered: "Registered",
};

const allowedTransitions: Record<ApplicationStatus, readonly ApplicationStatus[]> = {
  draft: ["submitted"],
  submitted: ["under_review"],
  under_review: ["approved", "rejected", "returned"],
  returned: ["submitted"],
  approved: ["registered"],
  rejected: [],
  registered: [],
};

export function canTransition(from: ApplicationStatus, to: ApplicationStatus) {
  return allowedTransitions[from].includes(to);
}

export function nextStatusForReview(current: ApplicationStatus, action: ReviewAction, comment = "") {
  if (action === "start_review") {
    if (current !== "submitted") throw new Error("Only submitted applications can enter review.");
    return "under_review" as const;
  }
  if (current !== "under_review") throw new Error("Start the review before making a decision.");
  if ((action === "reject" || action === "return") && !comment.trim()) {
    throw new Error("A comment is required for this decision.");
  }
  if (action === "approve") return "approved" as const;
  if (action === "reject") return "rejected" as const;
  return "returned" as const;
}

export function validateDocument(file: { type: string; size: number }) {
  if (!["application/pdf", "image/jpeg", "image/png"].includes(file.type)) {
    return "Choose a PDF, JPG or PNG file.";
  }
  if (file.size <= 0 || file.size > 5 * 1024 * 1024) {
    return "Each document must be larger than 0 bytes and no more than 5 MB.";
  }
  return null;
}

export type DemoApplication = {
  id: string;
  number: string;
  name: string;
  email: string;
  department: string;
  departmentCode: string;
  status: ApplicationStatus;
  submittedAt: string;
  gpa: string;
};

export const demoApplications: DemoApplication[] = [
  { id: "demo-1", number: "SRAS-26-0148", name: "Liya Alemu", email: "liya.alemu@example.edu", department: "Software Engineering", departmentCode: "CSE", status: "under_review", submittedAt: "18 Dec 2026", gpa: "3.72" },
  { id: "demo-2", number: "SRAS-26-0147", name: "Samuel Bekele", email: "samuel.bekele@example.edu", department: "Civil Engineering", departmentCode: "CE", status: "submitted", submittedAt: "18 Dec 2026", gpa: "3.41" },
  { id: "demo-3", number: "SRAS-26-0142", name: "Hanna Tesfaye", email: "hanna.tesfaye@example.edu", department: "Architecture", departmentCode: "ARCH", status: "approved", submittedAt: "16 Dec 2026", gpa: "3.86" },
  { id: "demo-4", number: "SRAS-26-0139", name: "Dawit Girma", email: "dawit.girma@example.edu", department: "Mechanical Engineering", departmentCode: "ME", status: "registered", submittedAt: "15 Dec 2026", gpa: "3.55" },
  { id: "demo-5", number: "SRAS-26-0134", name: "Mahi Solomon", email: "mahi.solomon@example.edu", department: "Electrical and Computer Engineering", departmentCode: "ECE", status: "returned", submittedAt: "14 Dec 2026", gpa: "3.64" },
];

export const demoDepartments = [
  { code: "CSE", name: "Software Engineering", applicants: 48, fee: "750 ETB" },
  { code: "ECE", name: "Electrical and Computer Engineering", applicants: 36, fee: "750 ETB" },
  { code: "CE", name: "Civil Engineering", applicants: 29, fee: "750 ETB" },
  { code: "ME", name: "Mechanical Engineering", applicants: 24, fee: "750 ETB" },
  { code: "ARCH", name: "Architecture", applicants: 19, fee: "750 ETB" },
];
