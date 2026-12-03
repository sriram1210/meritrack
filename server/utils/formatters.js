export const formatUser = (user, token = null) => {
  if (!user) return null;

  const formatted = {
    _id: user._id,
    id: user._id.toString(),
    name: user.name,
    email: user.email,
    role: (user.role || "STUDENT").toLowerCase(),
    rollNo: user.rollNumber || "",
    rollNumber: user.rollNumber || "",
    branch: user.branch || "",
    year: user.graduationYear || "",
    graduationYear: user.graduationYear || "",
    mobileNo: user.phone || "",
    phone: user.phone || "",
    department: user.department || user.branch || "",
    designation: user.designation || "",
    profilePicture: user.profilePicture || "",
    photoURL: user.profilePicture || "",
    createdAt: user.createdAt,
  };

  if (token) {
    formatted.token = token;
  }

  return formatted;
};

export const formatAchievement = (achievement) => {
  if (!achievement) return null;

  const student =
    achievement.student && typeof achievement.student === "object"
      ? achievement.student
      : null;
  const reviewer =
    achievement.reviewer && typeof achievement.reviewer === "object"
      ? achievement.reviewer
      : null;

  const proofUrl = achievement.proofDocumentUrl || "";

  return {
    _id: achievement._id,
    id: achievement._id.toString(),
    userId: student ? student._id?.toString() : achievement.student?.toString(),
    title: achievement.title,
    category: (achievement.category || "ACADEMIC").toLowerCase(),
    level: (achievement.level || "COLLEGE").toLowerCase(),
    description: achievement.description,
    date: achievement.date || achievement.createdAt,
    proofDocumentUrl: proofUrl,
    documentUrl: proofUrl,
    documentURL: proofUrl,
    documentName: achievement.documentName || (proofUrl ? proofUrl.split("/").pop() : ""),
    status: (achievement.status || "PENDING").toLowerCase(),
    studentName: student?.name || "",
    studentEmail: student?.email || "",
    rollNo: student?.rollNumber || "",
    branch: student?.branch || "",
    year: student?.graduationYear || "",
    reviewerRemarks: achievement.reviewerRemarks || "",
    feedback: achievement.reviewerRemarks || "",
    reviewedBy: reviewer?.name || "",
    reviewedAt: achievement.reviewedAt || null,
    cgpa: achievement.cgpa || "",
    sgpa: achievement.sgpa || "",
    semester: achievement.semester || "",
    academicYear: achievement.academicYear || "",
    createdAt: achievement.createdAt,
    updatedAt: achievement.updatedAt,
  };
};

export const formatAuditLog = (log) => {
  if (!log) return null;

  return {
    _id: log._id,
    id: log._id.toString(),
    user: log.user,
    userId: log.userName || log.user?.toString() || "System",
    userName: log.userName || "",
    userRole: log.userRole || "",
    action: log.action,
    description: log.description,
    details: log.description,
    targetId: log.targetId || "",
    metadata: log.metadata || {},
    createdAt: log.createdAt,
    timestamp: log.createdAt,
  };
};

