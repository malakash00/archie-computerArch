# ARCHIE
GitHub Pages publishes public/ on pushes to main. The online tutor is deployed separately in Cloudflare Workers with a Workers AI binding named AI. The Pages workflow does not deploy the backend. The legacy Groq configuration is inactive.

Use https://malakash00.github.io/archie-computerArch/tutor.html#9 and choose Ask online. Local search stays on the device. Online questions and selected study context go to Cloudflare. Only paired browsers can access inference. Device pairing displays the public P-256 identifier. The signing key remains in IndexedDB. Clearing site storage or changing browser requires approval of a new public identifier in the Worker. Only pair trusted devices and keep other sites on this GitHub Pages origin trusted.
The public library includes course PDFs, slide previews, bilingual notes in PDF and Word, and ZIP bundles. The Notes ZIP contains the Word editions. The app caches the library index, not all document downloads.
