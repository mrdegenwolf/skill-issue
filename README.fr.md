# skills-tab

[English](README.md) · **Français**

Tu as installé des dizaines de skills dans Claude Code. Tu utilises toujours les cinq mêmes, parce que personne ne retient le nom des autres.

![Un mur de 79 noms de skills. On écrit « il y a trop d'animations sur la page » : tous les noms s'éteignent sauf remove-animations. Puis « fusionne ces deux PDF » allume pdf, et « le bouton marche pas » allume systematic-debugging.](docs/hero-fr.gif)

skills-tab les retient pour toi. Dis ce que tu veux avec tes mots, et le skill qui convient apparaît avant même que tu appuies sur Entrée.

```
/plugin install skills-tab --marketplace mrdegenwolf/skills-tab
```

## Il se manifeste pendant que tu écris

![On écrit « il y a trop d'animations sur la page » dans Claude Code. Deux skills apparaissent au-dessus du chat, et un clic sur /remove-animations l'ajoute devant la demande.](docs/suggest-fr.gif)

Un clic place le skill devant ta demande. Il y a deux suggestions au maximum, et aucune si rien ne convient. **ignorer** masque un skill jusqu'à la fin de la session.

Tout se fait par mots-clés sur ta machine : c'est instantané et ça ne consomme pas de quota.

## Et un onglet pour fouiller

![L'onglet s'ouvre à côté du chat. Le groupe Animer se déplie, le skill choreograph montre un exemple, et « Mettre dans le chat » écrit /choreograph.](docs/tab-fr.gif)

Tape `/skills-tab` (ou `/mes-skills`). Tes skills sont rangés selon ce que tu veux faire, chacun expliqué en une phrase, avec un exemple de demande. Cherche par besoin plutôt que par nom : `bug`, `pdf`, `tweet`.

Certains skills ne se lancent jamais seuls, il faut les appeler. L'onglet te dit lesquels.

## Des skills à découvrir

skills-tab explique 79 skills, mais n'en installe aucun. Si ton onglet est presque vide, commence par ceux-là :

| Quand tu te dis | Essaie | De |
| --- | --- | --- |
| « Cet écran est moche » | `impeccable` | [pbakaus/impeccable](https://github.com/pbakaus/impeccable) |
| « Ma landing page fait IA » | `taste-skill` | [Leonxlnx/taste-skill](https://github.com/Leonxlnx/taste-skill) |
| « Ce menu manque de finition » | `animate`, `emil-design-eng` | [emilkowalski/skills](https://github.com/emilkowalski/skills) |
| « Et si le nom fait 60 caractères ? » | `break-ui` | [emilkowalski/skills](https://github.com/emilkowalski/skills) |
| « Pourquoi ça plante encore ? » | `systematic-debugging` | [obra/superpowers](https://github.com/obra/superpowers) |
| « On réfléchit avant de coder » | `brainstorming` | [obra/superpowers](https://github.com/obra/superpowers) |
| « Cette page React est lente » | `react-best-practices` | [vercel-labs/agent-skills](https://github.com/vercel-labs/agent-skills) |
| « Qu'est-ce qu'on en dit sur X ? » | `agent-reach` | [Panniantong/Agent-Reach](https://github.com/Panniantong/Agent-Reach) |

Un skill dit à Claude quoi faire sur ta machine : lis-le avant de l'installer.

## Installer

Dans une session de Claude Code au terminal, tape la ligne ci-dessous, réponds `y` pour ajouter la source, puis choisis la portée. La portée « user » couvre tous tes projets.

```
/plugin install skills-tab --marketplace mrdegenwolf/skills-tab
```

Depuis un shell :

```
claude plugin install skills-tab --marketplace mrdegenwolf/skills-tab
```

Dans l'app de bureau : clique sur **+** à côté du chat, puis **Plugins**, **Add marketplace** avec `mrdegenwolf/skills-tab`, et **Add plugin**.

Au départ, l'extension suit la langue de ton système. `/skills-tab en` passe en anglais, `/skills-tab fr` revient au français. Pour couper les suggestions pour de bon, clique sur **Suggestions pendant que j'écris** en bas de l'onglet.

## Ce qu'il fait de ton texte

Ce que tu écris est comparé à une liste de mots-clés, sur ta machine. Rien n'est enregistré, envoyé ailleurs ou transmis à un modèle.

Il y a une exception. Depuis un téléphone ou le web (Remote Control), l'extension ne peut pas voir ton message avant l'envoi. Quand un skill correspond, elle ajoute à ce message une courte note qui demande à Claude de citer le skill en fin de réponse s'il est utile. Cela arrive au plus une fois par skill et par session, et couper les suggestions l'arrête.

## Ajouter un skill

L'onglet montre seulement les skills que tu as. Un skill qu'elle ne connaît pas s'affiche dans **Autres** avec sa propre description, et n'est pas proposé. Pour l'ajouter, écris sa fiche dans [`hooks/catalogue.ts`](hooks/catalogue.ts) et ouvre une pull request. Le [README anglais](README.md#add-a-skill) montre le format et les commandes de vérification.

## Bon à savoir

- Testée dans un vrai terminal avec Claude Code 2.1.358 sur macOS. L'app de bureau, VS Code et le mobile ne sont couverts que par des tests simulés.
- Il faut un terminal d'au moins 110 colonnes pour que l'onglet se place à côté du chat. En dessous, il s'ouvre au-dessus de la zone de saisie.
- Elle utilise l'interface des extensions de Claude Code pour les « hooks modules », encore en accès anticipé, qui peut changer d'une version à l'autre.

## Licence

[MIT](LICENSE)
