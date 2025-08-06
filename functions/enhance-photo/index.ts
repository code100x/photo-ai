import { serve } from "https://deno.land/std@0.190.0/http/server.ts";

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

serve(async (req) => {
  // Handle CORS preflight requests
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const { imageData, enhancementType = "professional", packTemplate, packName } = await req.json();
    
    if (!imageData) {
      return new Response(
        JSON.stringify({ error: "Image data is required" }), 
        { 
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
          status: 400 
        }
      );
    }

    const RUNWARE_API_KEY = Deno.env.get('RUNWARE_API_KEY');
    if (!RUNWARE_API_KEY) {
      throw new Error('RUNWARE_API_KEY is not set');
    }

    // Convert base64 image to enhancement prompt
    let prompt;
    
    if (enhancementType === "pack" && packTemplate) {
      // Use the photo pack template
      prompt = `transform this photo with ${packTemplate}, ultra high quality, photorealistic, professional photography`;
    } else {
      // Use standard enhancement prompts
      const enhancementPrompts = {
        professional: "Professional photo enhancement, high quality, sharp details, perfect lighting, color correction",
        artistic: "Artistic enhancement, vibrant colors, creative lighting, stylized look",
        portrait: "Portrait enhancement, skin smoothing, eye brightening, perfect facial lighting",
        landscape: "Landscape enhancement, vivid colors, HDR effect, stunning scenery"
      };

      prompt = `enhance this photo with ${enhancementPrompts[enhancementType as keyof typeof enhancementPrompts]}, ultra high quality, photorealistic`;
    }

    // Create WebSocket connection to Runware
    const ws = new WebSocket("wss://ws-api.runware.ai/v1");
    
    return new Promise((resolve) => {
      let isAuthenticated = false;
      const taskUUID = crypto.randomUUID();

      ws.onopen = () => {
        console.log("WebSocket connected to Runware");
        // Authenticate first
        ws.send(JSON.stringify([{
          taskType: "authentication",
          apiKey: RUNWARE_API_KEY,
        }]));
      };

      ws.onmessage = (event) => {
        const response = JSON.parse(event.data);
        console.log("Runware response:", response);

        if (response.error || response.errors) {
          const errorMessage = response.errorMessage || response.errors?.[0]?.message || "Enhancement failed";
          resolve(new Response(
            JSON.stringify({ error: errorMessage }),
            { 
              headers: { ...corsHeaders, 'Content-Type': 'application/json' },
              status: 500 
            }
          ));
          ws.close();
          return;
        }

        if (response.data) {
          response.data.forEach((item: any) => {
            if (item.taskType === "authentication") {
              console.log("Authentication successful");
              isAuthenticated = true;
              
              // Now send the image enhancement request
              ws.send(JSON.stringify([{
                taskType: "imageInference",
                taskUUID,
                positivePrompt: prompt,
                model: "runware:100@1",
                width: 1024,
                height: 1024,
                numberResults: 1,
                outputFormat: "WEBP",
                CFGScale: 1,
                scheduler: "FlowMatchEulerDiscreteScheduler",
                strength: 0.8
              }]));
            } 
            else if (item.taskType === "imageInference" && item.taskUUID === taskUUID) {
              console.log("Image enhancement completed");
              resolve(new Response(
                JSON.stringify({ 
                  enhancedImageUrl: item.imageURL,
                  success: true 
                }),
                { 
                  headers: { ...corsHeaders, 'Content-Type': 'application/json' }
                }
              ));
              ws.close();
            }
          });
        }
      };

      ws.onerror = (error) => {
        console.error("WebSocket error:", error);
        resolve(new Response(
          JSON.stringify({ error: "Connection to AI service failed" }),
          { 
            headers: { ...corsHeaders, 'Content-Type': 'application/json' },
            status: 500 
          }
        ));
      };

      // Timeout after 30 seconds
      setTimeout(() => {
        if (ws.readyState === WebSocket.OPEN) {
          ws.close();
          resolve(new Response(
            JSON.stringify({ error: "Enhancement timeout" }),
            { 
              headers: { ...corsHeaders, 'Content-Type': 'application/json' },
              status: 408 
            }
          ));
        }
      }, 30000);
    });

  } catch (error) {
    console.error('Error in enhance-photo function:', error);
    return new Response(
      JSON.stringify({ error: error.message }),
      { 
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        status: 500 
      }
    );
  }
});