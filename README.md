# Development phase tree viewer

Angular app for tracking development phases and previous releases. Active phases form a single tree. Archived phases are listed on their own, with no parent.

## Phases in development

The fixture in `src/app/fixtures/data.json` is passed into `app-treeview` as its `data` input. The tree has one root. Each child is indented one step past its parent, and siblings stay on the same step. When a deep indent no longer fits the screen, the development list scrolls horizontally.

Each phase has an actions menu:

- **Create phase** adds a child under that phase.
- **Change parent phase** moves the phase under another phase. The root stays the only top-level phase, and a phase cannot be moved under itself or one of its descendants.
- **Archive** moves the phase to Previous releases, clears its parent, and reattaches its children to the parent it had. The root cannot be archived.

## Previous releases

Released phases show the name and a release date (`Released Sep 22, 2021`). They are not part of the development tree.

## Project layout

| Piece | Role |
| --- | --- |
| `app-treeview` | Renders both lists and handles create, reparent, and archive |
| `app-phase-block` | Reusable phase card |
| `app-phase-menu` | Actions menu |
| `app-phase-dialog` | Create and change-parent dialogs |
| `PhaseTreeService` | Tree flattening and the edit rules |

## Development

Requires Node.js 22.22 or later, 24.15 or later, or 26 or later, plus npm. Angular 22 does not support odd-numbered Node releases such as 23 or 25.

```bash
npm install
npm start
```

Open `http://localhost:4200/`. The app reloads when source files change.

```bash
npm test
npm run build
```

`npm test` runs the unit tests with Karma. `npm run build` writes the production build to `dist/`.
