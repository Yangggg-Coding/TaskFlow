# TaskFlow

TaskFlow is a lightweight task and personal workspace app. Organize work, track progress, and keep notes and useful information together.

**Live app:** [yangggg-coding.github.io/TaskFlow](https://yangggg-coding.github.io/TaskFlow/)

## Features

- **Task board:** Create, edit, delete, and search tasks; filter by status and move work through To do, In progress, and Done.
- **Priorities and due dates:** Set task priority and due dates, and quickly see overdue and upcoming work.
- **Dashboard and reports:** Review task progress and workspace summaries.
- **Notes:** Add multiple dated notes, saved in the browser.
- **Workspace collections:** Keep lists of products, team members, and clients.
- **Activity history:** See recent task updates.
- **Data controls:** Export a backup, import a backup, or reset local data from Settings.
- **Responsive layout:** Use the workspace on desktop and mobile, with an adjustable sidebar.

## Getting started

### Requirements

- Node.js 20 or newer
- npm

### Install and run locally

```bash
git clone https://github.com/Yangggg-Coding/TaskFlow.git
cd TaskFlow
npm ci
npm run dev
```

Open the local URL printed by Vite.

## Available commands

| Command | Description |
| --- | --- |
| `npm run dev` | Start the local development server |
| `npm run build` | Create the production build in `dist/` |
| `npm run preview` | Preview the production build locally |
| `npm test` | Run the test suite |
| `npm run lint` | Run ESLint |

## Deployment

TaskFlow is configured for GitHub Pages at `/TaskFlow/`. A GitHub Actions workflow builds the app and deploys the `dist/` output when changes are pushed to the `master` branch.

To enable deployment in the repository, open **Settings → Pages** and set **Build and deployment → Source** to **GitHub Actions**. Deployment progress is available in the **Actions** tab.

## Data and privacy

Tasks, notes, collections, activity, and settings are stored in the browser's local storage on the current device. There is no account or cloud synchronization. Use the backup controls in Settings to move data between devices.

## Tech stack

- React
- TypeScript and JavaScript
- Vite
- Tailwind CSS
- Vitest and Testing Library

## License

No license is currently specified. Contact the repository owner before reusing or redistributing this project.
