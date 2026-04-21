#!/bin/bash

echo "🔍 Starte Git-Push-Analyse..."

# 1. Check ob Remote überhaupt gesetzt ist
REMOTE=$(git remote -v)
if [ -z "$REMOTE" ]; then
    echo "❌ Fehler: Kein Remote (origin) gefunden! Du musst 'git remote add origin URL' machen."
    exit 1
fi
echo "✅ Remote gefunden: $REMOTE"

# 2. Check Repo-Größe (Der 'Fette-Dateien' Killer)
# Schaut nach, ob Dateien über 1MB im Staging sind
echo "box_drawing_70_70"
echo "📏 Checke Dateigrößen im Commit..."
find . -path ./.git -prune -o -size +1M -print | grep -v "node_modules"

# 3. Den SSH-Agent checken (Falls du SSH nutzt)
if [[ "$REMOTE" == *"git@"* ]]; then
    echo "🔑 SSH-Verbindung wird geprüft..."
    ssh-add -l > /dev/null 2>&1
    if [ $? -ne 0 ]; then
        echo "⚠️ SSH-Key nicht geladen. Versuche zu laden..."
        eval "$(ssh-agent -s)"
        ssh-add ~/.ssh/id_rsa # Oder dein spezifischer Key
    fi
fi

# 4. Der "Safe-Push" Versuch
echo "🚀 Versuche Push mit Verbose-Output..."
git push -u origin $(git branch --show-current) --verbose
