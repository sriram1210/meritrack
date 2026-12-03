import mongoose from "mongoose";

const achievementSchema = new mongoose.Schema(
  {
    student: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true
    },
    title: {
      type: String,
      required: [true, "Title is required"],
      trim: true
    },
    category: {
      type: String,
      enum: [
        "ACADEMIC",
        "TECHNICAL",
        "HACKATHON",
        "RESEARCH",
        "CERTIFICATION",
        "INTERNSHIP",
        "INTERNSHIPS",
        "SPORTS",
        "EXTRACURRICULAR",
        "EXTRA-CURRICULAR",
        "CO-CURRICULAR",
        "WORKSHOPS",
        "COMPETITION"
      ],
      required: [true, "Category is required"]
    },
    level: {
      type: String,
      enum: [
        "COLLEGE",
        "DISTRICT",
        "STATE",
        "NATIONAL",
        "INTERNATIONAL",
        "COMPANY",
        "STARTUP",
        "GOVERNMENT",
        "RESEARCH"
      ],
      default: "COLLEGE"
    },
    description: {
      type: String,
      required: [true, "Description is required"]
    },
    date: {
      type: Date,
      default: Date.now
    },
    proofDocumentUrl: {
      type: String,
      default: ""
    },
    documentName: {
      type: String,
      default: ""
    },
    status: {
      type: String,
      enum: ["PENDING", "APPROVED", "REJECTED"],
      default: "PENDING"
    },
    reviewer: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      default: null
    },
    reviewerRemarks: {
      type: String,
      default: ""
    },
    reviewedAt: {
      type: Date,
      default: null
    },
    cgpa: {
      type: String,
      default: ""
    },
    sgpa: {
      type: String,
      default: ""
    },
    semester: {
      type: String,
      default: ""
    },
    academicYear: {
      type: String,
      default: ""
    }
  },
  {
    timestamps: true
  }
);

const Achievement = mongoose.model("Achievement", achievementSchema);
export default Achievement;
