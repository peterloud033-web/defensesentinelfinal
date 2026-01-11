# Cloudflare Deployment Guide: Solving the White Screen

The reason you see a blank white screen is that Cloudflare is currently serving your **source code** (`.tsx` and `.ts` files) directly. Web browsers cannot run these files; they only understand compiled JavaScript.

To fix this, you have two options:

## Option 1: Automatic Build (Recommended)
If you have connected your folder to Cloudflare via **Git (GitHub/GitLab)**:
1. Go to your project in the **Cloudflare Dashboard**.
2. Go to **Settings** > **Builds & deployments** > **Configure Build Settings**.
3. Set the following:
   - **Framework preset**: `None` (or `Vite`)
   - **Build command**: `npm run build`
   - **Build output directory**: `dist`
4. Save and click **Retry deployment**.

## Option 2: Direct Upload (Manual)
If you are uploading a **ZIP file** or **dragging a folder**:
1. Open your terminal in the `defsentinel` folder.
2. Run the build command:
   ```bash
   npm install
   npm run build
   ```
3. A new folder named **`dist`** will be created.
4. **Important**: Upload *only* the contents of the `dist` folder to Cloudflare, DO NOT upload the whole project folder.

## Troubleshooting the "White Screen"
- **API Key**: Ensure you have added the `VITE_GEMINI_API_KEY` in the Cloudflare Dashboard under **Settings** > **Environment Variables** (not just in `.env.local` which is hidden from Cloudflare).
- **Console Errors**: If it still doesn't work, right-click the page, select **Inspect**, and click the **Console** tab to see any specific error messages.
