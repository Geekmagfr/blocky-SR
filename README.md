# 🏎️ Blocky Slot Racing (Blocky SR)

![Licence](https://img.shields.io/badge/Licence-MIT-blue.svg)
![Statut](https://img.shields.io/badge/Statut-En%20d%C3%A9veloppement-orange.svg)
![Public](https://img.shields.io/badge/Public-D%C3%A8s%2010%20ans-green.svg)
![Hardware](https://img.shields.io/badge/Hardware-Carrera%20Digital%20132-red.svg)

**Blocky Slot Racing (Blocky SR)** est un *serious game* Open Source d'apprentissage de la programmation basé sur l'univers du slot racing (circuits de voitures électriques). 

Conçu pour les enfants **dès 10 ans**, le projet permet d'apprendre l'algorithmique par blocs (via **Google Blockly**) avec une passerelle progressive vers le langage **Python**. Le code écrit pilote d'abord une voiture sur un circuit virtuel, puis prend le contrôle d'un véritable circuit **Carrera Digital 132** !

---

## 🎯 Objectifs pédagogiques

* **Rendre le code tangible :** Passer de l'écran au monde physique en pilotant de vraies voitures miniatures.
* **Comprendre la physique appliquée :** Gérer l'accélération, la force centrifuge et le freinage avant un virage pour éviter la sortie de piste (*désslotage*).
* **Progression par paliers :** Découvrir pas à pas les séquences, les événements, les capteurs, les boucles (`Tant que`, `Répéter`), les conditions (`Si / Sinon`) et les variables (gestion du carburant et des arrêts aux stands).

---

## ✨ Fonctionnalités principales

### 1. Deux modes de jeu complémentaires
* **🖥️ Mode Virtuel (Laboratoire créatif) :**
  * Simulation physique 2D réaliste (adhérence, consommation de carburant, stands).
  * Éditeur de circuits et ajout illimité de capteurs et d'actionneurs virtuels.
* **🔌 Mode Réel (Carrera Digital 132 & DIY) :**
  * Connexion directe à la *Control Unit* Carrera (via **Carrera AppConnect Bluetooth** ou câble USB/Série).
  * *(Phase 2)* Extension matérielle Open Hardware via **ESP32 / Arduino / Raspberry Pi** et pièces imprimées en 3D.

### 2. Environnement de développement adapté
* **Programmation par blocs (Blockly) :** Blocs visuels colorés dédiés au sport automobile (feux de départ, aiguillages, télémétrie, sons).
* **Exécution sécurisée pas à pas (`js-interpreter`) :** Isolation du code utilisateur (sandbox anti-boucle infinie), pause/arrêt instantané et **surlignage en temps réel du bloc en cours d'exécution**.
* **Mode double vue (Blocs / Python) :** Visualisation en temps réel du code Python généré pour accompagner la transition vers la programmation textuelle.

---

## 🚀 Installation et démarrage rapide

### Prérequis
* [Node.js](https://nodejs.org/) (v18 ou supérieur)

### Lancer le mode Virtuel
```bash
git clone https://github.com/votre-utilisateur/blocky-slot-racing.git
cd blocky-slot-racing
npm install
npm run dev
```
Ouvrez ensuite votre navigateur à l'adresse `http://localhost:5173`.

---

## 📄 Licence

Ce projet est distribué sous licence **MIT**. Voir le fichier [LICENSE](LICENSE) pour plus de détails.
