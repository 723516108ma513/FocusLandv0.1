# FocusLand MVP Backend

Spring Boot 3.2 + JPA backend for the FocusLand MVP.

## Run

```powershell
cd "F:\focusland code\focusland-server"
mvn spring-boot:run
```

Base URL:

```text
http://localhost:8080/api
```

Default database is H2 in memory for fast local development. H2 console:

```text
http://localhost:8080/api/h2-console
jdbc:h2:mem:focusland
```

Use MySQL:

```powershell
mvn spring-boot:run -Dspring-boot.run.profiles=mysql
```

## MVP Modules

- User registration/login and AI partner personality setup
- Daily task CRUD and task completion stats
- Pomodoro start/pause/cancel/complete/reward flow
- AI chat, greeting, encouragement, focus reminders, and memory queries
- Distraction detection with intervention levels
- Personal island resources and decorations
- Insight dashboard and period report

## Auth

MVP uses a simple request header:

```text
X-User-Id: 1
```

Login/register still return a placeholder `mvp-*` token so the mobile client can keep a token-shaped field before JWT is added.

## Island Capacity

The island is configured as a `20 x 20` grid and supports at least `100` tree placements:

```yaml
focusland:
  island:
    width: 20
    height: 20
    max-trees: 100
```

The backend validates island bounds, occupied coordinates, available resources, and tree capacity.

## Quick Smoke Flow

```powershell
$base='http://localhost:8080/api'
$reg = Invoke-RestMethod -Method Post -Uri "$base/users/register" -ContentType 'application/json' -Body '{"username":"demo","password":"pass1234","nickname":"Demo"}'
$headers = @{ 'X-User-Id' = "$($reg.data.userId)" }
$task = Invoke-RestMethod -Method Post -Uri "$base/tasks" -Headers $headers -ContentType 'application/json' -Body '{"title":"复习数学","level":"DAILY"}'
$pomo = Invoke-RestMethod -Method Post -Uri "$base/pomodoros/start" -Headers $headers -ContentType 'application/json' -Body "{`"mode`":`"CLASSIC`",`"taskId`":$($task.data.taskId)}"
Invoke-RestMethod -Method Put -Uri "$base/pomodoros/$($pomo.data.pomodoroId)/complete-focus" -Headers $headers -ContentType 'application/json' -Body '{"actualFocusMinutes":25}'
Invoke-RestMethod -Method Post -Uri "$base/pomodoros/$($pomo.data.pomodoroId)/claim-reward" -Headers $headers
Invoke-RestMethod -Method Get -Uri "$base/island" -Headers $headers
```
