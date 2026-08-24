"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { requireContentAdmin } from "@/lib/content/auth";
import { setFlashError } from "@/lib/content/flash";
import { parseEasternDateTime } from "@/lib/content/time";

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

function scheduledDate(formData: FormData): string | null {
  const raw = value(formData, "scheduled_at");
  if (!raw) return null;
  return parseEasternDateTime(raw);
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
    const titleEn = requiredValue(formData, "title_en", "Title", 160);
    const requestedSlug = optionalValue(formData, "slug");
    const slug = slugify(requestedSlug ?? titleEn);
    if (!slug) throw new Error("Add at least one letter or number to the title.");

    const record = {
      slug,
      title_en: titleEn,
      excerpt_en: optionalLimitedValue(formData, "excerpt_en", "Summary", 320),
      body_en: requiredValue(formData, "body_en", "Article", 50000),
      scheduled_at: scheduledDate(formData),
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
        throw new Error(error.code === "23505" ? "An article with this title already exists." : error.message);
      }
      if (!data) throw new Error("This article no longer exists.");
      destination = `/dashboard/articles/${id}/preview?saved=1`;
    } else {
      const { data, error } = await supabase
        .from("news_articles")
        .insert({ ...record, status: "draft", created_by: user.id })
        .select("id")
        .single();
      if (error || !data) {
        throw new Error(error?.code === "23505" ? "An article with this title already exists." : error?.message);
      }
      destination = `/dashboard/articles/${data.id}/preview?saved=1`;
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
      title_en: "A new Volo update is available",
      message_en: "Update in the App Store when convenient.",
      app_store_url: parsedUrl.toString(),
      scheduled_at: scheduledDate(formData),
      is_required: false,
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
      destination = `/dashboard/updates/${id}/preview?saved=1`;
    } else {
      const { data, error } = await supabase
        .from("app_releases")
        .insert({ ...record, status: "draft", created_by: user.id })
        .select("id")
        .single();
      if (error || !data) {
        throw new Error(error?.code === "23505" ? "That version already exists." : error?.message);
      }
      destination = `/dashboard/updates/${data.id}/preview?saved=1`;
    }
  } catch (error) {
    await editorError(editorPath, error);
  }

  revalidatePath("/dashboard");
  revalidatePath(editorPath);
  redirect(destination);
}

async function previewActionError(path: string, error: unknown): Promise<never> {
  const message = error instanceof Error ? error.message : "The content could not be updated.";
  await setFlashError(message);
  redirect(`${path}?error=1`);
}

async function dashboardActionError(anchor: string, error: unknown): Promise<never> {
  const message = error instanceof Error ? error.message : "The deletion could not be confirmed.";
  await setFlashError(message);
  redirect(`/dashboard?error=1#${anchor}`);
}

export async function publishArticle(formData: FormData) {
  const id = requiredValue(formData, "id", "Article", 100);
  const previewPath = `/dashboard/articles/${id}/preview`;
  const { supabase } = await requireContentAdmin();

  const { error } = await supabase.rpc("publish_news_article_v1", { p_article_id: id });
  if (error) await previewActionError(previewPath, error);

  revalidatePath("/dashboard");
  revalidatePath(previewPath);
  redirect(`${previewPath}?published=1`);
}

export async function archiveArticle(formData: FormData) {
  const id = requiredValue(formData, "id", "Article", 100);
  const previewPath = `/dashboard/articles/${id}/preview`;
  const { supabase } = await requireContentAdmin();

  const { error } = await supabase.rpc("archive_news_article_v1", { p_article_id: id });
  if (error) await previewActionError(previewPath, error);

  revalidatePath("/dashboard");
  revalidatePath(previewPath);
  redirect(`${previewPath}?archived=1`);
}

export async function deleteArticle(formData: FormData) {
  const id = requiredValue(formData, "id", "Article", 100);
  const previewPath = `/dashboard/articles/${id}/preview`;
  const { supabase } = await requireContentAdmin();

  const { error } = await supabase.rpc("delete_news_article_v1", { p_article_id: id });
  if (error) await previewActionError(previewPath, error);

  const { data: remainingArticle, error: verificationError } = await supabase
    .from("news_articles")
    .select("id")
    .eq("id", id)
    .maybeSingle();
  if (verificationError) {
    await dashboardActionError("articles", new Error("The delete request finished, but the database confirmation failed. Refresh the article list before trying again."));
  }
  if (remainingArticle) {
    await previewActionError(previewPath, new Error("The article is still in the database and was not deleted."));
  }

  revalidatePath("/dashboard");
  redirect("/dashboard?deleted=article#articles");
}

export async function publishRelease(formData: FormData) {
  const id = requiredValue(formData, "id", "App update", 100);
  const previewPath = `/dashboard/updates/${id}/preview`;
  const { supabase } = await requireContentAdmin();

  const { error } = await supabase.rpc("publish_app_release_v1", { p_release_id: id });
  if (error) await previewActionError(previewPath, error);

  revalidatePath("/dashboard");
  revalidatePath(previewPath);
  redirect(`${previewPath}?published=1`);
}

export async function archiveRelease(formData: FormData) {
  const id = requiredValue(formData, "id", "App update", 100);
  const previewPath = `/dashboard/updates/${id}/preview`;
  const { supabase } = await requireContentAdmin();

  const { error } = await supabase.rpc("archive_app_release_v1", { p_release_id: id });
  if (error) await previewActionError(previewPath, error);

  revalidatePath("/dashboard");
  revalidatePath(previewPath);
  redirect(`${previewPath}?archived=1`);
}

export async function deleteRelease(formData: FormData) {
  const id = requiredValue(formData, "id", "App update", 100);
  const previewPath = `/dashboard/updates/${id}/preview`;
  const { supabase } = await requireContentAdmin();

  const { error } = await supabase.rpc("delete_app_release_v1", { p_release_id: id });
  if (error) await previewActionError(previewPath, error);

  const { data: remainingRelease, error: verificationError } = await supabase
    .from("app_releases")
    .select("id")
    .eq("id", id)
    .maybeSingle();
  if (verificationError) {
    await dashboardActionError("updates", new Error("The delete request finished, but the database confirmation failed. Refresh the app update list before trying again."));
  }
  if (remainingRelease) {
    await previewActionError(previewPath, new Error("The app update is still in the database and was not deleted."));
  }

  revalidatePath("/dashboard");
  redirect("/dashboard?deleted=update#updates");
}
