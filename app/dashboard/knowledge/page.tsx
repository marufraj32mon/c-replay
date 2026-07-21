"use client";

import React, { useEffect, useState, useCallback } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Select } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogCloseButton,
} from "@/components/ui/dialog";
import {
  Plus,
  Upload,
  Trash2,
  Edit3,
  Search,
  BookOpen,
  Loader2,
} from "lucide-react";
import { toast } from "sonner";
import type { KnowledgeEntry } from "@/types";

export default function KnowledgePage() {
  const [entries, setEntries] = useState<KnowledgeEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [category, setCategory] = useState("all");
  const [search, setSearchInput] = useState("");
  const [searchQuery, setSearchQuery] = useState("");

  // Form state
  const [formOpen, setFormOpen] = useState(false);
  const [editingEntry, setEditingEntry] = useState<KnowledgeEntry | null>(null);
  const [formQuestion, setFormQuestion] = useState("");
  const [formAnswer, setFormAnswer] = useState("");
  const [formCategory, setFormCategory] = useState("general");
  const [formPriority, setFormPriority] = useState("0");
  const [saving, setSaving] = useState(false);

  // Import dialog
  const [importOpen, setImportOpen] = useState(false);
  const [importType, setImportType] = useState<"json" | "csv">("json");
  const [importText, setImportText] = useState("");
  const [importing, setImporting] = useState(false);

  // Delete confirmation
  const [deleting, setDeleting] = useState<string | null>(null);

  const fetchEntries = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (category !== "all") params.set("category", category);
      if (searchQuery) params.set("search", searchQuery);
      const res = await fetch(`/api/knowledge?${params}`);
      const data = await res.json();
      setEntries(data.entries || []);
    } catch {
      toast.error("Failed to load knowledge base");
    } finally {
      setLoading(false);
    }
  }, [category, searchQuery]);

  useEffect(() => {
    fetchEntries();
  }, [fetchEntries]);

  function handleSearch(e: React.FormEvent) {
    e.preventDefault();
    setSearchQuery(search);
  }

  function openAddForm() {
    setEditingEntry(null);
    setFormQuestion("");
    setFormAnswer("");
    setFormCategory("general");
    setFormPriority("0");
    setFormOpen(true);
  }

  function openEditForm(entry: KnowledgeEntry) {
    setEditingEntry(entry);
    setFormQuestion(entry.question);
    setFormAnswer(entry.answer);
    setFormCategory(entry.category);
    setFormPriority(entry.priority.toString());
    setFormOpen(true);
  }

  async function handleSave() {
    if (!formQuestion.trim() || !formAnswer.trim()) {
      toast.error("Question and answer are required");
      return;
    }

    setSaving(true);
    try {
      if (editingEntry) {
        // Update
        const res = await fetch("/api/knowledge", {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            id: editingEntry.id,
            question: formQuestion,
            answer: formAnswer,
            category: formCategory,
            priority: parseInt(formPriority) || 0,
          }),
        });
        const data = await res.json();
        if (data.success) {
          toast.success("Entry updated");
          setFormOpen(false);
          fetchEntries();
        } else {
          toast.error(data.error || "Failed to update");
        }
      } else {
        // Create
        const res = await fetch("/api/knowledge", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            question: formQuestion,
            answer: formAnswer,
            category: formCategory,
            priority: parseInt(formPriority) || 0,
          }),
        });
        const data = await res.json();
        if (data.success) {
          toast.success("Entry added");
          setFormOpen(false);
          fetchEntries();
        } else {
          toast.error(data.error || "Failed to add");
        }
      }
    } catch {
      toast.error("Something went wrong");
    } finally {
      setSaving(false);
    }
  }

  async function handleToggleActive(entry: KnowledgeEntry) {
    try {
      const res = await fetch("/api/knowledge", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          id: entry.id,
          is_active: !entry.is_active,
        }),
      });
      const data = await res.json();
      if (data.success) {
        fetchEntries();
      }
    } catch {
      toast.error("Failed to update");
    }
  }

  async function handleDelete(id: string) {
    setDeleting(id);
    try {
      const res = await fetch(`/api/knowledge?id=${id}`, { method: "DELETE" });
      const data = await res.json();
      if (data.success) {
        toast.success("Entry deleted");
        fetchEntries();
      } else {
        toast.error(data.error || "Failed to delete");
      }
    } catch {
      toast.error("Failed to delete");
    } finally {
      setDeleting(null);
    }
  }

  function handleImport() {
    if (!importText.trim()) {
      toast.error("Paste your data first");
      return;
    }

    setImporting(true);
    try {
      let entries: unknown[] = [];
      const action = importType === "json" ? "import_json" : "import_csv";

      if (importType === "json") {
        const parsed = JSON.parse(importText);
        entries = Array.isArray(parsed) ? parsed : [parsed];
      } else {
        // Parse CSV
        const lines = importText.trim().split("\n");
        if (lines.length < 2) {
          toast.error("CSV must have a header row and at least one data row");
          setImporting(false);
          return;
        }
        const headers = lines[0].split(",").map((h) => h.trim().toLowerCase());
        entries = lines.slice(1).map((line) => {
          const values = line.split(",").map((v) => v.trim());
          const obj: Record<string, string> = {};
          headers.forEach((h, i) => {
            obj[h] = values[i] || "";
          });
          return obj;
        });
      }

      fetch("/api/knowledge", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action, entries }),
      })
        .then((res) => res.json())
        .then((data) => {
          if (data.success) {
            toast.success(`Imported ${data.count} entries`);
            setImportOpen(false);
            setImportText("");
            fetchEntries();
          } else {
            toast.error(data.error || "Import failed");
          }
        })
        .catch(() => toast.error("Import failed"));
    } catch {
      toast.error("Invalid data format");
    } finally {
      setImporting(false);
    }
  }

  // Get unique categories
  const categories = [
    ...new Set(entries.map((e) => e.category)),
  ].sort();

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold">Knowledge Base</h2>
          <p className="text-muted-foreground text-sm mt-1">
            {entries.length} entries — AI uses this to answer comments
          </p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" size="sm" onClick={() => setImportOpen(true)}>
            <Upload className="h-4 w-4 mr-2" />
            Import
          </Button>
          <Button size="sm" onClick={openAddForm}>
            <Plus className="h-4 w-4 mr-2" />
            Add Entry
          </Button>
        </div>
      </div>

      {/* Filters */}
      <Card>
        <CardContent className="p-4">
          <div className="flex flex-col sm:flex-row gap-3">
            <form onSubmit={handleSearch} className="flex-1 flex gap-2">
              <div className="relative flex-1">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="Search knowledge base..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  className="pl-9"
                />
              </div>
              <Button type="submit" size="sm">
                Search
              </Button>
            </form>
            <Select
              options={[
                { value: "all", label: "All Categories" },
                ...categories.map((c) => ({ value: c, label: c })),
              ]}
              value={category}
              onChange={(e) => {
                setCategory(e.target.value);
              }}
              className="w-full sm:w-48"
            />
          </div>
        </CardContent>
      </Card>

      {/* Entries Table */}
      <Card>
        <CardContent className="p-0">
          {loading ? (
            <div className="flex items-center justify-center py-12">
              <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
            </div>
          ) : entries.length === 0 ? (
            <div className="text-center py-12 text-muted-foreground">
              <BookOpen className="h-12 w-12 mx-auto mb-3 opacity-50" />
              <p>No knowledge base entries found</p>
              <p className="text-sm mt-1">
                Add entries manually or import from JSON/CSV
              </p>
            </div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="w-12">Active</TableHead>
                  <TableHead>Question</TableHead>
                  <TableHead className="hidden md:table-cell">Answer</TableHead>
                  <TableHead className="hidden sm:table-cell">Category</TableHead>
                  <TableHead className="hidden lg:table-cell">Priority</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {entries.map((entry) => (
                  <TableRow key={entry.id}>
                    <TableCell>
                      <Switch
                        checked={entry.is_active}
                        onCheckedChange={() => handleToggleActive(entry)}
                      />
                    </TableCell>
                    <TableCell className="max-w-[200px] truncate font-medium">
                      {entry.question}
                    </TableCell>
                    <TableCell className="hidden md:table-cell max-w-[250px] truncate text-muted-foreground">
                      {entry.answer}
                    </TableCell>
                    <TableCell className="hidden sm:table-cell">
                      <Badge variant="outline">{entry.category}</Badge>
                    </TableCell>
                    <TableCell className="hidden lg:table-cell">
                      {entry.priority}
                    </TableCell>
                    <TableCell className="text-right">
                      <div className="flex items-center justify-end gap-1">
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-8 w-8"
                          onClick={() => openEditForm(entry)}
                        >
                          <Edit3 className="h-4 w-4" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-8 w-8 text-destructive"
                          onClick={() => handleDelete(entry.id)}
                          disabled={deleting === entry.id}
                        >
                          {deleting === entry.id ? (
                            <Loader2 className="h-4 w-4 animate-spin" />
                          ) : (
                            <Trash2 className="h-4 w-4" />
                          )}
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>

      {/* Add/Edit Form Dialog */}
      <Dialog
        open={formOpen}
        onOpenChange={(open) => !open && setFormOpen(false)}
      >
        <DialogContent>
          <DialogCloseButton onClose={() => setFormOpen(false)} />
          <DialogHeader>
            <DialogTitle>
              {editingEntry ? "Edit Knowledge Entry" : "Add Knowledge Entry"}
            </DialogTitle>
            <DialogDescription>
              The AI will use this information to answer customer comments.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 mt-4">
            <div>
              <label className="text-sm font-medium mb-1.5 block">Question</label>
              <Textarea
                placeholder="e.g., What is the price of Product X?"
                value={formQuestion}
                onChange={(e) => setFormQuestion(e.target.value)}
                rows={3}
              />
            </div>
            <div>
              <label className="text-sm font-medium mb-1.5 block">Answer</label>
              <Textarea
                placeholder="e.g., Product X costs ৳1500. You can order from our website."
                value={formAnswer}
                onChange={(e) => setFormAnswer(e.target.value)}
                rows={3}
              />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="text-sm font-medium mb-1.5 block">Category</label>
                <Input
                  placeholder="e.g., pricing, shipping"
                  value={formCategory}
                  onChange={(e) => setFormCategory(e.target.value)}
                />
              </div>
              <div>
                <label className="text-sm font-medium mb-1.5 block">Priority</label>
                <Input
                  type="number"
                  placeholder="0"
                  value={formPriority}
                  onChange={(e) => setFormPriority(e.target.value)}
                />
              </div>
            </div>
            <Button className="w-full" onClick={handleSave} disabled={saving}>
              {saving && <Loader2 className="h-4 w-4 mr-2 animate-spin" />}
              {editingEntry ? "Update Entry" : "Add Entry"}
            </Button>
          </div>
        </DialogContent>
      </Dialog>

      {/* Import Dialog */}
      <Dialog
        open={importOpen}
        onOpenChange={(open) => !open && setImportOpen(false)}
      >
        <DialogContent>
          <DialogCloseButton onClose={() => setImportOpen(false)} />
          <DialogHeader>
            <DialogTitle>Import Knowledge Base</DialogTitle>
            <DialogDescription>
              Paste JSON array or CSV data to bulk import entries.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 mt-4">
            <div className="flex gap-2">
              <Button
                variant={importType === "json" ? "default" : "outline"}
                size="sm"
                onClick={() => setImportType("json")}
              >
                JSON
              </Button>
              <Button
                variant={importType === "csv" ? "default" : "outline"}
                size="sm"
                onClick={() => setImportType("csv")}
              >
                CSV
              </Button>
            </div>

            {importType === "json" ? (
              <div className="space-y-2">
                <p className="text-xs text-muted-foreground">
                  Format: Array of objects with &quot;question&quot;, &quot;answer&quot;, &quot;category&quot;
                  (optional), &quot;priority&quot; (optional) fields.
                </p>
                <Textarea
                  placeholder='[{"question":"...","answer":"...","category":"general"}]'
                  value={importText}
                  onChange={(e) => setImportText(e.target.value)}
                  rows={8}
                  className="font-mono text-xs"
                />
              </div>
            ) : (
              <div className="space-y-2">
                <p className="text-xs text-muted-foreground">
                  CSV with headers: question, answer, category, priority
                </p>
                <Textarea
                  placeholder='question,answer,category,priority\n"What is the price?","It costs ৳1500",pricing,5'
                  value={importText}
                  onChange={(e) => setImportText(e.target.value)}
                  rows={8}
                  className="font-mono text-xs"
                />
              </div>
            )}

            <Button className="w-full" onClick={handleImport} disabled={importing}>
              {importing && <Loader2 className="h-4 w-4 mr-2 animate-spin" />}
              <Upload className="h-4 w-4 mr-2" />
              Import {importType.toUpperCase()}
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}