# skills-tab

[English](README.md) · **Français**

Tu as installé des dizaines de skills dans Claude Code et tu ne te souviens plus du nom de la moitié. Cette extension te propose le bon pendant que tu écris, et ajoute un onglet qui explique chacun en une phrase.

![On écrit « il y a trop d'animations sur la page ». Deux skills apparaissent au-dessus du chat, et un clic sur /remove-animations l'ajoute devant la demande.](docs/suggest-fr.gif)

## Installer

Dans une session de Claude Code, au terminal :

```
/plugin install skills-tab --marketplace mrdegenwolf/skills-tab
```

Réponds `y` pour ajouter la source, puis choisis la portée. La portée « user » rend l'extension disponible dans tous tes projets.

Depuis un shell :

```
claude plugin install skills-tab --marketplace mrdegenwolf/skills-tab
```

Dans l'app de bureau : clique sur **+** à côté du chat, puis **Plugins**, **Add marketplace** avec `mrdegenwolf/skills-tab`, et **Add plugin**.

## L'onglet

Tape `/skills-tab` (ou `/mes-skills`).

![L'onglet s'ouvre à côté du chat. Le groupe Animer se déplie, le skill choreograph montre un exemple, et « Mettre dans le chat » écrit /choreograph.](docs/tab-fr.gif)

- Tes skills installés sont rangés selon ce que tu veux faire : dessiner une interface, corriger du code, traiter des documents, etc.
- Clique sur un skill pour voir un exemple de demande. **Mettre dans le chat** écrit son nom à ta place et garde ce que tu avais tapé.
- Cherche par besoin plutôt que par nom : `bug`, `pdf`, `tweet`.
- La fiche te dit quand Claude ne lance jamais un skill de lui-même et qu'il faut l'appeler.

`/skills-tab en` passe en anglais, `/skills-tab fr` revient au français. Au départ, l'extension suit la langue de ton système.

## Les suggestions

- Deux au maximum à la fois, et aucune si rien ne correspond.
- **ignorer** masque un skill jusqu'à la fin de la session.
- Pour les couper pour de bon, clique sur **Suggestions pendant que j'écris** en bas de l'onglet.

## Ce qu'elle fait de ton texte

Ce que tu écris est comparé à une liste de mots-clés, sur ta machine. Rien n'est enregistré, envoyé ailleurs ou transmis à un modèle : les suggestions ne consomment donc pas de quota.

Il y a une exception. Depuis un téléphone ou le web (Remote Control), l'extension ne peut pas voir ton message avant l'envoi. Quand un skill correspond, elle ajoute à ce message une courte note qui demande à Claude de citer le skill en fin de réponse s'il est utile. Cela arrive au plus une fois par skill et par session, et couper les suggestions l'arrête.

## Ajouter un skill

L'extension décrit 79 skills, dont ceux de [superpowers](https://github.com/obra/superpowers), d'[Emil Kowalski](https://github.com/emilkowalski/skills), de [Vercel](https://github.com/vercel-labs/agent-skills) et d'[impeccable](https://github.com/pbakaus/impeccable). Elle ne fait que les décrire : elle n'en installe aucun, et l'onglet montre seulement ceux que tu as.

Un skill qu'elle ne connaît pas s'affiche dans **Autres** avec sa propre description, et n'est pas proposé. Pour l'ajouter, écris sa fiche dans [`hooks/catalogue.ts`](hooks/catalogue.ts) et ouvre une pull request. Le [README anglais](README.md#add-a-skill) montre le format et les commandes de vérification.

## Bon à savoir

- Testée dans un vrai terminal avec Claude Code 2.1.358 sur macOS. L'app de bureau, VS Code et le mobile ne sont couverts que par des tests simulés.
- Il faut un terminal d'au moins 110 colonnes pour que l'onglet se place à côté du chat. En dessous, il s'ouvre au-dessus de la zone de saisie.
- Elle utilise l'interface des extensions de Claude Code pour les « hooks modules », encore en accès anticipé, qui peut changer d'une version à l'autre.

## Licence

[MIT](LICENSE)
