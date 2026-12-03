import React, { useState } from "react";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Download, Eye, CheckCircle, XCircle, User } from "lucide-react";
import { toast } from "sonner";
import { achievementService } from "@/services/achievementService";
import { resolveAssetUrl } from "@/services/api";
const getCategoryColor = (category) => {
    const cat = (category || "").toLowerCase();
    switch (cat) {
        case "academic":
            return "bg-red-100 text-red-800";
        case "sports":
            return "bg-blue-100 text-blue-800";
        case "internships":
        case "internship":
            return "bg-green-100 text-green-800";
        case "hackathon":
            return "bg-purple-100 text-purple-800";
        case "workshops":
            return "bg-yellow-100 text-yellow-800";
        default:
            return "bg-gray-100 text-gray-800";
    }
};
const getStatusColor = (status) => {
    const st = (status || "").toLowerCase();
    switch (st) {
        case "approved":
            return "bg-green-100 text-green-800";
        case "rejected":
            return "bg-red-100 text-red-800";
        default:
            return "bg-yellow-100 text-yellow-800";
    }
};
const formatCategory = (category) => {
    if (!category)
        return "General";
    return category
        .toLowerCase()
        .split("-")
        .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
        .join(" ");
};
const AchievementReviewCard = ({ achievement, onStatusUpdate }) => {
    const [isUpdating, setIsUpdating] = useState(false);
    const categoryClass = getCategoryColor(achievement.category);
    const statusClass = getStatusColor(achievement.status);
    const statusLower = (achievement.status || "pending").toLowerCase();
    const docUrl = resolveAssetUrl(achievement.proofDocumentUrl || achievement.documentUrl || achievement.documentURL);
    const formattedDate = achievement.date || achievement.createdAt
        ? new Date(achievement.date || achievement.createdAt).toLocaleDateString()
        : "Recently";
    const handleStatusUpdate = async (status) => {
        setIsUpdating(true);
        try {
            if (status === "approved") {
                await achievementService.approve(achievement.id || achievement._id);
            }
            else {
                await achievementService.reject(achievement.id || achievement._id);
            }
            toast.success(`Achievement ${status} successfully!`);
            onStatusUpdate();
        }
        catch (err) {
            toast.error(err.message || "Failed to update status");
        }
        finally {
            setIsUpdating(false);
        }
    };
    return (<Card className="overflow-hidden">
      <CardHeader className="p-4 pb-2">
        <div className="flex justify-between items-start">
          <CardTitle className="text-lg">{achievement.title}</CardTitle>
          <Badge className={categoryClass}>
            {formatCategory(achievement.category)}
          </Badge>
        </div>
        <CardDescription className="flex items-center mt-1">
          <User className="h-3 w-3 mr-1"/>
          {achievement.studentName} ({achievement.rollNo})
        </CardDescription>
        <CardDescription className="text-xs mt-1">
          Branch: {achievement.branch} | Year: {achievement.year} | Date: {formattedDate}
        </CardDescription>
      </CardHeader>
      <CardContent className="p-4 pt-2">
        <p className="text-gray-600 text-sm">
          {achievement.description}
        </p>
      </CardContent>
      <CardFooter className="p-4 pt-0 flex flex-col items-start">
        <div className="flex items-center justify-between w-full">
          <Badge className={statusClass}>
            {statusLower.charAt(0).toUpperCase() + statusLower.slice(1)}
          </Badge>
          <div className="flex space-x-2">
            {docUrl && (<>
                <Button variant="outline" size="sm" className="h-8" asChild>
                  <a href={docUrl} target="_blank" rel="noopener noreferrer">
                    <Eye className="h-3.5 w-3.5 mr-1"/>
                    View
                  </a>
                </Button>
                <Button variant="outline" size="sm" className="h-8" asChild>
                  <a href={docUrl} download={achievement.documentName || "document"}>
                    <Download className="h-3.5 w-3.5 mr-1"/>
                    Download
                  </a>
                </Button>
              </>)}
          </div>
        </div>
        
        {statusLower === "pending" && (<div className="flex space-x-3 mt-4 w-full">
            <Button variant="outline" className="flex-1 bg-green-50 hover:bg-green-100 text-green-700 border-green-200" onClick={() => handleStatusUpdate("approved")} disabled={isUpdating}>
              <CheckCircle className="h-4 w-4 mr-2"/>
              Approve
            </Button>
            <Button variant="outline" className="flex-1 bg-red-50 hover:bg-red-100 text-red-700 border-red-200" onClick={() => handleStatusUpdate("rejected")} disabled={isUpdating}>
              <XCircle className="h-4 w-4 mr-2"/>
              Reject
            </Button>
          </div>)}
      </CardFooter>
    </Card>);
};
export default AchievementReviewCard;
