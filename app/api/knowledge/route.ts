import { NextRequest, NextResponse } from "next/server";
import { supabase } from "@/lib/supabase";
import { checkAuth } from "@/lib/auth";

type KnowledgeInput = {
  question?: unknown;
  answer?: unknown;
  category?: unknown;
  priority?: unknown;
  is_active?: unknown;
};

function getPriority(value: unknown): number {
  const priority = Number.parseInt(String(value ?? "0"), 10);
  return Number.isNaN(priority) ? 0 : priority;
}

function formatEntry(entry: KnowledgeInput) {
  return {
    question: String(entry.question ?? "").trim(),
    answer: String(entry.answer ?? "").trim(),
    category: String(entry.category ?? "general").trim() || "general",
    priority: getPriority(entry.priority),
  };
}

// GET: Fetch knowledge-base entries
export async function GET(request: NextRequest) {
  try {
    const isAuthenticated = await checkAuth();

    if (!isAuthenticated) {
      return NextResponse.json(
        { error: "Unauthorized" },
        { status: 401 }
      );
    }

    const { searchParams } = new URL(request.url);
    const category = searchParams.get("category");
    const search = searchParams.get("search")?.trim();

    let query = supabase
      .from("knowledge_base")
      .select("*")
      .order("priority", { ascending: false })
      .order("created_at", { ascending: false });

    if (category && category !== "all") {
      query = query.eq("category", category);
    }

    if (search) {
      // Prevent special PostgREST filter characters from breaking the query
      const safeSearch = search.replace(/[,%()]/g, " ").trim();

      if (safeSearch) {
        query = query.or(
          `question.ilike.%${safeSearch}%,answer.ilike.%${safeSearch}%,category.ilike.%${safeSearch}%`
        );
      }
    }

    const { data, error } = await query;

    if (error) {
      console.error("GET knowledge error:", error.message);

      return NextResponse.json(
        { error: error.message },
        { status: 500 }
      );
    }

    return NextResponse.json({
      success: true,
      entries: data ?? [],
    });
  } catch (error) {
    console.error("GET knowledge unexpected error:", error);

    return NextResponse.json(
      { error: "Failed to fetch knowledge entries" },
      { status: 500 }
    );
  }
}

// POST: Create or import knowledge-base entries
export async function POST(request: NextRequest) {
  try {
    const isAuthenticated = await checkAuth();

    if (!isAuthenticated) {
      return NextResponse.json(
        { error: "Unauthorized" },
        { status: 401 }
      );
    }

    const body = await request.json();
    const { action, entries } = body;

    // JSON and CSV imports use the same validated format
    if (
      (action === "import_json" || action === "import_csv") &&
      Array.isArray(entries)
    ) {
      const toInsert = (entries as KnowledgeInput[])
        .map(formatEntry)
        .filter((entry) => entry.question && entry.answer);

      if (toInsert.length === 0) {
        return NextResponse.json(
          { error: "No valid entries found. Question and answer are required." },
          { status: 400 }
        );
      }

      const { data, error } = await supabase
        .from("knowledge_base")
        .insert(toInsert)
        .select();

      if (error) {
        console.error("Import knowledge error:", error.message);

        return NextResponse.json(
          { error: error.message },
          { status: 500 }
        );
      }

      return NextResponse.json({
        success: true,
        count: data?.length ?? toInsert.length,
        entries: data ?? [],
      });
    }

    // Create a single entry
    const entry = formatEntry(body as KnowledgeInput);

    if (!entry.question || !entry.answer) {
      return NextResponse.json(
        { error: "Question and answer are required" },
        { status: 400 }
      );
    }

    const { data, error } = await supabase
      .from("knowledge_base")
      .insert(entry)
      .select()
      .single();

    if (error) {
      console.error("Create knowledge error:", error.message);

      return NextResponse.json(
        { error: error.message },
        { status: 500 }
      );
    }

    return NextResponse.json(
      {
        success: true,
        entry: data,
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("POST knowledge error:", error);

    return NextResponse.json(
      { error: "Invalid request body" },
      { status: 400 }
    );
  }
}

// PUT: Update a knowledge-base entry
export async function PUT(request: NextRequest) {
  try {
    const isAuthenticated = await checkAuth();

    if (!isAuthenticated) {
      return NextResponse.json(
        { error: "Unauthorized" },
        { status: 401 }
      );
    }

    const body = await request.json();
    const { id, question, answer, category, priority, is_active } = body;

    if (!id || typeof id !== "string") {
      return NextResponse.json(
        { error: "Valid ID is required" },
        { status: 400 }
      );
    }

    const updates: Record<string, string | number | boolean> = {
      updated_at: new Date().toISOString(),
    };

    if (question !== undefined) {
      const formattedQuestion = String(question).trim();

      if (!formattedQuestion) {
        return NextResponse.json(
          { error: "Question cannot be empty" },
          { status: 400 }
        );
      }

      updates.question = formattedQuestion;
    }

    if (answer !== undefined) {
      const formattedAnswer = String(answer).trim();

      if (!formattedAnswer) {
        return NextResponse.json(
          { error: "Answer cannot be empty" },
          { status: 400 }
        );
      }

      updates.answer = formattedAnswer;
    }

    if (category !== undefined) {
      updates.category = String(category).trim() || "general";
    }

    if (priority !== undefined) {
      updates.priority = getPriority(priority);
    }

    if (is_active !== undefined) {
      updates.is_active =
        is_active === true ||
        is_active === "true" ||
        is_active === 1 ||
        is_active === "1";
    }

    const { data, error } = await supabase
      .from("knowledge_base")
      .update(updates)
      .eq("id", id)
      .select()
      .maybeSingle();

    if (error) {
      console.error("Update knowledge error:", error.message);

      return NextResponse.json(
        { error: error.message },
        { status: 500 }
      );
    }

    if (!data) {
      return NextResponse.json(
        { error: "Knowledge entry not found" },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      entry: data,
    });
  } catch (error) {
    console.error("PUT knowledge error:", error);

    return NextResponse.json(
      { error: "Invalid request body" },
      { status: 400 }
    );
  }
}

// DELETE: Delete a knowledge-base entry
export async function DELETE(request: NextRequest) {
  try {
    const isAuthenticated = await checkAuth();

    if (!isAuthenticated) {
      return NextResponse.json(
        { error: "Unauthorized" },
        { status: 401 }
      );
    }

    const { searchParams } = new URL(request.url);
    const id = searchParams.get("id");

    if (!id) {
      return NextResponse.json(
        { error: "ID is required" },
        { status: 400 }
      );
    }

    const { data, error } = await supabase
      .from("knowledge_base")
      .delete()
      .eq("id", id)
      .select("id")
      .maybeSingle();

    if (error) {
      console.error("Delete knowledge error:", error.message);

      return NextResponse.json(
        { error: error.message },
        { status: 500 }
      );
    }

    if (!data) {
      return NextResponse.json(
        { error: "Knowledge entry not found" },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      deletedId: data.id,
    });
  } catch (error) {
    console.error("DELETE knowledge error:", error);

    return NextResponse.json(
      { error: "Failed to delete knowledge entry" },
      { status: 500 }
    );
  }
}
