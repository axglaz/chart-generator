# GitHub Setup Guide

Since you're experiencing SEP panic issues and can't use the GitHub Desktop app, here's how to push this project to GitHub using just the command line.

## Step 1: Create a New Repository on GitHub

1. Go to https://github.com/new
2. Repository name: `chart-generator` (or your preferred name)
3. Description: "Professional chart generator - no build step required"
4. Choose Public or Private
5. **DO NOT** initialize with README, .gitignore, or license (we already have these)
6. Click "Create repository"

## Step 2: Connect Your Local Repo to GitHub

After creating the repo, GitHub will show you commands. Use these:

```bash
# Navigate to your project
cd "/Users/axglaz/Library/CloudStorage/GoogleDrive-axglaz@gmail.com/My Drive/? Glazier Design/Vibe Coding/# Chart Generator"

# Add the remote (replace YOUR_USERNAME with your GitHub username)
git remote add origin https://github.com/YOUR_USERNAME/chart-generator.git

# Verify the remote was added
git remote -v

# Push your code
git push -u origin main
```

## Step 3: Authenticate

When you run `git push`, you'll be prompted for credentials:
- **Username**: Your GitHub username
- **Password**: Use a **Personal Access Token** (NOT your GitHub password)

### Creating a Personal Access Token:

1. Go to https://github.com/settings/tokens
2. Click "Generate new token" → "Generate new token (classic)"
3. Give it a name like "Chart Generator CLI"
4. Select scopes: `repo` (full control of private repositories)
5. Click "Generate token"
6. **COPY THE TOKEN** (you won't see it again!)
7. Use this token as your password when pushing

## Step 4: Save Credentials (Optional)

To avoid entering credentials every time:

```bash
# Cache credentials for 1 hour
git config --global credential.helper 'cache --timeout=3600'

# Or store permanently in macOS Keychain
git config --global credential.helper osxkeychain
```

## Alternative: Use SSH Instead

If you prefer SSH authentication:

1. Generate SSH key (if you don't have one):
   ```bash
   ssh-keygen -t ed25519 -C "your_email@example.com"
   ```

2. Add to ssh-agent:
   ```bash
   eval "$(ssh-agent -s)"
   ssh-add ~/.ssh/id_ed25519
   ```

3. Copy public key:
   ```bash
   pbcopy < ~/.ssh/id_ed25519.pub
   ```

4. Add to GitHub: https://github.com/settings/keys → "New SSH key"

5. Change remote to SSH:
   ```bash
   git remote set-url origin git@github.com:YOUR_USERNAME/chart-generator.git
   ```

6. Push:
   ```bash
   git push -u origin main
   ```

## Making Future Changes

After the initial push, your workflow is:

```bash
# Make changes to your files
# Stage changes
git add .

# Commit with a message
git commit -m "your commit message"

# Push to GitHub
git push
```

## Common Issues

### Issue: "Repository not found"
- Check your username and repo name in the remote URL
- Verify you have access to the repository

### Issue: "Authentication failed"
- Make sure you're using a Personal Access Token, not your password
- Check the token has the correct scopes

### Issue: "Failed to push some refs"
- Someone else pushed changes. Pull first:
  ```bash
  git pull origin main --rebase
  git push
  ```

## Quick Commands Reference

```bash
# View commit history
git log --oneline

# Check current status
git status

# View remote URLs
git remote -v

# Create a new branch
git checkout -b feature-name

# Switch branches
git checkout main

# See what changed
git diff
```

## Need Help?

- Git documentation: https://git-scm.com/doc
- GitHub docs: https://docs.github.com
- Personal Access Tokens: https://docs.github.com/en/authentication/keeping-your-account-and-data-secure/creating-a-personal-access-token
