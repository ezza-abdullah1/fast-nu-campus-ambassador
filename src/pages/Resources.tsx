import { useState } from "react";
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
} from "lucide-react";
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

const mockResources: Resource[] = [
  {
    id: "1",
    fileName: "OOP Lecture Notes - Week 1",
    course: "Object Oriented Programming",
    teacher: "Dr. Ahmed",
    type: "Notes",
    uploadDate: new Date("2024-01-15"),
    downloads: 125,
    views: 340,
    rating: 4.5,
    fileSize: "2.4 MB",
  },
  {
    id: "2",
    fileName: "DSA Past Paper - Fall 2023",
    course: "Data Structures & Algorithms",
    type: "Past Paper",
    uploadDate: new Date("2024-01-10"),
    downloads: 890,
    views: 1200,
    rating: 4.8,
    fileSize: "1.1 MB",
  },
  {
    id: "3",
    fileName: "Lab Manual 04 - Pointers",
    course: "Programming Fundamentals",
    type: "Assignment",
    uploadDate: new Date("2024-02-01"),
    downloads: 56,
    views: 110,
    rating: 4.2,
    fileSize: "500 KB",
  },
  {
    id: "4",
    fileName: "Calculus II - Integration Rules",
    course: "Calculus II",
    type: "Handout",
    uploadDate: new Date("2024-02-05"),
    downloads: 210,
    views: 450,
    rating: 4.7,
    fileSize: "1.8 MB",
  },
];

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
  const [resources] = useState<Resource[]>(mockResources);
  const [searchQuery, setSearchQuery] = useState("");
  const [filterType, setFilterType] = useState<string>("all");
  const [uploadOpen, setUploadOpen] = useState(false);

  const filteredResources = resources.filter((resource) => {
    const matchesSearch =
      resource.fileName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      resource.course.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesFilter = filterType === "all" || resource.type === filterType;
    return matchesSearch && matchesFilter;
  });

  return (
    <div className="min-h-screen bg-slate-50/50 p-6 md:p-8">
      {/* 1. Header Section */}
      <div className="max-w-7xl mx-auto mb-8 flex flex-col md:flex-row md:items-center justify-between gap-4">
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
                <Label htmlFor="file">File</Label>
                <Input id="file" type="file" className="cursor-pointer" />
              </div>
              <div className="space-y-1">
                <Label htmlFor="course">Course Name</Label>
                <Input
                  id="course"
                  placeholder="e.g. Object Oriented Programming"
                />
              </div>
              <div className="space-y-1">
                <Label htmlFor="type">Document Type</Label>
                <Select>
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
                onClick={() => setUploadOpen(false)}
              >
                Upload File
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
        {filteredResources.length > 0 ? (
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
                      {resource.fileName}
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
                    <span className="text-xs text-slate-400">
                      • {resource.fileSize}
                    </span>
                  </div>

                  <div className="pt-4 border-t border-slate-100 flex items-center justify-between text-slate-400 text-sm">
                    <div className="flex items-center gap-3">
                      <div className="flex items-center gap-1">
                        <Download className="h-3.5 w-3.5" />
                        <span className="text-xs">{resource.downloads}</span>
                      </div>
                      <div className="flex items-center gap-1">
                        <Star className="h-3.5 w-3.5 fill-current text-yellow-400" />
                        <span className="text-xs text-slate-600">
                          {resource.rating}
                        </span>
                      </div>
                    </div>
                    <div className="text-xs">
                      {resource.uploadDate.toLocaleDateString(undefined, {
                        month: "short",
                        day: "numeric",
                      })}
                    </div>
                  </div>

                  <div className="mt-4 opacity-0 group-hover:opacity-100 transition-opacity duration-200">
                    <Button className="w-full bg-[#1e3a5f] hover:bg-[#152a45] h-9">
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
