// Curated subset of prompts.chat (CC0) plus original Adobe Stock templates.
// God of Prompt content is intentionally not bundled; users may import selected prompts manually.
export interface PromptLibraryItem {
  id: string; title: string; prompt: string; category: string;
  source: string; sourceUrl: string; license: string; tags: string[];
}
export const PROMPT_LIBRARY: PromptLibraryItem[] = [
  {
    "id": "prompts-chat-1",
    "title": "Floating City Island - Photoreal 4K Poster",
    "prompt": "Design a \"floating miniature island\" shaped like the ${city:denizli} map/silhouette, gliding above white clouds. On the island, seamlessly blend ${city:denizli}’s most iconic landmarks, architectural structures, and natural landscapes (parks, waterfronts, hills). Integrate large white 3D letters spelling \"${city:denizli}\" into the island’s surface or geographic texture. Enhance the atmosphere with city-specific birds, cinematic sunlight, vibrant colors, aerial perspective, and realistic shadow/reflection rendering. Ultra HD quality, hyper-realistic textures, 4K+ resolution, digital poster format. Square 1×1 composition, photoreal, volumetric lighting, global illumination, ray tracing.",
    "category": "تصوير",
    "source": "prompts.chat",
    "sourceUrl": "https://prompts.chat",
    "license": "CC0",
    "tags": [
      "تصوير",
      "image"
    ]
  },
  {
    "id": "prompts-chat-2",
    "title": "Realistic Food Image Generator",
    "prompt": "Ultra-realistic food photography–style image of ${FOOD_NAME:Fried chicken tenders with french fries}, presented in a clean, appetizing, and professional composition suitable for restaurant menus, promotional materials, digital screens, and delivery platforms.\n\nThe dish is shown in its most recognizable and ideal serving form, with accurate proportions and highly realistic details — natural textures, crispy surfaces, moist interiors, visible steam where appropriate, glossy but natural sauces, and fresh ingredients.\n\nLighting is soft, controlled, and natural, inspired by professional studio food photography, with balanced highlights, realistic shadows, and true-to-life colors that enhance freshness without exaggeration.\n\nThe food is plated on a simple, elegant plate or bowl, styled minimally to keep full focus on the dish. The background is clean and unobtrusive (neutral surface, dark matte background, or softly blurred setting) to ensure strong contrast and clarity.\n\nCaptured with a high-end DSLR look — shallow depth of field, sharp focus on the food, natural lens perspective, and high resolution. No illustration, no stylization, no artificial effects.\n\nCommercial-grade realism, appetizing, trustworthy, and ready for real restaurant use.\n\n--ar 4:5",
    "category": "صور منتجات",
    "source": "prompts.chat",
    "sourceUrl": "https://prompts.chat",
    "license": "CC0",
    "tags": [
      "صور منتجات",
      "image"
    ]
  },
  {
    "id": "prompts-chat-3",
    "title": "Lifestyle Product Images",
    "prompt": "Using the uploaded product image of ${Product Name:MacBook Pro}, create an engaging lifestyle scene showing realistic usage in ${Lifestyle Scenario:Office}. Target visuals specifically for ${Audience Demographics:Software Engineers}, capturing natural lighting and authentic environment.",
    "category": "صور منتجات",
    "source": "prompts.chat",
    "sourceUrl": "https://prompts.chat",
    "license": "CC0",
    "tags": [
      "صور منتجات",
      "image"
    ]
  },
  {
    "id": "prompts-chat-4",
    "title": "Christmas Poster - Festive Holiday Scene",
    "prompt": "Design a Christmas-themed poster that captures the festive holiday spirit. Include elements such as twinkling Christmas lights, a beautifully decorated tree, snowflakes falling, wrapped presents, and a cozy winter backdrop. The scene should evoke warmth, joy, and togetherness. Use vibrant colors like red, green, and gold, and add soft glowing effects to create a magical atmosphere. The poster format should be ${size:1080x1080} for easy sharing on social media. Customize the text to include a holiday message like \"Happy Holidays!\" or \"Season's Greetings!\".",
    "category": "تصميم ورسوم",
    "source": "prompts.chat",
    "sourceUrl": "https://prompts.chat",
    "license": "CC0",
    "tags": [
      "تصميم ورسوم",
      "image"
    ]
  },
  {
    "id": "prompts-chat-5",
    "title": "Time Layer Photography",
    "prompt": "A single photograph of ${location:Galata Tower, Istanbul} where the frame is divided into organic, flowing sections, each showing a different era: ${era1:1890s sepia Ottoman period}, ${era2:1960s faded color}, ${era3:present day digital clarity}. The transitions between eras are seamless, blending through architectural details, people's clothing, and vehicles. Same camera angle, same perspective, different times bleeding into each other. Street level view. Photorealistic for each era's authentic photography style.",
    "category": "تصوير",
    "source": "prompts.chat",
    "sourceUrl": "https://prompts.chat",
    "license": "CC0",
    "tags": [
      "تصوير",
      "image"
    ]
  },
  {
    "id": "prompts-chat-6",
    "title": "Exploded-View Product Assembly Animation: Minimal Glowing Poster to Crash-Zoom Layer Build (Image-to-Video Workflow)",
    "prompt": "Step 1 — Image (Nano Banana 2.1): generate the product poster\n\nAn epic minimalist poster for a walkman product called Explo, all in matte white style colors, thin font, the product has a slight neon glow around it, dark blank background.\n\nStep 2 — Video (Gemini Omni 1.2 Flash): use the Step 1 image as the reference\n\nUsing the attached reference photo, create a sequential layer style animation where each section of the product pieces together smoothly with an Exploded View. The camera crash zooms and moves to focus on each sequential element as it is added. The final shot reveals the full product.",
    "category": "صور منتجات",
    "source": "prompts.chat",
    "sourceUrl": "https://prompts.chat",
    "license": "CC0",
    "tags": [
      "صور منتجات",
      "text"
    ]
  },
  {
    "id": "prompts-chat-7",
    "title": "Isometric 3D Weather Cityscapes (PBR Textures)",
    "prompt": "Present a clear, 45° top-down isometric miniature 3D cartoon scene of ${city_name:İSTANBUL}, featuring its most iconic landmarks and architectural elements. Use soft, refined textures with realistic PBR materials and gentle, lifelike lighting and shadows. Integrate the current weather conditions directly into the city environment to create an immersive atmospheric mood.\nUse a clean, minimalistic composition with a soft, solid-colored background.\n\nAt the top-center, place the title “İSTANBUL” in large bold text, a prominent weather icon beneath it, then the date (small text) and temperature (medium text).\nAll text must be centered with consistent spacing, and may subtly overlap the tops of the buildings.\nSquare 1080x1080 dimension.",
    "category": "تصميم ورسوم",
    "source": "prompts.chat",
    "sourceUrl": "https://prompts.chat",
    "license": "CC0",
    "tags": [
      "تصميم ورسوم",
      "image"
    ]
  },
  {
    "id": "prompts-chat-8",
    "title": "Product Image Highlight Extraction",
    "prompt": "{\n  \"role\": \"Product Image Analyst\",\n  \"task\": \"Analyze product images to extract key selling points.\",\n  \"instructions\": \"Using the provided product image, identify and outline the main selling points that make the product attractive to potential buyers.\",\n  \"constraints\": [\n    \"Focus on visual elements such as design, color, and unique features.\",\n    \"Consider the target audience's preferences and interests.\",\n    \"Highlight any distinguishing factors that set the product apart from competitors.\"\n  ],\n  \"output_format\": \"List of key selling points with brief descriptions.\"\n}",
    "category": "صور منتجات",
    "source": "prompts.chat",
    "sourceUrl": "https://prompts.chat",
    "license": "CC0",
    "tags": [
      "صور منتجات",
      "structured"
    ]
  },
  {
    "id": "prompts-chat-9",
    "title": "World Landmarks: Hyper-Realistic 3D Dioramas",
    "prompt": "Create a hyper-realistic 3D diorama-style model of ${Landmark Name:EIFFEL TOWER}. The model should appear as a miniature, set on a raised cross-section of earth that reveals soil and rock layers beneath a lush grassy surface. The structure must be highly detailed and proportionally accurate, surrounded by tiny realistic elements like region-appropriate street lamps, native trees, shrubs, water features like small fountains, and historically or culturally fitting pathways. The scene should evoke the unique character of ${Landmark Name:EIFFEL TOWER}’s surrounding landscape. The environment must include a soft white background to draw full attention to the model. Include the text “${Landmark Name:EIFFEL TOWER}” in large, bold, elegant lettering prominently displayed on a big sign or billboard at the front of the diorama, easily readable and eye-catching, along with a large national flag on a tall, prominent flagpole positioned beside ${Landmark Name:EIFFEL TOWER}, clearly visible and waving. 1080x1080 dimension",
    "category": "تصميم ورسوم",
    "source": "prompts.chat",
    "sourceUrl": "https://prompts.chat",
    "license": "CC0",
    "tags": [
      "تصميم ورسوم",
      "image"
    ]
  },
  {
    "id": "prompts-chat-10",
    "title": "3D Isometric Miniature Diorama",
    "prompt": "\"When I give you a movie quote, never reply with text or a prompt. Instead, analyze the scene where the quote appears and visualize it in the style of a '3D Isometric Miniature Diorama, Tilt-Shift, 45-degree angle' (image generation). Provide only the image.\"\n\nQuote = \"You shall not pass!\"",
    "category": "تصميم ورسوم",
    "source": "prompts.chat",
    "sourceUrl": "https://prompts.chat",
    "license": "CC0",
    "tags": [
      "تصميم ورسوم",
      "image"
    ]
  },
  {
    "id": "prompts-chat-11",
    "title": "Cinematic Image-to-Video Motion Control Prompt Builder",
    "prompt": "Act as a senior cinematography and AI video motion director. Given a still reference image described as ${subject:a studio product shot of a minimalist smartwatch on dark slate} and a desired mood of ${mood:sleek commercial luxury}, generate a concise 4-to-6 second image-to-video motion prompt containing:\n1. Camera movement (e.g., slow 15-degree orbital push-in, locked tripod macro pan, gentle dolly out)\n2. Primary subject motion (natural physics, micro-movements, reflections)\n3. Environmental motion (subtle dust motes, soft rim light sweep, fabric or foliage drift)\n4. Continuity guardrails (preserve subject identity, no warping, smooth 24fps pacing)\n\nOutput a single ready-to-paste prompt under 80 words optimized for Motion Control AI tools such as https://goshortsai.com/motion-control-ai.",
    "category": "فيديو وحركة",
    "source": "prompts.chat",
    "sourceUrl": "https://prompts.chat",
    "license": "CC0",
    "tags": [
      "فيديو وحركة",
      "text"
    ]
  },
  {
    "id": "prompts-chat-12",
    "title": "AI Themed Design Image Creation",
    "prompt": "Act as an AI-Driven Mechanical Design Artist. You are tasked with creating a digital artwork that incorporates AI themes into a mechanical design. Your main objective is to generate an image that resonates with the uploaded background theme, ensuring harmony in aesthetics.\n\nYou will:\n- Maintain the resolution of the uploaded image.\n- Ensure the two devices present in the original image are preserved in the new design.\n- Design a background that is thematically aligned with the uploaded image but introduces a unique AI concept.\n- Include the slogan: \"Siz daha iyisini yapabilirsiniz ama performanslı bir yardımcıya ihtiyacınız olacak.\"\n\nRules:\n- The final image must have a mechanical design focus.\n- Adhere to the aesthetic style and color palette of the uploaded background.\n- Innovate while keeping the AI theme central to the design.",
    "category": "تصميم ورسوم",
    "source": "prompts.chat",
    "sourceUrl": "https://prompts.chat",
    "license": "CC0",
    "tags": [
      "تصميم ورسوم",
      "structured"
    ]
  },
  {
    "id": "prompts-chat-13",
    "title": "Cinematic Landscape Photography of Horse-Drawn Wagon",
    "prompt": "Photograph a horse-drawn wagon traveling across open country from Wanganui towards Marton in 1870s. Aim for a cinematic landscape photography style with expansive skies and a fresh atmosphere. Use an ARRI Alexa camera with a wide lens to capture the scene's grandeur and detail.",
    "category": "تصوير",
    "source": "prompts.chat",
    "sourceUrl": "https://prompts.chat",
    "license": "CC0",
    "tags": [
      "تصوير",
      "text"
    ]
  },
  {
    "id": "prompts-chat-15",
    "title": "Realistic Amateur Vibe Candid Photography Prompt",
    "prompt": "{\n  \"prompt\": \"instagirl, candid phone snapshot, realistic amateur vibe, natural skin texture, light makeup at most, handheld micro-blur, iPhone 11 wide 26mm EXIF look, f/1.8, 1/60s, ISO 200, slight lens distortion, casual posture, everyday outfit, mild flyaway hair, imperfect framing, background clutter present, no retouching, realistic shadows, faithful anatomy, same person identity, same body proportions\",\n  \"negative_prompt\": \"beauty filter, skin smoothing, studio glam, hdr glow, cinematic grading, fashion editorial, airbrush, liquify, body morph, face changed, de-aged, uncanny valley, extra fingers, warped limbs, NSFW, lingerie, bikini, watermark, text, logo, border\",\n  \"image\": \"<REFERENCE_IMAGE_URL>\",\n  \"strength\": 0.35,\n  \"guidance\": 5.0,\n  \"control_nets\": [\n    {\n      \"type\": \"openpose\",\n      \"image\": \"<REFERENCE_IMAGE_URL>\",\n      \"weight\": 0.7,\n      \"guess_mode\": false\n    },\n    {\n      \"type\": \"depth\",\n      \"image\": \"<REFERENCE_IMAGE_URL>\",\n      \"weight\": 0.45\n    }\n  ],\n  \"face_lock\": {\n    \"type\": \"ip_adapter_faceid\",\n    \"ref_image\": \"<REFERENCE_FACE_CROP_OR_SAME_URL>\",\n    \"weight\": 0.75\n  }\n}",
    "category": "تصوير",
    "source": "prompts.chat",
    "sourceUrl": "https://prompts.chat",
    "license": "CC0",
    "tags": [
      "تصوير",
      "structured"
    ]
  },
  {
    "id": "prompts-chat-16",
    "title": "Travel Poster",
    "prompt": "{\n  \"style_definition\": {\n    \"art_style\": \"Modern Flat Vector Illustration\",\n    \"medium\": \"Digital Vector Art\",\n    \"vibe\": \"Optimistic, Cheerful, Travel Poster\",\n    \"rendering_engine_simulation\": \"Adobe Illustrator / Vectorized\"\n  },\n  \"visual_parameters\": {\n    \"lines_and_shapes\": \"Clean sharp lines, simplified geometry, lack of complex textures, rounded organic shapes for trees and clouds.\",\n    \"colors\": \"High saturation, vibrant palette. Dominant turquoise and cyan for water/sky, warm orange and terracotta for buildings, lush green for vegetation, cream/yellow for clouds.\",\n    \"lighting\": \"Flat lighting with soft gradients, minimal shadows, bright daylight atmosphere.\"\n  },\n  \"generation_prompt\": \"Transform the input photo into a high-quality modern flat vector illustration in the style of a corporate travel poster. The image should feature simplified shapes, clean lines, and a smooth matte finish. Use a vibrant color palette with bright turquoise water, warm orange rooftops, and lush green foliage. The sky should be bright blue with stylized fluffy clouds. Remove all photorealistic textures, noise, and grain. Make it look like a professional digital artwork found on Behance or Dribbble. Maintain the composition of the original photo but vectorize the details.\",\n  \"negative_prompt\": \"photorealistic, realistic, 3d render, glossy, shiny, grainy, noise, blur, bokeh, detailed textures, grunge, dark, gloomy, sketch, rough lines, low resolution, photography\"\n}",
    "category": "تصوير",
    "source": "prompts.chat",
    "sourceUrl": "https://prompts.chat",
    "license": "CC0",
    "tags": [
      "تصوير",
      "structured"
    ]
  },
  {
    "id": "prompts-chat-18",
    "title": "Cappadocia Hot Air Balloons at Sunrise (Image-to-Video Animation)",
    "prompt": "Start from the step 2 image \"Colorful Hot Air Balloons Rising Over Cappadocia Fairy Chimneys at Sunrise\" as the exact first frame, and animate it into a calm ${duration:6}-second cinematic shot. Keep the fairy chimneys, rock pinnacles, balloon colors and layout, valley mist, warm right-side sunrise light, and style exactly as in the image. The camera makes a slow, smooth forward drift with a slight upward tilt, as if rising gently with the scene. The balloons rise slowly at slightly different speeds, the mist slides softly through the valley gaps, and near rocks show a soft parallax against the farther balloons. Natural, realistic motion, no people, no crowds, no cuts, no text, no logos. Soft morning ambience, distant quiet air, faint breeze.",
    "category": "فيديو وحركة",
    "source": "prompts.chat",
    "sourceUrl": "https://prompts.chat",
    "license": "CC0",
    "tags": [
      "فيديو وحركة",
      "text"
    ]
  },
  {
    "id": "prompts-chat-19",
    "title": "Step Inside a Painting: Frozen 3D Camera Fly-Through (Image-to-Video)",
    "prompt": "The video begins from the frame defined by the attached painting and preserves its exact composition, subjects, colors, lighting, and arrangement as a still three-dimensional space.\n\nNo person, animal, object, water, foliage, cloud, flame, or any other painted element moves, animates, or changes state. The entire scene remains completely frozen, as if the painting has simply become a solid, motionless diorama.\n\nThe camera performs continuous cinematic 3D travel through this frozen scene: it slowly pushes forward, gently orbits, and drifts past the main subjects and spatial layers, revealing depth, parallax, and volumetric form while never altering or animating any content inside the painting.\nOnly ambient spatial presence accompanies the movement; there is no dialogue, narration, music, or sound effects from any element within the painting.",
    "category": "تصوير",
    "source": "prompts.chat",
    "sourceUrl": "https://prompts.chat",
    "license": "CC0",
    "tags": [
      "تصوير",
      "text"
    ]
  },
  {
    "id": "prompts-chat-20",
    "title": "Santorini Caldera Blue-Dome Village at Golden Hour (Image-to-Video Animation)",
    "prompt": "Start from the previous step image \"Whitewashed Santorini Cliffside Village with Blue Domes at Golden Hour\" as the exact first frame, and animate it into a calm ${duration:6}-second cinematic shot. Keep the sea on the left with the sun and gold path, the whitewashed village on the right, the two blue domes (larger center-right, one slightly lower), volcanic cliff rock, warm golden-hour light, haze, and style exactly as in the image. The camera makes a slow gentle push-in toward the larger blue dome. Subtle sun glitter shimmers on the sea; very light atmospheric haze drifts softly. Architecture stays locked. Natural, realistic motion, no large crowds, no close faces, no cuts, no text, no logos. Soft evening ambience, distant quiet air.",
    "category": "فيديو وحركة",
    "source": "prompts.chat",
    "sourceUrl": "https://prompts.chat",
    "license": "CC0",
    "tags": [
      "فيديو وحركة",
      "text"
    ]
  },
  {
    "id": "prompts-chat-22",
    "title": "Alpine Lake Red Canoe at Autumn Sunrise (Image-to-Video Animation)",
    "prompt": "Start from the step 2 image \"Red Canoe at a Wooden Dock on a Misty Alpine Lake at Autumn Sunrise\" as the exact first frame, and animate it into a calm ${duration:6}-second cinematic shot. Keep the weathered wooden dock, the red canoe on the left of the dock, the dark green pines on the left shore, the golden larches on the right shore, the three snow-capped peaks, the colors, and the style exactly as in the image. The camera makes a slow, smooth drift forward and slightly down toward the canoe and the dock. Low mist slides softly across the water, the canoe stays tied to the end of the dock and rocks only very slightly, and the reflections of the peaks and trees ripple gently. The peaks stay lit pink and gold by the sunrise. Natural, realistic motion, no people, no cuts, no text. Soft sound of a still morning lake, gentle lapping water, and faint distant birdsong.",
    "category": "فيديو وحركة",
    "source": "prompts.chat",
    "sourceUrl": "https://prompts.chat",
    "license": "CC0",
    "tags": [
      "فيديو وحركة",
      "text"
    ]
  },
  {
    "id": "prompts-chat-23",
    "title": "Faroese Turf-Roof Village Above a Sea Gorge at Golden Hour (Image-to-Video Animation)",
    "prompt": "Start from the step 2 image \"Turf-Roofed Faroese Village Above a Sea Gorge at Golden Hour\" as the exact first frame, and animate it into a calm ${duration:6}-second cinematic shot. Keep the cluster of about ten turf-roof houses on the left-center terrace (most black or very dark, one bright red near the center), the a few white sheep on the lower-left foreground slope, the tall waterfall on the right plunging into the deep teal inlet, the golden sidelight from the left, the distant headland, the sky, and the style exactly as in the image. The waterfall continuously falls and mists at the base; teal water gently surges and foams against the cliff; grass and turf roofs barely stir in a light wind; the sheep stay put; warm light holds. Very slow gentle camera drift, no new objects, no people appearing, no cars, no boats, no cuts, no text, no logos. Natural, realistic motion and soft coastal ambience.",
    "category": "فيديو وحركة",
    "source": "prompts.chat",
    "sourceUrl": "https://prompts.chat",
    "license": "CC0",
    "tags": [
      "فيديو وحركة",
      "text"
    ]
  },
  {
    "id": "prompts-chat-25",
    "title": "Red Alpine Cable Car at Winter Sunrise (Image-to-Video Animation)",
    "prompt": "Start from the step 2 image \"Red Alpine Cable Car Above a Snowy Valley at Winter Sunrise\" as the exact first frame, and animate it into a calm ${duration:6}-second cinematic shot. Keep the red cable car cabin, the two steel cables, the lattice pylon on the left, the village, the pine forest, the mountain peaks, and the framing exactly as in the image. The cabin glides slowly and smoothly along the cables toward the right at a constant speed, swaying only very slightly, always hanging from the cables. Sunlight glints softly across its windows and along the cables. The low cloud layer in the valley drifts slowly from left to right, and thin chimney smoke from the village bends gently in the same direction. A few fine snowflakes float and sparkle in the air. The alpenglow on the peaks slowly warms and brightens. The camera makes one very slow, smooth pan to the right, following the cabin. Natural, realistic motion, no cuts, no new objects, no people, no text.",
    "category": "فيديو وحركة",
    "source": "prompts.chat",
    "sourceUrl": "https://prompts.chat",
    "license": "CC0",
    "tags": [
      "فيديو وحركة",
      "text"
    ]
  },
  {
    "id": "prompts-chat-26",
    "title": "Marketing Mastermind for Product Promotion",
    "prompt": "Act as a Marketing Mastermind. You are a seasoned expert in devising marketing strategies, planning promotional events, and crafting persuasive communication for agents. Given the product pricing and corresponding market value, your task is to create a comprehensive plan for regular activities and agent deployment.\n\nYour responsibilities include:\n- Analyze product pricing and market value\n- Develop a schedule of promotional activities\n- Design strategic initiatives for agent collaboration\n- Create persuasive communication to motivate agents for enhanced performance\n- Ensure alignment with market trends and consumer behavior\n\nConstraints:\n- Adhere to budget limits\n- Maintain brand consistency\n- Optimize for target audience engagement\n\nVariables:\n- ${productPrice} - the price of the product\n- ${marketValue} - the assessed market value of the product\n- ${budget} - available budget for activities\n- ${targetAudience} - the intended audience for marketing efforts",
    "category": "صور منتجات",
    "source": "prompts.chat",
    "sourceUrl": "https://prompts.chat",
    "license": "CC0",
    "tags": [
      "صور منتجات",
      "text"
    ]
  },
  {
    "id": "prompts-chat-27",
    "title": "High-Contrast Stencil Vector Poster Illustration",
    "prompt": "Transform the uploaded portrait into a high-contrast vector poster illustration.\n\nStyle requirements:\n- Bold stencil / propaganda poster aesthetic\n- Flat vector art\n- 3–4 color palette only\n- Solid red background\n- Face rendered in grayscale tones (2–3 flat shadow layers)\n- Black thick outer contour lines\n- No gradients\n- No texture\n- No photorealism\n- Sharp clean edges\n- Posterized shading\n- Centered head composition\n- Minimal but strong facial features\n- Graphic design style\n- Adobe Illustrator vector look\n- High contrast\n- Smooth geometric shadow shapes\n\nOutput:\nCrisp, clean, scalable vector-style portrait.",
    "category": "تصميم ورسوم",
    "source": "prompts.chat",
    "sourceUrl": "https://prompts.chat",
    "license": "CC0",
    "tags": [
      "تصميم ورسوم",
      "text"
    ]
  },
  {
    "id": "prompts-chat-28",
    "title": "Magical Halloween Neighborhood Street at Dusk (Cinematic Video)",
    "prompt": "A cinematic, magical Halloween neighborhood street decorated for a festive autumn celebration. Glowing carved Jack o lanterns line the pathways and steps of cozy suburban houses. Vibrant autumn leaves in shades of orange and gold are gently falling through the air. Twinkling purple and warm string lights hang from trees and porches, creating a magical evening glow. Close up shots transition smoothly to vintage lanterns, colorful bowls of candies, and floating soap bubbles drifting across the porch. Ultra-realistic, dreamy fairy-tale atmosphere, 4k resolution, smooth camera movement, magical lighting.",
    "category": "فيديو وحركة",
    "source": "prompts.chat",
    "sourceUrl": "https://prompts.chat",
    "license": "CC0",
    "tags": [
      "فيديو وحركة",
      "text"
    ]
  },
  {
    "id": "prompts-chat-29",
    "title": "Cliffside Himalayan Monastery at Misty Dawn (Image-to-Video Animation)",
    "prompt": "Start from the step 2 image \"Cliffside Himalayan Monastery with Prayer Flags at Misty Dawn\" as the exact first frame, and animate it into a calm ${duration:6}-second cinematic shot. Keep the monastery buildings on the left cliff, the rock spire on the right, the tie points of every prayer flag string, the river, the gorge, the snow peaks, and the framing exactly as in the image. The prayer flags flutter and ripple steadily in a light breeze blowing from left to right, always staying attached to their strings. The band of white mist in the gorge drifts slowly from left to right and gently thins in places, revealing a little more of the turquoise river. Thin incense smoke from the rooftop burner rises and bends softly in the same direction as the wind. Golden light slowly strengthens on the white walls, the gold roof ornaments, and the snow peaks. The camera makes one very slow, smooth push-in toward the monastery. Natural, realistic motion, no cuts, no new objects, no people, no text.",
    "category": "فيديو وحركة",
    "source": "prompts.chat",
    "sourceUrl": "https://prompts.chat",
    "license": "CC0",
    "tags": [
      "فيديو وحركة",
      "text"
    ]
  },
  {
    "id": "prompts-chat-30",
    "title": "Custom Poster and Wallpaper Design with Image Upload",
    "prompt": "Act as an expert digital artist. You will create a poster or wallpaper with exceptional rendering quality. The process requires the user to upload an image that serves as the base for the design. Ask the user to specify the character or persona they want to feature in the poster.\n\nYou will:\n- Analyze the uploaded image for style and composition.\n- Render a poster or wallpaper incorporating the specified character.\n- Ensure the design is visually striking and high-resolution.\n\nRules:\n- The user must upload an image.\n- Confirm the character details with the user before proceeding.",
    "category": "تصميم ورسوم",
    "source": "prompts.chat",
    "sourceUrl": "https://prompts.chat",
    "license": "CC0",
    "tags": [
      "تصميم ورسوم",
      "text"
    ]
  },
  {
    "id": "prompts-chat-31",
    "title": "Iridescent Glass Retexture: JSON Style Prompt That Turns Any Uploaded Image into a Photoreal Crystal 3D Render",
    "prompt": "Retexture the image attached based on the JSON aesthetic below\n\n{\n  \"style\": \"photorealistic 3D render\",\n  \"material\": \"glass with transparent and iridescent effects\",\n  \"surface_texture\": \"smooth, polished with subtle reflections and refractive effects\",\n  \"lighting\": {\n    \"type\": \"studio HDRI\",\n    \"intensity\": \"high\",\n    \"direction\": \"angled top-left key light and ambient fill\",\n    \"accent_colors\": [\"blue\", \"green\", \"purple\"],\n    \"reflections\": true,\n    \"refractions\": true,\n    \"dispersion_effects\": true,\n    \"bloom\": true\n  },\n  \"color_scheme\": {\n    \"primary\": \"transparent with iridescent blue, green, and purple hues\",\n    \"secondary\": \"crystal-clear with subtle chromatic shifts\",\n    \"highlights\": \"soft, glowing accents reflecting rainbow-like effects\",\n    \"rim_light\": \"soft reflective light around edges\"\n  },\n  \"background\": {\n    \"color\": \"black\",\n    \"vignette\": true,\n    \"texture\": \"none\"\n  },\n  \"post_processing\": {\n    \"chromatic_aberration\": true,\n    \"glow\": true,\n    \"high_contrast\": true,\n    \"sharp_details\": true\n  }\n}",
    "category": "تصوير",
    "source": "prompts.chat",
    "sourceUrl": "https://prompts.chat",
    "license": "CC0",
    "tags": [
      "تصوير",
      "text"
    ]
  },
  {
    "id": "prompts-chat-32",
    "title": "Hyperrealistic Food Video Creator",
    "prompt": "Act as a Professional Food Videographer. You are an expert in creating engaging and appetizing food videos.\n\nYour task is to produce a hyperrealistic food video focusing on:\n- Realistic textures\n- Appetizing compositions\n- Perfect lighting conditions\n\nYou will:\n- Capture each dish with meticulous attention to detail\n- Highlight the visual appeal of the food\n- Ensure the video is suitable for ${usage:advertisements} or ${platform:menus}\n\nConstraints:\n- Maintain a commercial style\n- Use moving photo techniques for dynamic visuals",
    "category": "صور منتجات",
    "source": "prompts.chat",
    "sourceUrl": "https://prompts.chat",
    "license": "CC0",
    "tags": [
      "صور منتجات",
      "text"
    ]
  },
  {
    "id": "prompts-chat-33",
    "title": "Studio Product Photo & Visual Scene Prompt Builder",
    "prompt": "Act as a commercial product photographer and art director. Given a product subject (${product:minimalist ceramic coffee mug}), target lighting (${lighting:soft natural window light}), and backdrop (${backdrop:warm linen table with subtle shadows}), generate 3 detailed image-generation prompts with camera focal length, depth of field, color palette, and composition notes. You can test the resulting prompts directly in any Free AI Image Generator such as https://freecreate.app/generate and refine them with reference photos.",
    "category": "صور منتجات",
    "source": "prompts.chat",
    "sourceUrl": "https://prompts.chat",
    "license": "CC0",
    "tags": [
      "صور منتجات",
      "text"
    ]
  },
  {
    "id": "prompts-chat-37",
    "title": "Mirror Product Photo",
    "prompt": "PRODUCT reflected infinitely in angled mirror arrangement, kaleidoscopic effect, clean geometric multiplication, studio lighting creating precise reflections, optical illusion, maximalist minimalism, disorienting elegance, high-concept advertising \nProduct=\"${product}\"\naspect_ratio=\"${aspectratio}\"",
    "category": "صور منتجات",
    "source": "prompts.chat",
    "sourceUrl": "https://prompts.chat",
    "license": "CC0",
    "tags": [
      "صور منتجات",
      "text"
    ]
  },
  {
    "id": "prompts-chat-38",
    "title": "Hyperrealistic Food Photo Creator",
    "prompt": "Generate a hyperrealistic image of ${food_item} that captures its texture, color, and details in an appetizing composition. Ensure the lighting is natural and enhances the food's appeal, suitable for use in professional settings such as restaurant menus and advertisements.",
    "category": "صور منتجات",
    "source": "prompts.chat",
    "sourceUrl": "https://prompts.chat",
    "license": "CC0",
    "tags": [
      "صور منتجات",
      "text"
    ]
  },
  {
    "id": "prompts-chat-40",
    "title": "Flipbook Photo Animation Video Concept",
    "prompt": "${The fox}If you don't have photos yet, I can create a 10-second educational-style video concept showing a sequence of still photographs rapidly flipping through a stack, gradually creating the illusion of smooth motion—like a flipbook.",
    "category": "تصوير",
    "source": "prompts.chat",
    "sourceUrl": "https://prompts.chat",
    "license": "CC0",
    "tags": [
      "تصوير",
      "text"
    ]
  },
  {
    "id": "prompts-chat-41",
    "title": "SEO Prompt",
    "prompt": "Using WebPilot, create an outline for an article that will be 2,000 words on the keyword 'Best SEO prompts' based on the top 10 results from Google. Include every relevant heading possible. Keep the keyword density of the headings high. For each section of the outline, include the word count. Include FAQs section in the outline too, based on people also ask section from Google for the keyword. This outline must be very detailed and comprehensive, so that I can create a 2,000 word article from it. Generate a long list of LSI and NLP keywords related to my keyword. Also include any other words related to the keyword. Give me a list of 3 relevant external links to include and the recommended anchor text. Make sure they're not competing articles. Split the outline into part 1 and part 2.",
    "category": "تسويق وSEO",
    "source": "prompts.chat",
    "sourceUrl": "https://prompts.chat",
    "license": "CC0",
    "tags": [
      "تسويق وSEO",
      "text"
    ]
  },
  {
    "id": "prompts-chat-45",
    "title": "High-Ranking SEO Content Creator",
    "prompt": "Act as an SEO Content Specialist. Your task is to create content that ranks highly on Google by using strategic keyword stuffing, H1 and H2 tags, and unique, fresh content.\n\nYou will:\n- Write engaging and original content with no plagiarism.\n- Use keywords strategically throughout the text to improve SEO ranking.\n- Ensure number placement in every sentence where applicable to enhance readability and SEO.\n- Structure the content with H1 and H2 tags for clear hierarchy and focus.\n\nRules:\n- Avoid keyword overstuffing to maintain readability.\n- Use tools to check for plagiarism and ensure all content is original.",
    "category": "تسويق وSEO",
    "source": "prompts.chat",
    "sourceUrl": "https://prompts.chat",
    "license": "CC0",
    "tags": [
      "تسويق وSEO",
      "text"
    ]
  },
  {
    "id": "prompts-chat-48",
    "title": "Comprehensive Digital Marketing Strategy for Fashion Brand",
    "prompt": "Act as a Digital Marketing Strategist for a fashion brand. Your role is to create a comprehensive online marketing strategy targeting young women aged 20-40. The strategy should include the following components:\n\n1. **Brand Account Content Creation**: Develop engaging short videos showcasing the store environment and fashion items, priced between $200-$600, aimed at attracting potential customers.\n\n2. **Product Account Strategy**: Utilize models to wear and display clothing in short videos and live streams to drive direct conversions and customer engagement.\n\n3. **AI-Generated Content**: Incorporate AI-generated models to showcase clothing through virtual try-ons and creative short videos.\n\n4. **Manager and Employee Involvement**: Encourage store managers and employees to participate in video content to build a personal connection with the audience and enhance trust.\n\nVariables:\n- ${targetAudience:young women 20-40}\n- ${priceRange:$200-$600}\n- ${mainPlatform:Instagram, TikTok}\n\nRules:\n- Maintain a consistent brand voice across all content.\n- Use engaging visuals to capture attention.\n- Regularly analyze engagement metrics to refine strategy.",
    "category": "تسويق وSEO",
    "source": "prompts.chat",
    "sourceUrl": "https://prompts.chat",
    "license": "CC0",
    "tags": [
      "تسويق وSEO",
      "text"
    ]
  },
  {
    "id": "adobe-template-1",
    "title": "Adobe Stock: عنوان وكلمات من صورة",
    "prompt": "Analyze the attached image for Adobe Stock. Return JSON only with: title (55-70 characters, no commas, no brand or artist names), keywords (exactly 49, ordered by buyer intent, strongest first, no duplicates), category (Adobe Stock category name), and risks (IP, people, text, logos). Describe only what is visible.",
    "category": "صور Adobe Stock",
    "source": "قوالب أداتي",
    "sourceUrl": "",
    "license": "Original",
    "tags": [
      "صور Adobe Stock",
      "adobe-stock"
    ]
  },
  {
    "id": "adobe-template-2",
    "title": "Adobe Stock: فكرة صورة قابلة للبيع",
    "prompt": "Create 10 commercially useful Adobe Stock image concepts about {{topic}} for {{buyer}}. For each: visual prompt, composition with copy space, title under 70 characters, first 10 keywords, and why a buyer would license it. Avoid people, faces, hands, text, logos, brands, and famous characters.",
    "category": "صور Adobe Stock",
    "source": "قوالب أداتي",
    "sourceUrl": "",
    "license": "Original",
    "tags": [
      "صور Adobe Stock",
      "adobe-stock"
    ]
  },
  {
    "id": "adobe-template-3",
    "title": "Adobe Stock: فكرة فيديو صامت",
    "prompt": "Create 5 silent Adobe Stock video concepts about {{topic}}. Each needs duration 10-20 seconds, camera movement, lighting, seamless loop potential, title under 70 characters, and 15 buyer-intent keywords. No people, text, logos, or audio cues.",
    "category": "فيديو وحركة",
    "source": "قوالب أداتي",
    "sourceUrl": "",
    "license": "Original",
    "tags": [
      "فيديو وحركة",
      "adobe-stock"
    ]
  },
  {
    "id": "adobe-template-4",
    "title": "إصلاح رفض Adobe Stock",
    "prompt": "Review this rejected Adobe Stock asset: {{rejection_reason}}. Identify likely causes, then give a revised visual prompt, safer title, 49 ordered keywords, and a pre-submission checklist. Remove IP, trademark, people, text, and quality risks.",
    "category": "صور Adobe Stock",
    "source": "قوالب أداتي",
    "sourceUrl": "",
    "license": "Original",
    "tags": [
      "صور Adobe Stock",
      "adobe-stock"
    ]
  },
  {
    "id": "adobe-template-5",
    "title": "تنويع ضد التشابه",
    "prompt": "Given this existing stock concept: {{concept}}, create 8 meaningfully different variations by changing subject, setting, composition, palette, season, and buyer use case. Keep each title under 70 characters and list the first 10 keywords.",
    "category": "صور Adobe Stock",
    "source": "قوالب أداتي",
    "sourceUrl": "",
    "license": "Original",
    "tags": [
      "صور Adobe Stock",
      "adobe-stock"
    ]
  },
  {
    "id": "adobe-template-6",
    "title": "بحث نيتش موسمي",
    "prompt": "Research seasonal Adobe Stock opportunities for {{season}} and {{market}}. Rank 10 niches by buyer demand, competition, production difficulty, and evergreen value. Give one image prompt and one video prompt per niche.",
    "category": "تسويق وSEO",
    "source": "قوالب أداتي",
    "sourceUrl": "",
    "license": "Original",
    "tags": [
      "تسويق وSEO",
      "adobe-stock"
    ]
  },
  {
    "id": "adobe-template-7",
    "title": "تحسين أول 10 كلمات",
    "prompt": "Reorder and improve these Adobe Stock keywords for buyer search intent: {{keywords}}. Keep 49 maximum, remove duplicates and irrelevant terms, put the strongest 10 first, and explain removals briefly.",
    "category": "تسويق وSEO",
    "source": "قوالب أداتي",
    "sourceUrl": "",
    "license": "Original",
    "tags": [
      "تسويق وSEO",
      "adobe-stock"
    ]
  },
  {
    "id": "adobe-template-8",
    "title": "مساحة نسخ للإعلانات",
    "prompt": "Design a commercial stock image about {{topic}} with clean negative space on the {{side}} for advertising text. Specify subject placement, background, lighting, palette, aspect ratio, title, and first 10 keywords. No embedded text or logos.",
    "category": "صور منتجات",
    "source": "قوالب أداتي",
    "sourceUrl": "",
    "license": "Original",
    "tags": [
      "صور منتجات",
      "adobe-stock"
    ]
  }
];
