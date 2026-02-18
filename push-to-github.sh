#!/bin/bash

# Chart Generator - GitHub Push Helper
# This script helps you push your code to GitHub

set -e  # Exit on error

echo "═══════════════════════════════════════════════"
echo "   Chart Generator - GitHub Setup"
echo "═══════════════════════════════════════════════"
echo ""

# Check if we're in a git repo
if [ ! -d .git ]; then
    echo "❌ Error: Not a git repository"
    exit 1
fi

echo "✅ Git repository detected"
echo ""

# Check current status
echo "📋 Current status:"
git status --short
echo ""

# Check if remote exists
if git remote | grep -q "origin"; then
    echo "✅ Remote 'origin' already configured:"
    git remote get-url origin
    echo ""
    read -p "Do you want to change the remote URL? (y/N): " change_remote
    if [[ $change_remote == "y" || $change_remote == "Y" ]]; then
        read -p "Enter new GitHub repository URL: " new_url
        git remote set-url origin "$new_url"
        echo "✅ Remote URL updated"
    fi
else
    echo "⚠️  No remote 'origin' configured"
    echo ""
    echo "To set up remote, you need to:"
    echo "1. Create a new repository on GitHub: https://github.com/new"
    echo "2. Copy the repository URL (HTTPS or SSH)"
    echo ""
    read -p "Enter your GitHub repository URL: " repo_url
    
    if [ -z "$repo_url" ]; then
        echo "❌ No URL provided. Exiting."
        exit 1
    fi
    
    git remote add origin "$repo_url"
    echo "✅ Remote 'origin' added: $repo_url"
fi

echo ""
echo "───────────────────────────────────────────────"
echo ""

# Check for uncommitted changes
if [ -n "$(git status --porcelain)" ]; then
    echo "⚠️  You have uncommitted changes:"
    git status --short
    echo ""
    read -p "Do you want to commit these changes? (y/N): " do_commit
    
    if [[ $do_commit == "y" || $do_commit == "Y" ]]; then
        read -p "Enter commit message: " commit_msg
        if [ -z "$commit_msg" ]; then
            commit_msg="Update files"
        fi
        git add .
        git commit -m "$commit_msg"
        echo "✅ Changes committed"
    fi
fi

echo ""
echo "───────────────────────────────────────────────"
echo ""

# Get current branch
current_branch=$(git branch --show-current)
echo "📍 Current branch: $current_branch"
echo ""

# Check if branch exists on remote
if git ls-remote --exit-code --heads origin "$current_branch" >/dev/null 2>&1; then
    echo "✅ Branch exists on remote"
    echo ""
    read -p "Ready to push to GitHub? (y/N): " do_push
else
    echo "⚠️  Branch doesn't exist on remote (first push)"
    echo ""
    read -p "Ready to push to GitHub? (y/N): " do_push
fi

if [[ $do_push == "y" || $do_push == "Y" ]]; then
    echo ""
    echo "🚀 Pushing to GitHub..."
    echo ""
    
    if git ls-remote --exit-code --heads origin "$current_branch" >/dev/null 2>&1; then
        git push
    else
        git push -u origin "$current_branch"
    fi
    
    if [ $? -eq 0 ]; then
        echo ""
        echo "═══════════════════════════════════════════════"
        echo "✅ Successfully pushed to GitHub!"
        echo "═══════════════════════════════════════════════"
        echo ""
        # Try to extract repo info for URL
        remote_url=$(git remote get-url origin)
        if [[ $remote_url =~ github.com[:/]([^/]+)/([^/.]+) ]]; then
            user="${BASH_REMATCH[1]}"
            repo="${BASH_REMATCH[2]}"
            echo "🌐 View on GitHub: https://github.com/$user/$repo"
        fi
    else
        echo ""
        echo "❌ Push failed. Common issues:"
        echo ""
        echo "1. Authentication failed:"
        echo "   - Use Personal Access Token (not password)"
        echo "   - Create one at: https://github.com/settings/tokens"
        echo ""
        echo "2. Repository not found:"
        echo "   - Check the repository URL"
        echo "   - Make sure the repo exists on GitHub"
        echo ""
        echo "3. Permission denied:"
        echo "   - Check you have write access"
        echo "   - If using SSH, make sure keys are set up"
        exit 1
    fi
else
    echo ""
    echo "Cancelled. No changes pushed."
fi

echo ""
