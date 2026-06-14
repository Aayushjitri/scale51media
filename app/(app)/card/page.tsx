import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
import FaceCardClient from "./FaceCardClient";

export default async function CardPage() {
  const supabase = createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const { data: analysis } = await supabase
    .from("face_analyses")
    .select(
      "face_shape,structure_score,skin_score,jawline_score,symmetry_score,eye_spacing_score"
    )
    .eq("user_id", user.id)
    .order("created_at", { ascending: false })
    .limit(1)
    .single();

  const { data: files } = await supabase.storage
    .from("face-uploads")
    .list(user.id, {
      limit: 5,
      sortBy: { column: "created_at", order: "desc" },
    });

  let photoUrl: string | null = null;
  if (files?.[0]) {
    const { data: signed } = await supabase.storage
      .from("face-uploads")
      .createSignedUrl(`${user.id}/${files[0].name}`, 3600);
    photoUrl = signed?.signedUrl ?? null;
  }

  const name =
    (user.user_metadata?.name as string | undefined) ??
    (user.user_metadata?.full_name as string | undefined) ??
    user.email?.split("@")[0] ??
    "User";

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  return <FaceCardClient analysis={(analysis as any) ?? null} photoUrl={photoUrl} userName={name} />;
}
