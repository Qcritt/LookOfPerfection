import { NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY!;
const adminPassword = process.env.ADMIN_UPLOAD_PASSWORD!;

const supabaseAdmin = createClient(supabaseUrl, serviceRoleKey);

const allowedCategories = ["logo", "lashes", "photography"] as const;

function cleanFileName(name: string) {
  return name
    .toLowerCase()
    .replace(/\s+/g, "-")
    .replace(/[^a-z0-9.-]/g, "");
}

export async function POST(request: Request) {
  try {
    const formData = await request.formData();

    const password = String(formData.get("password") || "");
    const title = String(formData.get("title") || "");
    const category = String(formData.get("category") || "");
    const isFeatured = String(formData.get("isFeatured") || "false") === "true";
    const displayOrder = Number(formData.get("displayOrder") || 0);
    const file = formData.get("file");

    if (!adminPassword || password !== adminPassword) {
      return NextResponse.json(
        { error: "Invalid admin password." },
        { status: 401 }
      );
    }

    if (!allowedCategories.includes(category as any)) {
      return NextResponse.json(
        { error: "Invalid photo category." },
        { status: 400 }
      );
    }

    if (!(file instanceof File)) {
      return NextResponse.json(
        { error: "No image file uploaded." },
        { status: 400 }
      );
    }

    const allowedTypes = ["image/jpeg", "image/png", "image/webp"];
    if (!allowedTypes.includes(file.type)) {
      return NextResponse.json(
        { error: "Only JPG, PNG, and WEBP images are allowed." },
        { status: 400 }
      );
    }

    const maxSize = 15 * 1024 * 1024;
    if (file.size > maxSize) {
      return NextResponse.json(
        { error: "Image must be 15MB or smaller." },
        { status: 400 }
      );
    }

    const safeName = cleanFileName(file.name);
    const storagePath = `${category}/${Date.now()}-${safeName}`;

    const { error: uploadError } = await supabaseAdmin.storage
      .from("site-photos")
      .upload(storagePath, file, {
        contentType: file.type,
        upsert: false,
      });

    if (uploadError) {
      return NextResponse.json({ error: uploadError.message }, { status: 500 });
    }

    const { data: publicUrlData } = supabaseAdmin.storage
      .from("site-photos")
      .getPublicUrl(storagePath);

    const imageUrl = publicUrlData.publicUrl;

    const { data, error: insertError } = await supabaseAdmin
      .from("site_photos")
      .insert({
        title: title || null,
        category,
        image_url: imageUrl,
        storage_path: storagePath,
        is_featured: isFeatured,
        display_order: displayOrder,
      })
      .select()
      .single();

    if (insertError) {
      return NextResponse.json({ error: insertError.message }, { status: 500 });
    }

    return NextResponse.json({ photo: data });
  } catch (error) {
    return NextResponse.json(
      { error: "Something went wrong uploading the photo." },
      { status: 500 }
    );
  }
}