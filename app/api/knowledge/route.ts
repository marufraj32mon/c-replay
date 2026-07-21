import { NextRequest, NextResponse } from "next/server";
import { supabase } from "@/lib/supabase";
import { checkAuth } from "@/lib/auth";

// GET: Fetch knowledge base entries
export async function GET(request: NextRequest) {
  const isAuthenticated = await checkAuth();
  if (!isAuthenticated) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { searchParams } = new URL(request.url);
  const category = searchParams.get("category");
  const search = searchParams.get("search");

  let query = supabase
    .from("knowledge_base")
    .select("*")
    .order("priority", { ascending: false })
    .order("created_at", { ascending: false });

  if (category && category !== "all") {
    query = query.eq("category", category);
  }

  if (search) {
    query = query.or(
      `question.ilike.%${search}%,answer.ilike.%${search}%,category.ilike.%${search}%`
    );
  }

  const { data, error } = await query;

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({ entries: data || [] });
}

// POST: Add a new knowledge base entry
export async function POST(request: NextRequest) {
  const isAuthenticated = await checkAuth();
  if (!isAuthenticated) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = await request.json();
    const { action, entries } = body;

    if (action === "import_json" && Array.isArray(entries)) {
      const toInsert = entries.map(
        (e: Record<string, unknown>) => ({
          question: String(e.question || ""),
          answer: String(e.answer || ""),
          category: String(e.category || "general"),
          priority: Number(e.priority) || 0,
        })
      );

      const { error } = await supabase.from("knowledge_base").insert(toInsert);

      if (error) {
        return NextResponse.json({ error: error.message }, { status: 500 });
      }

      return NextResponse.json({ success: true, count: toInsert.length });
    }

    if (action === "import_csv" && Array.isArray(entries)) {
      const toInsert = entries.map((e: Record<string, unknown>) => ({
        question: String(e.question || ""),
        answer: String(e.answer || ""),
        category: String(e.category || "general"),
        priority: parseInt(String(e.priority || "0")) || 0,
      }));

      const { error } = await supabase.from("knowledge_base").insert(toInsert);

      if (error) {
        return NextResponse.json({ error: error.message }, { status: 500 });
      }

      return NextResponse.json({ success: true, count: toInsert.length });
    }

    // Single entry
    const { question, answer, category, priority } = body;

    if (!question || !answer) {
      return NextResponse.json(
        { error: "Question and answer are required" },
        { status: 400 }
      );
    }

    const { data, error } = await supabase
      .from("knowledge_base")
      .insert({
        question: String(question),
        answer: String(answer),
        category: String(category || "general"),
        priority: Number(priority) || 0,
      })
      .select()
      .single();

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    return NextResponse.json({ success: true, entry: data });
  } catch {
    return NextResponse.json({ error: "Invalid request" }, { status: 400 });
  }
}

// PUT: Update a knowledge base entry
export async function PUT(request: NextRequest) {
  const isAuthenticated = await checkAuth();
  if (!isAuthenticated) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = await request.json();
    const { id, question, answer, category, priority, is_active } = body;

    if (!id) {
      return NextResponse.json({ error: "ID is required" }, { status: 400 });
    }

    const updates: Record<string, unknown> = {
      updated_at: new Date().toISOString(),
    };
    if (question !== undefined) updates.question = String(question);
    if (answer !== undefined) updates.answer = String(answer);
    if (category !== undefined) updates.category = String(category);
    if (priority !== undefined) updates.priority = Number(priority);
    if (is_active !== undefined) updates.is_active = Boolean(is_active);

    const { data, error } = await supabase
      .from("knowledge_base")
      .update(updates)
      .eq("id", id)
      .select()
      .single();

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    return NextResponse.json({ success: true, entry: data });
  } catch {
    return NextResponse.json({ error: "Invalid request" }, { status: 400 });
  }
}

// DELETE: Delete a knowledge base entry
export async function DELETE(request: NextRequest) {
  const isAuthenticated = await checkAuth();
  if (!isAuthenticated) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { searchParams } = new URL(request.url);
  const id = searchParams.get("id");

  if (!id) {
    return NextResponse.json({ error: "ID is required" }, { status: 400 });
  }

  const { error } = await supabase
    .from("knowledge_base")
    .delete()
    .eq("id", id);

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({ success: true });
}
