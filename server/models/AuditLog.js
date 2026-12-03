import mongoose from "mongoose";

const auditLogSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true
    },
    userName: {
      type: String,
      default: ""
    },
    userRole: {
      type: String,
      default: ""
    },
    action: {
      type: String,
      required: true,
      enum: [
        "USER_REGISTERED",
        "USER_LOGIN",
        "USER_UPDATED",
        "USER_DELETED",
        "ACHIEVEMENT_SUBMITTED",
        "ACHIEVEMENT_APPROVED",
        "ACHIEVEMENT_REJECTED",
        "ACHIEVEMENT_DELETED",
        "PROFILE_UPDATED",
        "PASSWORD_CHANGED"
      ]
    },
    description: {
      type: String,
      required: true
    },
    targetId: {
      type: String,
      default: ""
    },
    metadata: {
      type: Object,
      default: {}
    }
  },
  {
    timestamps: true
  }
);

const AuditLog = mongoose.model("AuditLog", auditLogSchema);
export default AuditLog;
