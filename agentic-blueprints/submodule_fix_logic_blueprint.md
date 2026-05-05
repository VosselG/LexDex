# Git Submodule Fix Implementation Blueprint

## Objective
Execute the necessary Git commands to untrack the `lexdex` submodule reference and stage the actual directory contents for the next commit.

## 1. Git Command Execution
- **Environment:** Execute these commands in the root directory of the `portfolio_v2` project.
- **Command 1: Untrack the Submodule**
  - `git rm --cached lexdex`
  - *Action:* This removes the `160000` (gitlink/submodule) entry from Git's staging area without touching the physical files on the disk.
- **Command 2: Stage the Files**
  - `git add lexdex/`
  - *Action:* The trailing slash is important here. It tells Git to look *inside* the folder and add all the files (`index.html`, `style.css`, etc.) as standard files belonging to the current repository.
- **Command 3: Verification**
  - `git status`
  - *Action:* Confirm that all the files within `lexdex/` are now listed as "Changes to be committed".

## Quality Assurance & Risk Review
- **Trailing Slash Risk:** If I were to type `git add lexdex` (without the slash) immediately after removing it, Git might try to add it back as a submodule if any internal git tracking was confused. Using `git add lexdex/` explicitly forces Git to treat it as a directory of files.
- **Safety:** Since I am exclusively using `--cached`, there is zero risk of deleting the actual source code we worked on today.

This blueprint provides the exact shell execution instructions required.