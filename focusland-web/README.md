# FocusLand Web

Apple-inspired React + Vite front end for the FocusLand MVP.

## Run

```powershell
cd "F:\focusland code\focusland-web"
npm install
npm run dev
```

Local URL:

```text
http://127.0.0.1:5173/
```

The Vite dev server proxies `/api` to the Spring Boot backend:

```text
http://localhost:8080
```

Start the backend first from `focusland-server`:

```powershell
mvn spring-boot:run
```

## Design Direction

- Minimal Apple-like layout with spacious cards and calm hierarchy
- Light glass panels using `backdrop-filter`, soft borders, and subtle shadows
- Rounded interactive controls with lucide-react icons
- Work-first MVP screens: overview, focus timer, tasks, island, and AI companion
- Three.js low-poly island editor with orbit/zoom, prefab placement, removal, JSON save/load, and day/night toggle
- Responsive layout verified at desktop and mobile sizes

## Verification

```powershell
npm run build
```

Build status: passing.
