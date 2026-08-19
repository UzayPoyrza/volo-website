"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { requireContentAdmin } from "@/lib/content/auth";
import { setFlashError } from "@/lib/content/flash";
import type { ContentStatus } from "@/lib/content/types";

const STATUS_BY_INTENT: Record<string, ContentStatus> = {
  draft: "draft",
  publish: "published",
  archive: "archived",
};

function value(formData: FormData, name: string): string {
  return String(formData.get(name) ?? "").trim();
}

function optionalValue(formData: FormData, name: string): string | null {
  return value(formData, name) || null;
}

function requiredValue(formData: FormData, name: string, label: string, max: number) {
  const result = value(formData, name);
  if (!result) throw new Error(`${label} is required.`);
  if (result.length > max) throw new Error(`${label} must be ${max} characters or fewer.`);
  return result;
}

function optionalLimitedValue(formData: FormData, name: string, label: string, max: number) {
  const result = optionalValue(formData, name);
  if (result && result.length > max) {
    throw new Error(`${label} must be ${max} characters or fewer.`);
  }
  return result;
}

function statusFrom(formData: FormData): ContentStatus {
  const intent = value(formData, "intent");
  return STATUS_BY_INTENT[intent] ?? "draft";
}

function publicationDate(formData: FormData, status: ContentStatus): string | null {
  const raw = value(formData, "published_at");
  if (!raw && status !== "published") return null;
  if (!raw) return new Date().toISOString();

  const match = /^(\d{4}-\d{2}-\d{2}T\d{2}:\d{2})(:\d{2})?$/.exec(raw);
  if (!match) throw new Error("Publication date is invalid.");

  const date = new Date(`${match[1]}${match[2] ?? ":00"}Z`);
  if (!Number.isFinite(date.getTime())) throw new Error("Publication date is invalid.");
  return date.toISOString();
}

function slugify(input: string): string {
  return input
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 100);
}

async function editorError(path: string, error: unknown): Promise<never> {
  const message = error instanceof Error ? error.message : "The content could not be saved.";
  await setFlashError(message);
  redirect(`${path}?error=1`);
}

export async function saveArticle(formData: FormData) {
  const id = value(formData, "id");
  const editorPath = id ? `/dashboard/articles/${id}` : "/dashboard/articles/new";
  let destination = editorPath;
  const { supabase, user } = await requireContentAdmin();

  try {
    const status = statusFrom(formData);
    const titleEn = requiredValue(formData, "title_en", "English title", 160);
    const requestedSlug = optionalValue(formData, "slug");
    const slug = slugify(requestedSlug ?? titleEn);
    if (!slug) throw new Error("Add a title that can be used as an article address.");

    const record = {
      slug,
      title_en: titleEn,
      title_tr: optionalLimitedValue(formData, "title_tr", "Turkish title", 160),
      excerpt_en: optionalLimitedValue(formData, "excerpt_en", "English summary", 320),
      excerpt_tr: optionalLimitedValue(formData, "excerpt_tr", "Turkish summary", 320),
      body_en: requiredValue(formData, "body_en", "English article", 50000),
      body_tr: optionalLimitedValue(formData, "body_tr", "Turkish article", 50000),
      status,
      published_at: publicationDate(formData, status),
      updated_by: user.id,
    };

    if (id) {
      const { data, error } = await supabase
        .from("news_articles")
        .update(record)
        .eq("id", id)
        .select("id")
        .maybeSingle();
      if (error) {
        throw new Error(error.code === "23505" ? "That article address is already in use." : error.message);
      }
      if (!data) throw new Error("This article no longer exists.");
      destination = `${editorPath}?saved=1`;
    } else {
      const { data, error } = await supabase
        .from("news_articles")
        .insert({ ...record, created_by: user.id })
        .select("id")
        .single();
      if (error || !data) {
        throw new Error(error?.code === "23505" ? "That article address is already in use." : error?.message);
      }
      destination = `/dashboard/articles/${data.id}?saved=1`;
    }
  } catch (error) {
    await editorError(editorPath, error);
  }

  revalidatePath("/dashboard");
  revalidatePath(editorPath);
  redirect(destination);
}

export async function saveRelease(formData: FormData) {
  const id = value(formData, "id");
  const editorPath = id ? `/dashboard/updates/${id}` : "/dashboard/updates/new";
  let destination = editorPath;
  const { supabase, user } = await requireContentAdmin();

  try {
    const status = statusFrom(formData);
    const latestVersion = requiredValue(formData, "latest_version", "Version", 32);
    if (!/^\d+(?:\.\d+){1,3}$/.test(latestVersion)) {
      throw new Error("Version must look like 1.6 or 1.6.1.");
    }

    const appStoreUrl = requiredValue(formData, "app_store_url", "App Store URL", 500);
    let parsedUrl: URL;
    try {
      parsedUrl = new URL(appStoreUrl);
    } catch {
      throw new Error("Enter a valid App Store URL.");
    }
    if (parsedUrl.protocol !== "https:" || parsedUrl.hostname !== "apps.apple.com") {
      throw new Error("The update link must use https://apps.apple.com.");
    }

    const record = {
      platform: "ios" as const,
      latest_version: latestVersion,
      title_en: requiredValue(formData, "title_en", "English title", 120),
      title_tr: optionalLimitedValue(formData, "title_tr", "Turkish title", 120),
      message_en: requiredValue(formData, "message_en", "English message", 500),
      message_tr: optionalLimitedValue(formData, "message_tr", "Turkish message", 500),
      app_store_url: parsedUrl.toString(),
      published_at: publicationDate(formData, status),
      is_required: false,
      status,
      updated_by: user.id,
    };

    if (id) {
      const { data, error } = await supabase
        .from("app_releases")
        .update(record)
        .eq("id", id)
        .select("id")
        .maybeSingle();
      if (error) {
        throw new Error(error.code === "23505" ? "That version already exists." : error.message);
      }
      if (!data) throw new Error("This app update no longer exists.");
      destination = `${editorPath}?saved=1`;
    } else {
      const { data, error } = await supabase
        .from("app_releases")
        .insert({ ...record, created_by: user.id })
        .select("id")
        .single();
      if (error || !data) {
        throw new Error(error?.code === "23505" ? "That version already exists." : error?.message);
      }
      destination = `/dashboard/updates/${data.id}?saved=1`;
    }
  } catch (error) {
    await editorError(editorPath, error);
  }

  revalidatePath("/dashboard");
  revalidatePath(editorPath);
  redirect(destination);
}
