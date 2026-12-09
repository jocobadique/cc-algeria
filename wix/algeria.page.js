// Wix page code for the Algeria Initiative page, which holds two custom elements:
//   #customElement1  <cc-algeria>  the monument cards, from the "Monuments" collection
//   #customElement2  <cc-gallery>  the photos and videos from Timgad, from the
//                                  "AlgeriaGallery" collection
// Change the IDs if the elements have different ones in Studio.
//
// Items with Published unchecked are left out; Order sets the order.
//
// It also sets the page's structured data (JSON-LD) from the same items. The
// element draws the cards in the browser, so this is what puts the monuments
// in the HTML Wix renders for search engines. It uses only the client's text
// (name, description, location, photos), not the fields added for the redesign.
import wixData from "wix-data";
import wixSeoFrontend from "wix-seo-frontend";

// wix:image://v1/<mediaId>/<name>#originWidth=..  ->  https://static.wixstatic.com/media/<mediaId>
function imageUrl(value) {
  const m = String(value || "").match(/^wix:image:\/\/v1\/([^/#]+)/);
  return m ? `https://static.wixstatic.com/media/${m[1]}` : "";
}

function structuredData(items) {
  return [
    {
      "@context": "https://schema.org",
      "@type": "ItemList",
      name: "The Algeria Monument Project",
      itemListElement: items.map((m, i) => {
        const place = { "@type": "TouristAttraction", name: m.title };
        if (m.description) place.description = m.description;
        if (m.location) place.address = m.location;
        const images = [m.coverImage, m.image2].map(imageUrl).filter(Boolean);
        if (images.length) place.image = images;
        return { "@type": "ListItem", position: i + 1, item: place };
      }),
    },
  ];
}

async function load(collection) {
  try {
    const { items } = await wixData.query(collection).eq("published", true).ascending("order").limit(100).find();
    return items;
  } catch (err) {
    console.error(`Could not load ${collection}`, err);
    return [];
  }
}

$w.onReady(async () => {
  const [items, gallery] = await Promise.all([load("Monuments"), load("AlgeriaGallery")]);
  $w("#customElement1").setAttribute("monuments", JSON.stringify(items));
  $w("#customElement2").setAttribute("gallery", JSON.stringify(gallery));
  // Awaited inside onReady so the server render includes it.
  if (items.length) {
    await wixSeoFrontend.setStructuredData(structuredData(items)).catch((err) => console.error("Could not set structured data", err));
  }
});
