# ARCHIE on GitHub Pages

Use this directory as the repository root. Include .github/workflows/publish.yml. Do not upload the parent folder. Only public/ is deployed as the website. Check that you may share the bundled course explanations and questions. Private PDFs, Word files, local notes and full PDF search are excluded.

1. Create a GitHub repository on main. In Settings > Pages choose GitHub Actions as Source once the repository exists. Use the default github.io domain.
2. In Cloudflare Workers & Pages register a workers.dev subdomain. Copy the account ID and create an API token using the Edit Cloudflare Workers template limited to this account. This deployment uses the Worker name archie-private-tutor. Reserve that name for this project.
3. Under GitHub Settings > Secrets and variables > Actions create four repository secrets. Never commit the values.
   - CLOUDFLARE_ACCOUNT_ID
   - CLOUDFLARE_API_TOKEN
   - GROQ_API_KEY (fresh key)
   - ACCESS_TOKEN (generate 32 random alphanumeric characters with a password manager, separate from all API keys)
4. Push the contents of this directory to main, including .github. If already uploaded, run Actions > Publish ARCHIE > Run workflow. Check the run and open the Pages URL. Each deployment runs a short Groq question before publishing. A failed check blocks Pages publication but the Worker may already be updated.
5. Open ARCHIE tutor and enter ACCESS_TOKEN in the private code box. Only select remember on a personal browser. A signed session lasts seven days. Browser storage is shared with other projects on the same origin. Use a dedicated GitHub account for Pages if other projects on that origin are untrusted. Forget device clears this browser's saved session. Rotate ACCESS_TOKEN and redeploy to invalidate all sessions.

Only trusted maintainers should have write access. Pushing to main triggers deployment. The site is public and the tutor is private. Online questions send the question and selected context through Cloudflare to Groq. Local search stays in the browser.
Without all four secrets, the workflow publishes study pages with local search only. Rerun it after configuring secrets.
