import { useState } from "react";
import { Upload, Download, Search, Star, Filter } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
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
  type: string;
  uploadDate: Date;
  downloads: number;
  rating: number;
}

const mockResources: Resource[] = [
  {
    id: "1",
    fileName: "OOP Lecture Notes - Week 1",
    course: "Object Oriented Programming",
    teacher: "Dr. Ahmed",
    type: "Notes",
    uploadDate: new Date("2024-01-15"),
    downloads: 45,
    rating: 4.5,
  },
  {
    id: "2",
    fileName: "DSA Past Paper - Fall 2023",
    course: "Data Structures & Algorithms",
    type: "Past Paper",
    uploadDate: new Date("2024-01-10"),
    downloads: 78,
    rating: 4.8,
  },
];

export default function Resources() {
  const [resources] = useState<Resource[]>(mockResources);
  const [searchQuery, setSearchQuery] = useState("");
  const [filterType, setFilterType] = useState<string>("all");
  const [uploadOpen, setUploadOpen] = useState(false);

  const filteredResources = resources.filter((resource) => {
    const matchesSearch = resource.fileName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      resource.course.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesFilter = filterType === "all" || resource.type === filterType;
    return matchesSearch && matchesFilter;
  });

  return (
    <div className="min-h-screen p-8">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-4xl font-bold mb-2">Resource Hub</h1>
        <p className="text-muted-foreground">
          Share and access study materials, notes, and past papers
        </p>
      </div>

      {/* Actions Bar */}
      <div className="flex flex-col md:flex-row gap-4 mb-8">
        <div className="flex-1 relative">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Search resources..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-10"
          />
        </div>
        <Select value={filterType} onValueChange={setFilterType}>
          <SelectTrigger className="w-full md:w-48">
            <Filter className="h-4 w-4 mr-2" />
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Types</SelectItem>
            <SelectItem value="Notes">Notes</SelectItem>
            <SelectItem value="Past Paper">Past Papers</SelectItem>
            <SelectItem value="Handout">Handouts</SelectItem>
            <SelectItem value="Assignment">Assignments</SelectItem>
          </SelectContent>
        </Select>
        <Dialog open={uploadOpen} onOpenChange={setUploadOpen}>
          <DialogTrigger asChild>
            <Button className="w-full md:w-auto">
              <Upload className="h-4 w-4 mr-2" />
              Upload Resource
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-md">
            <DialogHeader>
              <DialogTitle>Upload Resource</DialogTitle>
              <DialogDescription>
                Share your study materials with fellow students
              </DialogDescription>
            </DialogHeader>
            <div className="space-y-4 py-4">
              <div className="space-y-2">
                <Label htmlFor="file">File</Label>
                <Input id="file" type="file" />
              </div>
              <div className="space-y-2">
                <Label htmlFor="course">Course Name</Label>
                <Input id="course" placeholder="e.g., Object Oriented Programming" />
              </div>
              <div className="space-y-2">
                <Label htmlFor="teacher">Teacher (Optional)</Label>
                <Input id="teacher" placeholder="e.g., Dr. Ahmed" />
              </div>
              <div className="space-y-2">
                <Label htmlFor="type">Type</Label>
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
              <Button className="w-full">Upload</Button>
            </div>
          </DialogContent>
        </Dialog>
      </div>

      {/* Resources Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredResources.map((resource) => (
          <Card key={resource.id} className="card-interactive">
            <CardHeader>
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  <CardTitle className="text-lg mb-1">{resource.fileName}</CardTitle>
                  <CardDescription>{resource.course}</CardDescription>
                </div>
                <div className="flex items-center gap-1 text-sm">
                  <Star className="h-4 w-4 fill-yellow-400 text-yellow-400" />
                  <span className="font-medium">{resource.rating}</span>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                <div className="flex items-center justify-between text-sm text-muted-foreground">
                  <span>{resource.type}</span>
                  <span>{resource.downloads} downloads</span>
                </div>
                {resource.teacher && (
                  <p className="text-sm text-muted-foreground">
                    Teacher: {resource.teacher}
                  </p>
                )}
                <p className="text-xs text-muted-foreground">
                  Uploaded: {resource.uploadDate.toLocaleDateString()}
                </p>
                <Button className="w-full" variant="outline">
                  <Download className="h-4 w-4 mr-2" />
                  Download
                </Button>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {filteredResources.length === 0 && (
        <div className="text-center py-12">
          <p className="text-muted-foreground">No resources found matching your search.</p>
        </div>
      )}
    </div>
  );
}
