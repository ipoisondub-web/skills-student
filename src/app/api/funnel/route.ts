import { NextRequest, NextResponse } from "next/server";
import { createClient } from '@supabase/supabase-js';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY!;
const supabase = createClient(supabaseUrl, supabaseKey);

export async function POST(req: NextRequest) {
  try {
    const { event_step, user_id, metadata } = await req.json();
    if (!event_step) {
      return NextResponse.json({ error: "Missing event_step" }, { status: 400 });
    }

    const { error } = await supabase.from("funnel_events").insert({
      event_step,
      user_id,
      metadata: metadata || {}
    });

    if (error) throw error;
    return NextResponse.json({ success: true });
  } catch (err) {
    console.error("Funnel log error:", err);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
