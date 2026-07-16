<!-- managed:linked-repos -->
## Linked Repositories
- Obi8724/Demo-repo
<!-- /managed:linked-repos -->

# Auria — Code Workflow

## Repository
- **Repo**: `Obi8724/Demo-repo`
- **Branch strategy**: Feature branches → PR → review → merge
- **Default branch**: `main`

## Structure
```
auria/
├── site/          # Public website (Vite + React + Tailwind)
│   └── /home/team/shared/site/
├── prototype/     # AI receptionist prototype (TypeScript)
│   └── /home/team/shared/prototype/
└── docs/          # Architecture docs
    └── /home/team/shared/architecture/
```

## Workflow
1. Members work in feature branches (`feat/description`)
2. Push code to GitHub via standard git workflow
3. Create a PR for review
4. Lead reviews and merges via `gh pr merge` (squash)
5. After merge, clean up the feature branch

## Code Standards
- TypeScript with strict mode
- ES modules (`"type": "module"`)
- `tsx` for running TypeScript directly
- Bun for package management where available