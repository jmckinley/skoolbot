# How to Host Your Privacy Policy on GitHub

## Option 1: GitHub Repository (Quick & Easy) ⭐ RECOMMENDED

### Step 1: Create/Use a GitHub Repository

1. Go to [github.com](https://github.com) and sign in
2. Either:
   - Create a new repository called `newskoolbot` or `skoolbot`
   - Use an existing repository

### Step 2: Upload Privacy Policy

Push your code to GitHub (including the `PRIVACY_POLICY.md` file):

```bash
cd /Users/johnmckinley/newskoolbot

# Initialize git if you haven't already
git init

# Add all files
git add .

# Commit
git commit -m "Add SkoolBot extension with privacy policy"

# Add your GitHub repository as remote
git remote add origin https://github.com/YOUR_USERNAME/newskoolbot.git

# Push to GitHub
git push -u origin main
```

### Step 3: Get the Privacy Policy URL

After pushing, your privacy policy will be available at:

**GitHub Web View (Pretty):**
```
https://github.com/YOUR_USERNAME/newskoolbot/blob/main/PRIVACY_POLICY.md
```

**Raw URL (Direct markdown):**
```
https://raw.githubusercontent.com/YOUR_USERNAME/newskoolbot/main/PRIVACY_POLICY.md
```

**Use the GitHub web view URL** - it's more user-friendly and looks professional.

---

## Option 2: GitHub Pages (Most Professional) ⭐⭐

GitHub Pages provides a custom website URL that looks very professional.

### Step 1: Enable GitHub Pages

1. Push your code to GitHub (see Option 1)
2. Go to your repository on GitHub
3. Click **Settings** → **Pages** (in sidebar)
4. Under "Source", select:
   - Branch: `main`
   - Folder: `/` (root)
5. Click **Save**

### Step 2: Wait for Deployment (1-2 minutes)

GitHub will build your site. Once ready, you'll see:
```
✅ Your site is live at https://YOUR_USERNAME.github.io/newskoolbot/
```

### Step 3: Access Your Privacy Policy

Your privacy policy will be available at:
```
https://YOUR_USERNAME.github.io/newskoolbot/PRIVACY_POLICY
```

**Note:** GitHub Pages automatically renders `.md` files as HTML, so you can remove the `.md` extension in the URL.

### Step 4: Create a Pretty HTML Version (Optional)

For an even nicer look, create an `index.html` in the root:

```html
<!DOCTYPE html>
<html>
<head>
    <title>SkoolBot Privacy Policy</title>
    <meta charset="utf-8">
    <style>
        body {
            font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif;
            max-width: 800px;
            margin: 0 auto;
            padding: 20px;
            line-height: 1.6;
        }
        h1 { color: #14B8A6; }
        h2 { color: #0D9488; margin-top: 2em; }
        code { background: #f4f4f4; padding: 2px 6px; border-radius: 3px; }
    </style>
</head>
<body>
    <div id="content"></div>
    <script src="https://cdn.jsdelivr.net/npm/marked/marked.min.js"></script>
    <script>
        fetch('PRIVACY_POLICY.md')
            .then(r => r.text())
            .then(text => {
                document.getElementById('content').innerHTML = marked.parse(text);
            });
    </script>
</body>
</html>
```

Then your privacy policy is at: `https://YOUR_USERNAME.github.io/newskoolbot/`

---

## What to Enter in Chrome Web Store

### Privacy Policy URL Field

Enter one of these URLs:

**Option 1 (GitHub Repo):**
```
https://github.com/YOUR_USERNAME/newskoolbot/blob/main/PRIVACY_POLICY.md
```

**Option 2 (GitHub Pages):**
```
https://YOUR_USERNAME.github.io/newskoolbot/PRIVACY_POLICY
```

### Single Purpose Description

Chrome Web Store also asks for a "Single Purpose Description". Use this:

```
SkoolBot helps students manage their Google Classroom assignments, grades,
and tasks by providing a unified dashboard with notifications and organization
tools. All data is stored locally in the user's browser.
```

### Justification for Permissions

If asked to justify permissions, use:

**Storage Permission:**
```
Required to store user settings, preferences, and locally cached Google
Classroom data for offline access and quick loading.
```

**Alarms Permission:**
```
Required to schedule periodic syncing of Google Classroom data and to
trigger daily digest notifications at user-configured times.
```

**Notifications Permission:**
```
Required to notify users about upcoming assignment due dates, new
announcements, and graded work based on their preferences.
```

**Identity Permission:**
```
Required for OAuth 2.0 authentication with Google to securely access
the user's Google Classroom data through official Google APIs.
```

---

## Quick Setup Checklist

- [ ] Create GitHub repository
- [ ] Push code including `PRIVACY_POLICY.md`
- [ ] Enable GitHub Pages (optional but recommended)
- [ ] Copy privacy policy URL
- [ ] Paste URL into Chrome Web Store "Privacy Policy" field
- [ ] Fill in justifications for permissions
- [ ] Save and continue with submission

---

## Example URLs (Replace with Your Username)

**For GitHub Username: `johnmckinley`**

GitHub Repo:
```
https://github.com/johnmckinley/newskoolbot/blob/main/PRIVACY_POLICY.md
```

GitHub Pages:
```
https://johnmckinley.github.io/newskoolbot/PRIVACY_POLICY
```

---

## Need Help?

If you run into issues:
1. Make sure your repository is **public** (not private)
2. Verify the file is named exactly `PRIVACY_POLICY.md`
3. Wait a few minutes after pushing for GitHub to update
4. Test the URL in your browser before submitting to Chrome Web Store

---

**That's it! Your privacy policy will be professionally hosted and publicly accessible for the Chrome Web Store.**
