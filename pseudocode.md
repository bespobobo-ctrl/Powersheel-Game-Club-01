# GameClub Powershell: Logic & Architecture Specification

This document provides a comprehensive pseudocode breakdown of the **Admin Dashboard** and **State Management** logic for the GameClub Powershell Launcher.

## 1. Global State Management (Zustand + Persist)

The application uses a centralized store to synchronize data between the Admin Panel and the Launcher.

```pseudocode
STORE GameStore:
    STATE:
        categories: Array of { id, name }
        games: Array of { id, name, category, image, path }
        bgImage: String (Base64 or URL)
        marqueeText: String (Scrolling text)
        clubName: String
        pcNumber: String
        adminCredentials: { login, pass }

    ACTIONS:
        addCategory(name):
            Generate unique ID
            Append to categories list
            Persist to LocalStorage

        addGame(formData):
            Generate unique ID
            Convert image to Base64 (if file)
            Append to games list
            Persist to LocalStorage

        setSystemConfig(key, value):
            Update specific config (e.g., clubName, bgImage)
            Persist to LocalStorage
```

---

## 2. Admin Dashboard Logic

### A. Authentication Flow
The Admin Panel is protected by a local login check.

```pseudocode
FUNCTION AdminLogin():
    INPUT: user_input, pass_input
    FETCH: saved_login, saved_pass FROM GameStore
    
    IF user_input EQUALS saved_login AND pass_input EQUALS saved_pass:
        SET isLoggedIn = TRUE
        GRANT Access to Admin Panel
    ELSE:
        SHOW Error "Login yoki parol xato!"
```

### B. Category Management
Allows dynamic organization of games.

```pseudocode
FUNCTION ManageCategories():
    // Adding
    UPON Click "Qo'shish":
        IF input_field NOT EMPTY:
            CALL addCategory(input_field.value)
            CLEAR input_field
    
    // Deleting
    UPON Click "Trash Icon":
        REMOVE category WHERE id == selected_id
        FILTER games WHERE category != selected_id // Optional: cleanup
```

### C. Game Management
Handles game metadata and execution paths.

```pseudocode
FUNCTION ManageGames():
    UPON Click "O'yin Qo'shish":
        REQUIRE name, category, path
        IF image_file SELECTED:
            base64 = READ_FILE_AS_DATA_URL(image_file)
        CALL addGame({name, category, path, image: base64})
        RESET Form
```

### D. System Customization
Real-time updates to the Launcher UI.

```pseudocode
FUNCTION UpdateSettings():
    UPON Change "Club Nomi":
        UPDATE GameStore.clubName
        // Launcher UI updates instantly via shared store
        
    UPON Change "Orqa Fon":
        IF Gallery_Image_Selected:
            UPDATE GameStore.bgImage with URL
        IF Local_File_Selected:
            base64 = READ_FILE_AS_DATA_URL(file)
            UPDATE GameStore.bgImage with base64
```

---

## 3. Launcher Execution Logic

The Launcher reads from the store and interacts with the Electron layer to execute binaries.

```pseudocode
FUNCTION LaunchGame(game_path):
    IF window.electronAPI exists:
        SEND message "launch-game" with game_path
    
    // In Electron Main Process:
    ON message "launch-game":
        EXECUTE powershell OR shell command(game_path)
        LOGGER: "Game started: " + game_path
```

---

## 4. Telemetry & Hardware Monitoring

Real-time HUD updates.

```pseudocode
FUNCTION UpdateTelemetry():
    LOOP every 3 seconds:
        stats = FETCH info FROM electronAPI.getSystemInfo()
        SET stats.cpu_usage
        SET stats.ram_usage
        CALCULATE simulated_ping
        UPDATE UI Components
```

---

*Verified & Documented by Antigravity AI*
