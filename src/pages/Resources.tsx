import { useState, useEffect } from "react";
import {
  Upload,
  Download,
  Search,
  Star,
  Filter,
  FileText,
  FileCode,
  BookOpen,
  MoreHorizontal,
  Calendar,
  Eye,
  FolderOpen,
  Loader2,
} from "lucide-react";
import { toast } from "sonner";
import { resourceApi, ResourceData } from "@/services/api";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";

interface Resource {
  id: string;
  fileName: string;
  course: string;
  teacher?: string;
  type: "Notes" | "Past Paper" | "Handout" | "Assignment";
  uploadDate: Date;
  downloads: number;
  views: number;
  rating: number;
  fileSize: string;
}

// Helper to get icon based on type
const getFileIcon = (type: string) => {
  switch (type) {
    case "Notes":
      return <BookOpen className="h-6 w-6 text-blue-600" />;
    case "Past Paper":
      return <FileText className="h-6 w-6 text-red-600" />;
    case "Assignment":
      return <FileCode className="h-6 w-6 text-emerald-600" />;
    default:
      return <FolderOpen className="h-6 w-6 text-orange-600" />;
  }
};

const getFileColor = (type: string) => {
  switch (type) {
    case "Notes":
      return "bg-blue-50 border-blue-100";
    case "Past Paper":
      return "bg-red-50 border-red-100";
    case "Assignment":
      return "bg-emerald-50 border-emerald-100";
    default:
      return "bg-orange-50 border-orange-100";
  }
};

export default function Resources() {
  const [resources, setResources] = useState<ResourceData[]>([]);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [filterType, setFilterType] = useState<string>("all");
  const [uploadOpen, setUploadOpen] = useState(false);

  // Form state
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [course, setCourse] = useState("");
  const [type, setType] = useState("");
  const [teacher, setTeacher] = useState("");

  // Fetch resources on mount and when filters change
  useEffect(() => {
    fetchResources();
  }, []);

  const fetchResources = async () => {
    try {
      setLoading(true);
      const data = await resourceApi.getResources();
      setResources(data);
    } catch (error) {
      console.error("Error fetching resources:", error);
      toast.error("Failed to load resources");
    } finally {
      setLoading(false);
    }
  };

  const handleFileUpload = async () => {
    if (!selectedFile || !course || !type) {
      toast.error("Please fill in all required fields");
      return;
    }

    try {
      setUploading(true);

      const formData = new FormData();
      formData.append("file", selectedFile);
      formData.append("course", course);
      formData.append("type", type);
      if (teacher) formData.append("teacher", teacher);

      await resourceApi.uploadResource(formData);

      toast.success("File uploaded successfully!");

      // Reset form
      setSelectedFile(null);
      setCourse("");
      setType("");
      setTeacher("");
      setUploadOpen(false);

      // Refresh resources list
      fetchResources();
    } catch (error: any) {
      console.error("Error uploading file:", error);
      toast.error(error.message || "Failed to upload file");
    } finally {
      setUploading(false);
    }
  };

  const filteredResources = resources.filter((resource) => {
    const matchesSearch =
      resource.file_name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      resource.course.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesFilter = filterType === "all" || resource.type === filterType;
    return matchesSearch && matchesFilter;
  });

  const handleDownload = async (resource: ResourceData) => {
    window.open(resource.drive_url, "_blank");
  };

  return (
    <div className="min-h-screen bg-slate-50/50 px-6 md:px-8 py-6 md:py-8">
      {/* 1. Header Section */}
      <div className="mb-8 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-slate-900">
            Resource Library
          </h1>
          <p className="text-slate-500 mt-1">
            Access and share study materials, past papers, and notes.
          </p>
        </div>

        <Dialog open={uploadOpen} onOpenChange={setUploadOpen}>
          <DialogTrigger asChild>
            <Button
              size="lg"
              className="bg-[#1e3a5f] hover:bg-[#152a45] text-white shadow-sm"
            >
              <Upload className="h-4 w-4 mr-2" />
              Upload Resource
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-md">
            <DialogHeader>
              <DialogTitle>Upload Resource</DialogTitle>
              <DialogDescription>
                Share notes or papers. Please ensure content is legible.
              </DialogDescription>
            </DialogHeader>
            <div className="space-y-4 py-4">
              <div className="grid w-full max-w-sm items-center gap-1.5">
                <Label htmlFor="file">File (PDF or DOCX only) *</Label>
                <Input
                  id="file"
                  type="file"
                  accept=".pdf,.docx,.doc"
                  className="cursor-pointer"
                  onChange={(e) => setSelectedFile(e.target.files?.[0] || null)}
                />
                {selectedFile && (
                  <p className="text-xs text-slate-500">
                    Selected: {selectedFile.name}
                  </p>
                )}
              </div>
              <div className="space-y-1">
                <Label htmlFor="course">Course Name *</Label>
                <Input
                  id="course"
                  placeholder="e.g. Object Oriented Programming"
                  value={course}
                  onChange={(e) => setCourse(e.target.value)}
                />
              </div>
              <div className="space-y-1">
                <Label htmlFor="teacher">Teacher Name (Optional)</Label>
                <Input
                  id="teacher"
                  placeholder="e.g. Dr. Ahmed"
                  value={teacher}
                  onChange={(e) => setTeacher(e.target.value)}
                />
              </div>
              <div className="space-y-1">
                <Label htmlFor="type">Document Type *</Label>
                <Select value={type} onValueChange={setType}>
                  <SelectTrigger id="type">
                    <SelectValue placeholder="Select type" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Notes">Notes</SelectItem>
                    <SelectItem value="Past Paper">Past Paper</SelectItem>
                    <SelectItem value="Handout">Handout</SelectItem>
                    <SelectItem value="Assignment">Assignment</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <Button
                className="w-full mt-2 bg-[#1e3a5f] hover:bg-[#152a45]"
                onClick={handleFileUpload}
                disabled={uploading || !selectedFile || !course || !type}
              >
                {uploading ? (
                  <>
                    <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                    Uploading...
                  </>
                ) : (
                  "Upload File"
                )}
              </Button>
            </div>
          </DialogContent>
        </Dialog>
      </div>

      {/* 2. Toolbar (Search & Filter) */}
      <div className="max-w-7xl mx-auto mb-8 bg-white p-4 rounded-xl border shadow-sm flex flex-col md:flex-row gap-4 items-center">
        <div className="relative flex-1 w-full">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-slate-400" />
          <Input
            placeholder="Search resources by name, course, or teacher..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-10 border-slate-200 bg-slate-50/50 focus:bg-white transition-colors"
          />
        </div>

        <div className="flex gap-2 w-full md:w-auto overflow-x-auto pb-2 md:pb-0 scrollbar-hide">
          {["all", "Notes", "Past Paper", "Assignment", "Handout"].map(
            (type) => (
              <Button
                key={type}
                variant={filterType === type ? "default" : "outline"}
                onClick={() => setFilterType(type)}
                className="rounded-full px-6 whitespace-nowrap"
                size="sm"
              >
                {type === "all" ? "All" : type}
              </Button>
            )
          )}
        </div>
      </div>

      {/* 3. Resources Grid */}
      <div className="max-w-7xl mx-auto">
        {loading ? (
          <div className="flex justify-center items-center py-20">
            <Loader2 className="h-8 w-8 animate-spin text-slate-400" />
          </div>
        ) : filteredResources.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {filteredResources.map((resource) => (
              <Card
                key={resource.id}
                className="group hover:shadow-lg hover:-translate-y-1 transition-all duration-300 border-slate-200 overflow-hidden"
              >
                <CardHeader className="p-0">
                  {/* Decorative Header Bar */}
                  <div
                    className={`h-2 w-full ${
                      resource.type === "Notes"
                        ? "bg-blue-500"
                        : resource.type === "Past Paper"
                        ? "bg-red-500"
                        : "bg-emerald-500"
                    }`}
                  />
                </CardHeader>

                <CardContent className="p-5">
                  <div className="flex justify-between items-start mb-4">
                    <div
                      className={`p-3 rounded-lg ${getFileColor(
                        resource.type
                      )}`}
                    >
                      {getFileIcon(resource.type)}
                    </div>
                    <Button
                      variant="ghost"
                      size="icon"
                      className="h-8 w-8 text-slate-400 hover:text-slate-600"
                    >
                      <MoreHorizontal className="h-4 w-4" />
                    </Button>
                  </div>

                  <div className="mb-4">
                    <h3 className="font-semibold text-slate-900 line-clamp-1 mb-1 group-hover:text-blue-600 transition-colors">
                      {resource.file_name}
                    </h3>
                    <p className="text-sm text-slate-500 line-clamp-1">
                      {resource.course}
                    </p>
                  </div>

                  <div className="flex items-center gap-2 mb-4">
                    <Badge
                      variant="secondary"
                      className="font-normal bg-slate-100 text-slate-600 hover:bg-slate-200"
                    >
                      {resource.type}
                    </Badge>
                    {resource.teacher && (
                      <span className="text-xs text-slate-400">
                        • {resource.teacher}
                      </span>
                    )}
                  </div>

                  <div className="pt-4 border-t border-slate-100 flex items-center justify-between text-slate-400 text-sm">
                    <div className="text-xs">
                      {resource.upload_date
                        ? new Date(resource.upload_date).toLocaleDateString(
                            undefined,
                            {
                              month: "short",
                              day: "numeric",
                            }
                          )
                        : "N/A"}
                    </div>
                  </div>

                  <div className="mt-4 opacity-0 opacity-100 transition-opacity duration-200">
                    <Button
                      className="w-full bg-[#1e3a5f] hover:bg-[#152a45] h-9"
                      onClick={() => handleDownload(resource)}
                    >
                      Download File
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        ) : (
          <div className="text-center py-20 bg-white rounded-xl border border-dashed border-slate-300">
            <div className="mx-auto h-12 w-12 bg-slate-100 rounded-full flex items-center justify-center mb-4 text-slate-400">
              <Search className="h-6 w-6" />
            </div>
            <h3 className="text-lg font-medium text-slate-900">
              No resources found
            </h3>
            <p className="text-slate-500 max-w-sm mx-auto mt-2 mb-6">
              We couldn't find anything matching "{searchQuery}". Try adjusting
              your filters or search terms.
            </p>
            <Button
              variant="outline"
              onClick={() => {
                setSearchQuery("");
                setFilterType("all");
              }}
            >
              Clear Filters
            </Button>
          </div>
        )}
      </div>
    </div>
  );
}
