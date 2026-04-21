#!/bin/bash

echo "🚀 Starte Git-Heilung..."

# 1. Rechte fixen (Klassiker bei Docker-Projekten)
sudo chown -R $USER:$USER .git
sudo chown -R $USER:$USER .

# 2. Bestehenden Index löschen (falls korrupt oder zu fett)
rm -f .git/index

# 3. Sicherstellen, dass .gitignore existiert und die fetten Sachen ignoriert
cat <<EOF > .gitignore
node_modules
.next
.env
*.log
uploads/*
!uploads/.gitkeep
public/uploads/*
!public/uploads/.gitkeep
EOF

echo "✅ .gitignore wurde aktualisiert (node_modules und uploads werden ignoriert)"

# 4. Git Cache leeren (entfernt versehentlich getrackte node_modules)
git rm -r --cached . 2>/dev/null

# 5. Alles neu hinzufügen (jetzt respektiert er die .gitignore)
git add .

echo "✨ Alles bereit für den Commit."
echo "Gib jetzt ein: git commit -m 'fix: repo cleaned and ready'"
