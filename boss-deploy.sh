#!/bin/bash

# Farben für den Vibe
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
CYAN='\033[0;36m'
NC='\033[0m' # No Color

echo -e "${CYAN}===================================================${NC}"
echo -e "${CYAN} 🚀 FASHION-APP AUTO-DEPLOY (ANTI-MTU-BUG EDITION) ${NC}"
echo -e "${CYAN}===================================================${NC}\n"

# Check ob Dockerfile da ist
if [ ! -f Dockerfile ]; then
    echo -e "${RED}❌ Kein Dockerfile gefunden! Bist du im richtigen Ordner?${NC}"
    exit 1
fi

# 1. Alles Alte killen (damit wir keine Zombie-Fehler wie eben bekommen)
echo -e "${YELLOW}🧹 Schritt 1: Alte Container & Netzwerke zerstören...${NC}"
sudo docker-compose down
echo -e "${GREEN}✅ Sauber.${NC}\n"

# 2. Bauen mit NOS (Network=Host)
echo -e "${YELLOW}🏗️  Schritt 2: Baue das Image (Speed-Modus)...${NC}"
if sudo docker build --network=host -t fashion-app .; then
    echo -e "${GREEN}✅ Build erfolgreich in Rekordzeit!${NC}\n"
else
    echo -e "${RED}❌ Build fehlgeschlagen! Check die Logs oben.${NC}"
    exit 1
fi

# 3. Hochfahren
echo -e "${YELLOW}🚀 Schritt 3: Starte Datenbank & Web-App...${NC}"
sudo docker-compose up -d
echo -e "${GREEN}✅ Container sind an!${NC}\n"

# 4. Warten auf Prisma & Next.js
echo -e "${YELLOW}⏳ Warte 10 Sekunden, damit Prisma die DB migrieren kann...${NC}"
for i in {10..1}; do
    echo -ne "\rNoch $i Sekunden... "
    sleep 1
done
echo -e "\n"

# 5. Health Check
echo -e "${YELLOW}🩺 Schritt 4: Checke, ob die App online ist...${NC}"
if curl -s http://localhost:3000 > /dev/null; then
    echo -e "${GREEN}🎉 BINGO! Deine App läuft perfekt unter http://localhost:3000${NC}"
else
    echo -e "${RED}⚠️ Die Seite ist noch nicht da. Next.js braucht vielleicht noch ein paar Sekunden.${NC}"
    echo -e "Check die Live-Logs mit: ${CYAN}sudo docker-compose logs -f web${NC}"
fi

echo -e "\n${CYAN}===================================================${NC}"
echo -e "${GREEN} Boss-Modus aktiviert. Lass uns Vintage verkaufen! 🧥${NC}"
