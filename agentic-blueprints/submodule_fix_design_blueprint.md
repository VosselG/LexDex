# Git Submodule Fix Design Blueprint

## Objective
Fix the "arrow pointing to the right" issue on GitHub by converting the `lexdex` directory from a Git submodule reference (gitlink) into a standard tracked folder within the `portfolio_v2` repository.

## Context
When inspecting the Git index via `git ls-files --stage lexdex`, the directory returned a mode of `160000`. This means Git currently considers `lexdex` to be a standalone nested repository (a submodule). Because of this, when you push your code to GitHub, only a pointer to a specific commit is uploaded, rather than the actual game files (`index.html`, `style.css`, etc.). Consequently, the hosting provider (e.g., Cloudflare Pages, Netlify) pulls an empty folder and the sub-website fails to load on `vossel.ca`.

## 1. Git Conversion
- **Action:** Remove the `lexdex` directory from Git's cache as a submodule, and re-add it as a standard collection of files.
- **Commands Required:**
  1. `git rm --cached lexdex`: This will safely un-track the submodule reference without deleting your actual local files.
  2. `git add lexdex/`: This will forcefully re-add all the contents inside the folder as normal files belonging to the main `portfolio_v2` repo.

## Quality Assurance Review
- **Data Loss Risk Check:** Does `git rm --cached` delete local files? No. It only removes the entry from the Git index. The actual files we worked on remain completely intact on your hard drive.
- **Hidden `.git` Folder Check:** I verified using `Get-ChildItem` that there is currently no hidden `.git` folder inside `lexdex`. The issue is purely a lingering artifact in the main repo's index.
- **Outcome:** After these commands, Git will track the thousands of lines of code inside `lexdex` normally, meaning your next push will finally upload the actual game to GitHub, and your live site will correctly build it.