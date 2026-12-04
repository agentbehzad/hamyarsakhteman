#!/bin/bash
# Generate site images in background (logged to scripts/imggen.log)
cd /home/z/my-project/public/images || exit 1

z-ai image -p "Professional photo of a modern construction site with workers in safety helmets reviewing blueprints, teal and warm amber color tones, golden hour light, high quality, detailed" -o "./hero.jpg" -s 1344x768
echo "done hero" >> /home/z/my-project/scripts/imggen.log

z-ai image -p "Old worn-out residential kitchen before renovation, dated wooden cabinets, cracked tiles, dim lighting, real estate photography, realistic" -o "./project-kitchen-before.jpg" -s 1024x1024
echo "done kitchen-before" >> /home/z/my-project/scripts/imggen.log

z-ai image -p "Beautiful renovated modern kitchen after remodeling, white cabinets, teal accent backsplash tiles, warm lighting, professional interior photography, high quality" -o "./project-kitchen-after.jpg" -s 1024x1024
echo "done kitchen-after" >> /home/z/my-project/scripts/imggen.log

z-ai image -p "Old building exterior facade with damaged plaster and stained walls before renovation, realistic photography, daylight" -o "./project-facade-before.jpg" -s 1024x1024
echo "done facade-before" >> /home/z/my-project/scripts/imggen.log

z-ai image -p "Renovated modern building exterior facade with cream travertine stone cladding and large windows, professional architecture photography, daylight, high quality" -o "./project-facade-after.jpg" -s 1024x1024
echo "done facade-after" >> /home/z/my-project/scripts/imggen.log

z-ai image -p "Old outdated bathroom with rusty fixtures and cracked ceramic tiles before renovation, realistic photography" -o "./project-bathroom-before.jpg" -s 1024x1024
echo "done bathroom-before" >> /home/z/my-project/scripts/imggen.log

z-ai image -p "Renovated modern bathroom with elegant gray porcelain tiles, glass shower cabin, chrome fixtures, warm lighting, professional interior photography, high quality" -o "./project-bathroom-after.jpg" -s 1024x1024
echo "done bathroom-after" >> /home/z/my-project/scripts/imggen.log

echo "ALL_DONE" >> /home/z/my-project/scripts/imggen.log
