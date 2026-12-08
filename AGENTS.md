# AGENTS.md — Consignes de contribution

## Sources et périmètre

- `README.md` décrit le produit et les usages pédagogiques.
- `package.json`, `tsconfig.json` et la configuration Vite définissent l'environnement technique.
- `src/` contient le code applicatif.
- Ne pas inventer de capacité matérielle Carrera, de protocole ou de compatibilité non démontrée.

## Règles de travail

- Une tâche doit avoir un objectif et des critères d'acceptation explicites.
- Préférer une modification ciblée, une branche et une PR par tâche ; aucun commit direct sur `main`.
- Ne jamais prétendre qu'un test, un build ou un essai matériel a été exécuté sans l'avoir réellement fait.
- Distinguer simulation logicielle, intégration avec une Control Unit, matériel DIY et validation sur circuit réel.
- Le code utilisateur Blockly/Python doit rester isolé et contrôlé ; ne pas élargir les capacités d'exécution sans analyse de sécurité.
- Toute dépendance doit être justifiée par son utilité, sa licence et son coût de maintenance.

## CI

Suivre [docs/CI-STRATEGY.md](docs/CI-STRATEGY.md). Pour ce projet Vite/TypeScript, les contrôles applicatifs pertinents comprennent le contrôle TypeScript et le build Vite, ainsi qu'une installation reproductible depuis un lockfile lorsqu'il existe. Les changements purement rédactionnels ne doivent pas déclencher inutilement ces contrôles ; les exemples exécutables et configurations restent validés. Les essais Carrera ou matériels restent manuels et ne sont jamais assimilés à un build réussi.
