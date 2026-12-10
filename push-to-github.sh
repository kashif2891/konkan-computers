#!/usr/bin/env bash
# Konkan Computers - code GitHub par bhejne ka help script
set -u

echo "================================================="
echo "  Konkan Computers - code GitHub par bhejna"
echo "================================================="
echo
echo "Pehle browser mai https://github.com/new kholo:"
echo "  Repository name : konkan-computers"
echo "  Visibility      : Public"
echo "  README / .gitignore kuch add mat karo."
echo
read -r -p "GitHub username: " GHUSER
read -r -p "Aapka naam (commit mai dikhega): " NAME
read -r -p "Aapka email (commit mai dikhega): " EMAIL
echo

if [ -z "$GHUSER" ] || [ -z "$NAME" ] || [ -z "$EMAIL" ]; then
  echo "Saari detail chahiye. Script dobara chalao."
  read -r -p "Band karne ke liye Enter dabao..." _
  exit 1
fi

git config user.name "$NAME"
git config user.email "$EMAIL"

git add -A
if git commit -m "Konkan Computers website: laptops, IT, software and data entry

🤖 Generated with Codebuff
Co-Authored-By: Codebuff <noreply@codebuff.com>"; then
  echo "Commit ban gaya."
else
  echo "Naya change nahi tha, purana commit use hoga."
fi

REMOTE="https://github.com/$GHUSER/konkan-computers.git"
if git remote get-url origin >/dev/null 2>&1; then
  git remote set-url origin "$REMOTE"
else
  git remote add origin "$REMOTE"
fi
echo "Remote set: $REMOTE"

if [ -n "${NO_PUSH:-}" ]; then
  echo "NO_PUSH set hai, push skip."
  exit 0
fi

echo
echo "Ab GitHub login ka popup aa sakta hai. Usme sign in karo."
echo
if git push -u origin main; then
  echo
  echo "Ho gaya! Repo: https://github.com/$GHUSER/konkan-computers"
  echo "Ab GitHub mai Settings > Pages > main /(root) chuno."
else
  echo
  echo "Push nahi hua. Upar ki error line padho."
  echo "Agar repo nahi mila: GitHub par konkan-computers naam ka repo banao."
  echo "Agar login fail hua: GitHub password ki jagah Personal Access Token daalo."
fi

echo
read -r -p "Band karne ke liye Enter dabao..." _
