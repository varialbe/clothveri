#!/bin/bash

REPORT_FILE="slop-report.txt"

echo "🚨 Starte Anti-AI-Slop Debugger..." > $REPORT_FILE
echo "=====================================" >> $REPORT_FILE
echo "Datum: $(date)" >> $REPORT_FILE
echo "" >> $REPORT_FILE

echo "🕵️‍♂️ 1. Checke .env Datei..." | tee -a $REPORT_FILE
if [ -f .env ]; then
    echo "✅ .env existiert." >> $REPORT_FILE
    grep -q "DATABASE_URL" .env && echo "✅ DATABASE_URL ist da" >> $REPORT_FILE || echo "❌ DATABASE_URL FEHLT!" >> $REPORT_FILE
    grep -q "GEMINI_API_KEY" .env && echo "✅ GEMINI_API_KEY ist da" >> $REPORT_FILE || echo "❌ GEMINI_API_KEY FEHLT!" >> $REPORT_FILE
    grep -q "CLOUDINARY_URL" .env && echo "✅ CLOUDINARY_URL ist da" >> $REPORT_FILE || echo "❌ CLOUDINARY_URL FEHLT!" >> $REPORT_FILE
else
    echo "❌ KEINE .env DATEI GEFUNDEN! (Ohne die crasht Next.js sofort)" >> $REPORT_FILE
fi
echo "" >> $REPORT_FILE

echo "🐳 2. Checke Docker Container..." | tee -a $REPORT_FILE
docker ps -a >> $REPORT_FILE
echo "" >> $REPORT_FILE

echo "🔥 3. Hole die letzten Error-Logs (Docker Compose)..." | tee -a $REPORT_FILE
# Wir ziehen nur die Fehler und Warnungen, nicht den ganzen Müll
docker compose logs --tail=100 >> $REPORT_FILE 2>&1
echo "" >> $REPORT_FILE

echo "📡 4. Checke ob Port 3000 (Next.js) belegt ist..." | tee -a $REPORT_FILE
if command -v lsof &> /dev/null; then
    lsof -i :3000 >> $REPORT_FILE || echo "Nichts läuft auf Port 3000." >> $REPORT_FILE
else
    echo "lsof nicht installiert, überspringe Port-Check." >> $REPORT_FILE
fi

echo -e "\n✅ FERTIG! Bericht wurde in 'slop-report.txt' gespeichert."
