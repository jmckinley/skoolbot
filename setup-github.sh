#!/bin/bash

# SkoolBot GitHub Setup Script
# This script helps you push your code to GitHub and host the privacy policy

echo "🚀 SkoolBot GitHub Setup"
echo "======================="
echo ""

# Check if git is initialized
if [ ! -d ".git" ]; then
    echo "📦 Initializing git repository..."
    git init
    echo ""
fi

# Get GitHub username
echo "Please enter your GitHub username:"
read -p "Username: " github_username

if [ -z "$github_username" ]; then
    echo "❌ Username cannot be empty!"
    exit 1
fi

echo ""
echo "📝 Repository name options:"
echo "   1. newskoolbot (matches folder name)"
echo "   2. skoolbot (shorter)"
echo "   3. Custom name"
echo ""
read -p "Choose option (1/2/3): " repo_choice

case $repo_choice in
    1)
        repo_name="newskoolbot"
        ;;
    2)
        repo_name="skoolbot"
        ;;
    3)
        read -p "Enter custom repository name: " repo_name
        ;;
    *)
        repo_name="newskoolbot"
        ;;
esac

echo ""
echo "📋 Summary:"
echo "   Username: $github_username"
echo "   Repository: $repo_name"
echo ""
echo "Your privacy policy will be available at:"
echo "   https://github.com/$github_username/$repo_name/blob/main/PRIVACY_POLICY.md"
echo ""

read -p "Continue with setup? (y/n): " confirm
if [ "$confirm" != "y" ]; then
    echo "Setup cancelled."
    exit 0
fi

echo ""
echo "🔧 Setting up git..."

# Create .gitignore if it doesn't exist
if [ ! -f ".gitignore" ]; then
    cat > .gitignore << 'EOF'
node_modules/
dist/
.DS_Store
*.log
.env
.vscode/
EOF
    echo "   ✅ Created .gitignore"
fi

# Add all files
echo "   📦 Adding files..."
git add .

# Commit
echo "   💾 Creating commit..."
git commit -m "Initial commit: SkoolBot extension with privacy policy" || echo "   ℹ️  Nothing new to commit"

# Check if remote already exists
if git remote | grep -q "^origin$"; then
    echo "   ℹ️  Remote 'origin' already exists"
    current_remote=$(git remote get-url origin)
    echo "   Current: $current_remote"
    read -p "   Replace with new URL? (y/n): " replace_remote
    if [ "$replace_remote" = "y" ]; then
        git remote remove origin
        git remote add origin "https://github.com/$github_username/$repo_name.git"
        echo "   ✅ Updated remote URL"
    fi
else
    git remote add origin "https://github.com/$github_username/$repo_name.git"
    echo "   ✅ Added remote 'origin'"
fi

echo ""
echo "🌐 Next Steps:"
echo ""
echo "1. Create the repository on GitHub:"
echo "   → Go to: https://github.com/new"
echo "   → Repository name: $repo_name"
echo "   → Make it PUBLIC (not private)"
echo "   → Do NOT initialize with README, .gitignore, or license"
echo "   → Click 'Create repository'"
echo ""
echo "2. Push your code:"
echo "   → Run: git push -u origin main"
echo "   → (or: git push -u origin master if using master branch)"
echo ""
echo "3. Your privacy policy will be at:"
echo "   https://github.com/$github_username/$repo_name/blob/main/PRIVACY_POLICY.md"
echo ""
echo "4. (Optional) Enable GitHub Pages for a prettier URL:"
echo "   → Go to: https://github.com/$github_username/$repo_name/settings/pages"
echo "   → Source: main branch, / (root)"
echo "   → Save"
echo "   → Privacy policy will be at:"
echo "     https://$github_username.github.io/$repo_name/PRIVACY_POLICY"
echo ""
echo "5. Enter this URL in Chrome Web Store:"
echo "   https://github.com/$github_username/$repo_name/blob/main/PRIVACY_POLICY.md"
echo ""
echo "✅ Setup complete! Follow the steps above to finish."
