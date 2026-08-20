// * Crea la Edge Function: reset-sequence

import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type, Authorization",
};

serve(async (req) => {
  // Manejar solicitud OPTIONS (preflight)
  if (req.method === "OPTIONS") {
    return new Response("ok", { headers: corsHeaders });
  }

  try {
    if (req.method !== "POST") {
      return new Response(
        JSON.stringify({ error: "Método no permitido. Usa POST." }),
        {
          status: 405,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        },
      );
    }

    const { seq_name, next_val } = await req.json();

    if (!seq_name || !next_val) {
      return new Response(
        JSON.stringify({ error: "Faltan parámetros: seq_name y next_val" }),
        {
          status: 400,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        },
      );
    }

    console.log(`🔄 Reseteando sequence ${seq_name} a ${next_val}`);

    const supabaseClient = createClient(
      Deno.env.get("SUPABASE_URL") ?? "",
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? "",
    );

    // 1. Obtener el valor actual del sequence
    const { data: currentVal, error: getError } = await supabaseClient.rpc(
      "get_sequence_value",
      { seq_name: seq_name },
    );

    console.log(`📊 Valor actual del sequence: ${currentVal}`);

    // 2. Ejecutar la función RPC para resetear el sequence
    const { error } = await supabaseClient.rpc("reset_sequence", {
      seq_name: seq_name,
      next_val: next_val,
    });

    if (error) {
      console.error("❌ Error ejecutando RPC:", error);

      // Fallback: usar INSERT temporal
      try {
        const { data: medico, error: medicoError } = await supabaseClient
          .from("medico")
          .select("cedula_medico")
          .limit(1)
          .single();

        if (medicoError || !medico) {
          throw new Error("No se encontró un médico");
        }

        const { data: paciente, error: pacienteError } = await supabaseClient
          .from("paciente")
          .select("cedula_paciente")
          .limit(1)
          .single();

        if (pacienteError || !paciente) {
          throw new Error("No se encontró un paciente");
        }

        // Insertar un registro con el ID deseado
        const { data: tempInsert, error: insertError } = await supabaseClient
          .from("historia")
          .insert({
            id_historia: next_val,
            cedula_medico: medico.cedula_medico,
            cedula_paciente: paciente.cedula_paciente,
            diagnostico: "Temporal para resetear sequence",
            cirugia: "NO",
          })
          .select("id_historia")
          .single();

        if (insertError) {
          throw new Error(`Error al insertar temporal: ${insertError.message}`);
        }

        if (tempInsert) {
          await supabaseClient
            .from("historia")
            .delete()
            .eq("id_historia", tempInsert.id_historia);
        }

        console.log(`✅ Sequence reset usando INSERT temporal`);
      } catch (fallbackError: any) {
        console.error("❌ Fallback falló:", fallbackError.message);
        return new Response(
          JSON.stringify({ error: fallbackError.message, success: false }),
          {
            status: 500,
            headers: { ...corsHeaders, "Content-Type": "application/json" },
          },
        );
      }
    }

    // 3. Verificar el nuevo valor del sequence
    const { data: newVal, error: verifyError } = await supabaseClient.rpc(
      "get_sequence_value",
      { seq_name: seq_name },
    );

    if (!verifyError) {
      console.log(`✅ Nuevo valor del sequence: ${newVal}`);
    }

    return new Response(
      JSON.stringify({
        success: true,
        message: `Sequence ${seq_name} reseteado a ${next_val}`,
        previous_value: currentVal,
        new_value: newVal,
        next_val: next_val,
      }),
      {
        status: 200,
        headers: {
          "Content-Type": "application/json",
          ...corsHeaders,
        },
      },
    );
  } catch (error: any) {
    console.error("❌ Error en Edge Function:", error);
    return new Response(
      JSON.stringify({ error: error.message, success: false }),
      {
        status: 500,
        headers: {
          "Content-Type": "application/json",
          ...corsHeaders,
        },
      },
    );
  }
});
