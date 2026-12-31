# skill issue

[English](README.md) · **Français**

Tu as installé des dizaines de skills dans Claude Code. Tu utilises toujours les cinq mêmes, parce que personne ne retient le nom des autres, ni quand s'en servir. Et quand tu en demandes un, tu ne sais pas si Claude l'a vraiment utilisé.

C'est ça, un « skill issue » : la réplique que les joueurs envoient à celui qui rate.

![Un mur de 77 noms de skills. On écrit « cette page saute pendant le chargement » : tous les noms s'éteignent sauf fix-layout-shift. Puis « fusionne ces deux PDF » allume pdf, et « le bouton marche pas » allume systematic-debugging.](docs/hero-fr.gif)

Cette extension règle le problème. Elle propose le bon skill pendant que tu écris, montre ceux que Claude utilise vraiment, et te signale ceux qui te manquent.

```
/plugin install skill-issue --marketplace mrdegenwolf/skill-issue
```

## Le bon skill pendant que tu écris

![On écrit « le bouton marche pas » dans Claude Code. Le skill systematic-debugging apparaît au-dessus du chat, et un clic l'ajoute devant la demande.](docs/suggest-fr.gif)

Un clic place le skill devant ta demande. Il y a deux suggestions au maximum, et aucune si rien ne convient. **ignorer** masque un skill jusqu'à la fin de la session.

Quand aucun de tes skills ne convient mais qu'un autre ferait l'affaire, c'est lui qui apparaît, avec la mention *pas installé*.

Tout se fait par mots-clés sur ta machine : c'est instantané et ça ne consomme pas de quota.

## Vois ce que Claude utilise vraiment

![On demande à Claude d'utiliser le skill frontend-design. La ligne au-dessus du chat indique « Skills en cours : frontend-design », et l'onglet montre que Claude l'a appelé et qu'il pèse environ 2,3k tokens, soit 4 % de la conversation. Un clic sur « Demander à Claude ce qu'il en a fait » écrit la question dans le chat.](docs/use-fr.gif)

Une ligne au-dessus du chat nomme les skills en cours, en vert pendant que Claude travaille. Tape `/skill-issue` pour le détail de chacun :

- qui l'a appelé, toi ou Claude, et il y a combien de messages
- son poids : la quantité de texte que Claude en a lue, et sa part dans la conversation
- lesquels de ses fichiers Claude a ouverts

Si tu cites un skill et que Claude répond sans le charger, tu es prévenu, avec un bouton pour l'appeler toi-même. Si le skill n'est pas installé, un bouton te propose de l'ajouter.

Ce sont des faits, pas des suppositions, mais ils ont une limite : un skill chargé a été lu, pas forcément suivi. **Demander à Claude ce qu'il en a fait** pose la question à ta place dans le chat.

## Parcours-les tous

![L'onglet s'ouvre à côté du chat. Le groupe « Coder, corriger, vérifier » se déplie, le skill systematic-debugging montre un exemple, et « Mettre dans le chat » écrit son nom.](docs/tab-fr.gif)

Tes skills sont rangés selon ce que tu veux faire, chacun expliqué en une phrase, avec un exemple de demande. Certains ne se lancent jamais seuls, et l'onglet te dit lesquels.

Dans l'app Claude, les groupes sont à gauche et la liste à droite, avec le skill qui convient à ton message tout en haut.

Cherche par besoin plutôt que par nom : `bug`, `pdf`, `tweet`. La recherche couvre aussi les sources de plugins que ton Claude Code connaît déjà (leurs descriptions sont surtout en anglais). Pour un skill que tu n'as pas, un bouton met la commande d'installation dans le chat. Rien ne s'installe tant que tu ne l'envoies pas.

## Des skills à découvrir

skill issue explique 83 skills. Si ton onglet est presque vide, commence par ceux-là :

| Quand tu te dis | Essaie | De |
| --- | --- | --- |
| « Cet écran est moche » | `impeccable` | [pbakaus/impeccable](https://github.com/pbakaus/impeccable) |
| « Ma landing page fait IA » | `taste-skill` | [Leonxlnx/taste-skill](https://github.com/Leonxlnx/taste-skill) |
| « Ce menu manque de finition » | `emil-design-eng` | [emilkowalski/skills](https://github.com/emilkowalski/skills) |
| « Cette page saute pendant le chargement » | `fix-layout-shift` | [emilkowalski/skills](https://github.com/emilkowalski/skills) |
| « Et si le nom fait 60 caractères ? » | `break-ui` | [emilkowalski/skills](https://github.com/emilkowalski/skills) |
| « Pourquoi ça plante encore ? » | `systematic-debugging` | [obra/superpowers](https://github.com/obra/superpowers) |
| « On réfléchit avant de coder » | `brainstorming` | [obra/superpowers](https://github.com/obra/superpowers) |
| « Cette page React est lente » | `react-best-practices` | [vercel-labs/agent-skills](https://github.com/vercel-labs/agent-skills) |
| « Qu'est-ce qu'on en dit sur X ? » | `agent-reach` | [Panniantong/Agent-Reach](https://github.com/Panniantong/Agent-Reach) |

Un skill dit à Claude quoi faire sur ta machine : lis-le avant de l'installer.

## Installer

Dans une session de Claude Code au terminal, tape la ligne ci-dessous, réponds `y` pour ajouter la source, puis choisis la portée. La portée « user » couvre tous tes projets.

```
/plugin install skill-issue --marketplace mrdegenwolf/skill-issue
```

Depuis un shell :

```
claude plugin install skill-issue --marketplace mrdegenwolf/skill-issue
```

Dans l'app de bureau : clique sur **+** à côté du chat, puis **Plugins**, **Add marketplace** avec `mrdegenwolf/skill-issue`, et **Add plugin**.

L'extension démarre en anglais. `/skill-issue fr` passe en français, `/skill-issue en` revient à l'anglais. Pour couper les suggestions pour de bon, clique sur **Suggestions pendant que j'écris** en bas de l'onglet.

## Ce qu'il fait de ton texte

Ce que tu écris est comparé à une liste de mots-clés, sur ta machine. Rien n'est enregistré, envoyé ailleurs ou transmis à un modèle. Pour montrer ce qu'une session a utilisé quand tu la reprends, l'extension garde les noms, les tailles et les noms de fichiers de ses skills pour tes 20 dernières sessions, sur ta machine aussi. Elle ne garde jamais ce que toi ou Claude avez écrit.

Dans deux cas, elle ajoute à ton message une courte note pour Claude, au plus une fois par skill et par session. Couper les suggestions arrête les deux.

- Tu cites un skill qui n'est pas installé : la note indique à Claude la commande qui l'ajoute, et lui dit de te demander d'abord.
- Tu écris depuis un téléphone ou le web (Remote Control), où l'extension ne voit pas ton message avant l'envoi : la note demande à Claude de citer le skill qui convient en fin de réponse, s'il est utile.

## Pourquoi Claude Code te prévient à l'installation

Claude Code dit que cette extension peut approuver ou modifier ce que fait Claude, parce qu'elle écoute les outils qu'il lance. Elle le fait pour voir quels skills sont chargés et lesquels de leurs fichiers sont lus. Elle n'approuve, ne bloque et ne modifie aucune de ces actions, et ne fait aucune requête sur internet. Ses seuls changements à un message sont les notes décrites plus haut. Le code est court : [`hooks/register.tsx`](hooks/register.tsx) contient tout ce qu'elle écoute.

## Ajouter un skill

L'onglet montre seulement les skills que tu as. Un skill qu'elle ne connaît pas s'affiche dans **Autres** avec sa propre description, et n'est pas proposé. Pour l'ajouter, écris sa fiche dans [`hooks/catalogue.ts`](hooks/catalogue.ts) et ouvre une pull request. Le [README anglais](README.md#add-a-skill) montre le format et les commandes de vérification.

## Bon à savoir

- Les poids sont des estimations, à quatre caractères par token. Les skills chargés par un sous-agent comptent aussi, même si sa conversation est séparée de la tienne.
- Testée dans un vrai terminal avec Claude Code 2.1.358 sur macOS, et ouverte dans l'app Claude sous Windows. VS Code et le mobile ne sont couverts que par des tests simulés.
- À travers Remote Control (l'app Claude qui pilote un autre ordinateur), l'onglet demande un Claude Code récent sur cet ordinateur. Sinon, `/skill-issue` répond dans le chat avec les skills utilisés dans la session.
- Il faut un terminal d'au moins 110 colonnes pour que l'onglet se place à côté du chat. En dessous, il s'ouvre au-dessus de la zone de saisie.
- Elle utilise l'interface des extensions de Claude Code pour les « hooks modules », encore en accès anticipé, qui peut changer d'une version à l'autre.

## Licence

[MIT](LICENSE)
