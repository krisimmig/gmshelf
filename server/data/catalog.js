export const CATEGORIES = [
  {
    "slug": "vtt",
    "name": "Virtual Tabletops",
    "description": "Online and tabletop battleboards with maps, tokens, fog of war, and dice.",
    "icon": "LayoutGrid",
    "sort_order": 1
  },
  {
    "slug": "combat-trackers",
    "name": "Combat & Initiative",
    "description": "Track initiative order, hit points, conditions, concentration, and live turns.",
    "icon": "Swords",
    "sort_order": 2
  },
  {
    "slug": "character-sheets",
    "name": "Character Builders & Sheets",
    "description": "Character creation, digital sheets, leveling, and spell tracking.",
    "icon": "UserCheck",
    "sort_order": 3
  },
  {
    "slug": "encounter-builders",
    "name": "Encounters & Monsters",
    "description": "CR difficulty calculators, monster statblock creators, and custom bestiaries.",
    "icon": "Skull",
    "sort_order": 4
  },
  {
    "slug": "campaign-managers",
    "name": "Campaign & Worldbuilding",
    "description": "Wikis, session binders, nested lore maps, timelines, and NPC relationship graphs.",
    "icon": "BookOpen",
    "sort_order": 5
  },
  {
    "slug": "map-makers",
    "name": "Map Makers & Cartography",
    "description": "Tactical battlemap editors, dungeon drafters, hex-crawls, and fantasy world maps.",
    "icon": "Map",
    "sort_order": 6
  },
  {
    "slug": "homebrew-generators",
    "name": "Homebrew & Generators",
    "description": "Sourcebook formatters, random town/loot/NPC generators, minis, and token stamps.",
    "icon": "Wand2",
    "sort_order": 7
  },
  {
    "slug": "audio-ambience",
    "name": "Audio & Ambience",
    "description": "Tabletop soundboards, ambient audio loops, music tracks, and Discord audio routing.",
    "icon": "Music",
    "sort_order": 8
  },
  {
    "slug": "rules-utilities",
    "name": "Rules, Dice & Utilities",
    "description": "Searchable SRD references, 3D dice rollers, spell cards, and VTT/Discord bridges.",
    "icon": "Dices",
    "sort_order": 9
  }
];

export const APPS = [
  {
    "slug": "shieldmaiden",
    "name": "Shieldmaiden",
    "tagline": "Web combat tracker and encounter builder for D&D 5e and 2024 rules with D&D Beyond character import.",
    "description": "The ultimate D&D 5e and 5.5e DM companion app. Manage encounters, track combat & health bars, import D&D Beyond characters, and much more. Use Shieldmaiden for free now!",
    "url": "https://shieldmaiden.app",
    "pricing_model": "Freemium",
    "price_note": "Free tier available; Patreon tiers add cloud storage",
    "platforms": [
      "Web"
    ],
    "categories": [
      "combat-trackers",
      "encounter-builders"
    ],
    "maker_type": "Indie",
    "project_stage": "established",
    "tags": [
      "D&D 2024",
      "D&D Beyond Sync",
      "Player View"
    ],
    "features": [
      "Imports player characters from D&D Beyond",
      "Builds encounters with CR difficulty calculation",
      "Tracks conditions, concentration checks, and turn reminders",
      "Provides a shareable player view for secondary displays",
      "Supports monster action rolling and custom homebrew NPCs"
    ],
    "systems": [
      "D&D 5e",
      "D&D 2024"
    ],
    "description_source": "website"
  },
  {
    "slug": "improved-initiative",
    "name": "Improved Initiative",
    "tagline": "Open-source web combat tracker with monster statblocks, keyboard shortcuts, and combat logs.",
    "description": "The original combat tracker for D&D 5E. Prep and run fast, adaptable combat encounters. A free alternative to the D&D Beyond (DDB) Encounter Builder.",
    "url": "https://improvedinitiative.app",
    "pricing_model": "Freemium",
    "price_note": "Free and open source; optional Patreon adds cloud sync and custom themes",
    "platforms": [
      "Web"
    ],
    "categories": [
      "combat-trackers",
      "encounter-builders"
    ],
    "maker_type": "Open Source",
    "project_stage": "established",
    "tags": [
      "Open Source",
      "Keyboard Shortcuts",
      "Player View"
    ],
    "features": [
      "Displays SRD monster statblocks inside the turn order view",
      "Configurable keyboard shortcuts for combat actions",
      "Separate player view with optional health-tier indicators and spell effects",
      "Custom statblock editor, combat log, and JSON import/export",
      "Optional cloud sync across devices via Patreon"
    ],
    "systems": [
      "D&D 5e"
    ],
    "description_source": "website"
  },
  {
    "slug": "top-of-the-round",
    "name": "Top of the Round",
    "tagline": "Web combat tracker for D&D 5e and 2024 rules with a keyboard command palette and attack rolling.",
    "description": "Free D&D 5e DM helper. Track initiative and combat, build encounters, look up spells, classes, monsters, and rules with a fast command palette.",
    "url": "https://topoftheround.com",
    "pricing_model": "Freemium",
    "price_note": "Free tier available; paid upgrade raises usage limits",
    "platforms": [
      "Web"
    ],
    "categories": [
      "combat-trackers",
      "encounter-builders",
      "rules-utilities"
    ],
    "maker_type": "Indie",
    "project_stage": "established",
    "tags": [
      "D&D 2024",
      "Keyboard Shortcuts",
      "Player View"
    ],
    "features": [
      "Command palette (Ctrl+K) for looking up spells, monsters, and combat commands",
      "Optional attack resolution with advantage or disadvantage against AC",
      "Tracks initiative, HP, AC, conditions, and death saving throws",
      "Read-only player view and encounter action log",
      "Includes a homebrew monster editor and loot generator"
    ],
    "systems": [
      "D&D 5e",
      "D&D 2024"
    ],
    "description_source": "website"
  },
  {
    "slug": "kobold-plus-fight-club",
    "name": "Kobold+ Fight Club",
    "tagline": "Open-source web encounter builder and CR difficulty calculator for D&D 5e.",
    "description": "Kobold+ Fight Club is a community-maintained open-source successor to Kobold Fight Club. It filters monsters from SRD and third-party sources by CR, environment, and creature type, calculates encounter difficulty, and runs basic initiative.",
    "url": "https://koboldplus.club",
    "pricing_model": "Open Source",
    "price_note": "Free and open source",
    "platforms": [
      "Web"
    ],
    "categories": [
      "encounter-builders",
      "combat-trackers"
    ],
    "maker_type": "Open Source",
    "project_stage": "established",
    "tags": [
      "Open Source",
      "No Account Required"
    ],
    "features": [
      "Calculates XP thresholds and Easy/Medium/Hard/Deadly difficulty ratings",
      "Filters monsters by CR, size, type, alignment, and environment",
      "Includes monster lists from official 5e books and third-party bestiaries",
      "Generates random encounters based on party size and level",
      "Includes an initiative runner and exportable encounter lists"
    ],
    "systems": [
      "D&D 5e"
    ],
    "description_source": "directory"
  },
  {
    "slug": "encounter-plus",
    "name": "EncounterPlus",
    "tagline": "Apple-platform VTT, battlemap viewer, and 5e combat tracker for iOS, iPadOS, and macOS.",
    "description": "Encounter+ is a game master's toolkit for iPhone, iPad and Mac — library, encounters, initiative, battle maps, dice, and a player-facing screen, all in one app.",
    "url": "https://encounter.plus",
    "pricing_model": "Freemium",
    "price_note": "Free core app; paid Pro unlock or Patreon tiers add features",
    "platforms": [
      "iOS",
      "macOS"
    ],
    "categories": [
      "combat-trackers",
      "vtt",
      "encounter-builders"
    ],
    "maker_type": "Small Team",
    "project_stage": "established",
    "tags": [
      "In-Person TV Table",
      "Works Offline",
      "Native App"
    ],
    "features": [
      "Native interface for iOS, iPadOS, and macOS",
      "Line-of-sight lighting and fog of war with external TV display output",
      "Tracks initiative, HP, conditions, and spell effects",
      "Built-in 3D dice roller and campaign compendium import",
      "Self-hosted web client for remote players"
    ],
    "systems": [
      "D&D 5e",
      "D&D 2024"
    ],
    "description_source": "website"
  },
  {
    "slug": "game-master-5",
    "name": "Game Master 5th Edition",
    "tagline": "Offline mobile DM tool for running 5e encounters, campaign notes, and XML compendiums.",
    "description": "Take command of your Dungeons & Dragons game with Game Master 5th Edition. This DM tool makes building a campaign easy and takes a lot of the hassle of out of running a game so that you can focus on more important things.",
    "url": "https://apps.apple.com/us/app/game-master-5th-edition/id908176026",
    "pricing_model": "Freemium",
    "price_note": "Free for 1 campaign; one-time unlock removes the campaign limit",
    "platforms": [
      "iOS",
      "Android",
      "macOS"
    ],
    "categories": [
      "combat-trackers",
      "campaign-managers",
      "encounter-builders"
    ],
    "maker_type": "Indie",
    "project_stage": "established",
    "tags": [
      "Works Offline",
      "Mobile",
      "XML Compendiums"
    ],
    "features": [
      "Runs offline on phone or tablet without a subscription",
      "Tracks initiative, HP, and monster rolls during encounters",
      "Organizes campaign and adventure outline notes",
      "Imports XML compendiums for monsters, spells, and items",
      "Imports player character files exported from Fight Club 5e"
    ],
    "systems": [
      "D&D 5e"
    ],
    "description_source": "website"
  },
  {
    "slug": "critterdb",
    "name": "CritterDB",
    "tagline": "Web editor for creating, organizing, and sharing homebrew D&D 5e monster bestiaries.",
    "description": "CritterDB is a web application for authoring custom D&D 5e monster statblocks and grouping them into published bestiaries. Creatures can be exported to Homebrewery Markdown, Roll20, JSON, or the Avrae Discord bot.",
    "url": "https://critterdb.com",
    "pricing_model": "Free",
    "price_note": "Free web app",
    "platforms": [
      "Web"
    ],
    "categories": [
      "encounter-builders",
      "homebrew-generators"
    ],
    "maker_type": "Indie",
    "project_stage": "established",
    "tags": [
      "Homebrew",
      "Avrae Export",
      "Bestiaries"
    ],
    "features": [
      "Form-based 5e monster statblock editor with automatic modifier calculation",
      "Groups creatures into shareable published bestiaries",
      "Exports to Avrae Discord bot format, Homebrewery Markdown, and JSON",
      "Searchable library of user-submitted homebrew monsters",
      "Printable statblock card layout"
    ],
    "systems": [
      "D&D 5e"
    ],
    "description_source": "directory"
  },
  {
    "slug": "tetra-cube-statblock",
    "name": "Tetra-Cube 5e Statblock Generator",
    "tagline": "Browser utility for authoring and exporting D&D 5e monster statblocks.",
    "description": "Tetra-Cube 5e Statblock Generator is a browser-based editor for creating or modifying D&D 5e monster statblocks. Users can load SRD presets, edit traits and legendary actions, and export the result as PNG, HTML, Markdown, or JSON.",
    "url": "https://tetra-cube.com/dnd/dnd-statblock.html",
    "pricing_model": "Free",
    "price_note": "Free; no account required",
    "platforms": [
      "Web"
    ],
    "categories": [
      "encounter-builders",
      "homebrew-generators"
    ],
    "maker_type": "Indie",
    "project_stage": "established",
    "tags": [
      "No Account Required",
      "Homebrew"
    ],
    "features": [
      "Two-column preview formatted in the style of the 5e Monster Manual",
      "Loads SRD monster presets for editing",
      "Calculates CR, attack bonuses, and saving throws from entered stats",
      "Exports to PNG, Markdown (Homebrewery/GM Binder), HTML, and JSON",
      "Works in the browser without creating an account"
    ],
    "systems": [
      "D&D 5e"
    ],
    "description_source": "directory"
  },
  {
    "slug": "foundry-vtt",
    "name": "Foundry VTT",
    "tagline": "Self-hosted virtual tabletop with 5e rules support, dynamic lighting, audio, and community modules.",
    "description": "Foundry Virtual Tabletop is a self-hosted VTT sold as a one-time license for the GM while players connect through a web browser. It supports multiple RPG systems, dynamic lighting, ambient audio, macros, and third-party modules.",
    "url": "https://foundryvtt.com",
    "pricing_model": "One-Time Purchase",
    "price_note": "$50 one-time GM license; players join free via browser",
    "platforms": [
      "Desktop",
      "Web"
    ],
    "categories": [
      "vtt",
      "combat-trackers",
      "character-sheets",
      "audio-ambience"
    ],
    "maker_type": "Small Team",
    "project_stage": "mature",
    "tags": [
      "Self-Hosted",
      "D&D 2024",
      "Mod Ecosystem"
    ],
    "features": [
      "One-time license with no required subscription; players connect via browser",
      "Line-of-sight lighting, weather effects, and multi-level scene support",
      "Community module directory covering combat automation and UI changes",
      "Optional paid official D&D 5e and 2024 rulebook and adventure modules",
      "Built-in audio playlists, journals, and JavaScript macro support"
    ],
    "systems": [
      "Multi-System",
      "D&D 5e",
      "D&D 2024",
      "Pathfinder 2e",
      "Call of Cthulhu",
      "Lancer",
      "Shadowdark / OSR"
    ],
    "description_source": "directory"
  },
  {
    "slug": "roll20",
    "name": "Roll20",
    "tagline": "Browser-based virtual tabletop with official D&D marketplace modules, sheets, and game finder.",
    "description": "Roll20 is the #1 free virtual tabletop for playing D&D with friends. Ready-to-play adventures, character sheets and dice. No download needed.",
    "url": "https://roll20.net",
    "pricing_model": "Freemium",
    "price_note": "Free tier; Plus and Pro subscriptions add dynamic lighting and API scripting",
    "platforms": [
      "Web"
    ],
    "categories": [
      "vtt",
      "character-sheets",
      "combat-trackers"
    ],
    "maker_type": "Studio",
    "project_stage": "mature",
    "tags": [
      "Official 5e License",
      "D&D 2024",
      "LFG Directory"
    ],
    "features": [
      "Marketplace offering officially licensed Wizards of the Coast modules and maps",
      "Runs in the browser without self-hosting or local installation",
      "Built-in 5e and 2024 character sheets with drag-and-drop spells and items",
      "Looking-for-Group (LFG) directory for finding games and players",
      "Dynamic lighting, turn tracker, audio jukebox, and Pro-tier API scripting"
    ],
    "systems": [
      "Multi-System",
      "D&D 5e",
      "D&D 2024",
      "Pathfinder 2e",
      "Call of Cthulhu",
      "Daggerheart"
    ],
    "description_source": "website"
  },
  {
    "slug": "owlbear-rodeo",
    "name": "Owlbear Rodeo",
    "tagline": "Browser virtual tabletop focused on maps, tokens, fog of war, dice, and optional extensions.",
    "description": "Owlbear Rodeo is a browser-based virtual tabletop centered on uploading battlemaps, placing tokens, cutting fog of war, and rolling dice. Players can join rooms via link without accounts, and optional extensions add initiative tracking or dynamic fog.",
    "url": "https://www.owlbear.rodeo",
    "pricing_model": "Freemium",
    "price_note": "Free tier; monthly tiers add cloud storage and room limits",
    "platforms": [
      "Web"
    ],
    "categories": [
      "vtt"
    ],
    "maker_type": "Small Team",
    "project_stage": "established",
    "tags": [
      "No Player Account",
      "In-Person TV Table",
      "Extensions"
    ],
    "features": [
      "Map and token canvas with grid alignment, ruler measurement, and drawing tools",
      "Players join via a room link without registering an account",
      "Manual fog-of-war cutting and visibility controls",
      "Optional extension directory for initiative trackers, dynamic fog, and audio",
      "Supports desktop browsers, phones, tablets, and TV displays"
    ],
    "systems": [
      "System-Agnostic"
    ],
    "description_source": "directory"
  },
  {
    "slug": "abovevtt",
    "name": "AboveVTT",
    "tagline": "Browser extension that adds a shared battlemap VTT directly onto D&D Beyond campaign pages.",
    "description": "Integrated VTT for D&DBeyond",
    "url": "https://chromewebstore.google.com/detail/abovevtt/ipcjcbhpofedihcloggaichibomadlei",
    "pricing_model": "Free",
    "price_note": "Free; community funded via Patreon",
    "platforms": [
      "Browser Extension",
      "Web"
    ],
    "categories": [
      "vtt",
      "combat-trackers"
    ],
    "maker_type": "Open Source",
    "project_stage": "established",
    "tags": [
      "D&D Beyond Sync",
      "Open Source",
      "Browser Extension"
    ],
    "features": [
      "Runs inside a D&D Beyond campaign tab via Chrome or Firefox extension",
      "Syncs with D&D Beyond character sheets, dice log, and monster statblocks",
      "Loads maps from owned D&D Beyond adventure modules",
      "Includes fog of war, vision walls, token HP bars, and a combat tracker",
      "Supports animated maps, external audio links, and custom tokens"
    ],
    "systems": [
      "D&D 5e",
      "D&D 2024"
    ],
    "description_source": "website"
  },
  {
    "slug": "fantasy-grounds",
    "name": "Fantasy Grounds Unity",
    "tagline": "Desktop virtual tabletop with rules parsing, combat automation, and officially licensed 5e modules.",
    "description": "Fantasy Grounds is a free virtual tabletop for playing D&D, Pathfinder and other RPGs online with rules automation, maps, dice and official content.",
    "url": "https://www.fantasygrounds.com",
    "pricing_model": "One-Time Purchase",
    "price_note": "One-time Standard/Ultimate license or subscription; players join free with an Ultimate host",
    "platforms": [
      "Desktop"
    ],
    "categories": [
      "vtt",
      "combat-trackers",
      "character-sheets",
      "encounter-builders"
    ],
    "maker_type": "Studio",
    "project_stage": "mature",
    "tags": [
      "Official 5e License",
      "Rules Automation",
      "Works Offline"
    ],
    "features": [
      "Automates 5e combat conditions, saving throws, resistances, and damage application",
      "Storefront of officially licensed Wizards of the Coast books and modules",
      "Line-of-sight lighting, ambient occlusion, and weather layers",
      "Stores campaign files locally for offline preparation",
      "Includes 3D dice rolling with selectable dice skins"
    ],
    "systems": [
      "Multi-System",
      "D&D 5e",
      "D&D 2024",
      "Pathfinder 2e",
      "Pathfinder 1e",
      "Call of Cthulhu",
      "Starfinder"
    ],
    "description_source": "website"
  },
  {
    "slug": "talespire",
    "name": "TaleSpire",
    "tagline": "3D miniature and modular terrain virtual tabletop distributed on Steam.",
    "description": "TaleSpire is a 3D desktop virtual tabletop built around modular terrain tiles and digital miniatures. Users can construct multi-story maps or paste community builds from TalesBazaar, import Hero Forge miniatures, and invite players through a Seat system.",
    "url": "https://talespire.com",
    "pricing_model": "One-Time Purchase",
    "price_note": "Paid on Steam; Seat licensing allows hosting free Guest Edition players",
    "platforms": [
      "Desktop"
    ],
    "categories": [
      "vtt",
      "map-makers"
    ],
    "maker_type": "Small Team",
    "project_stage": "early",
    "tags": [
      "3D Tabletop",
      "Hero Forge Sync"
    ],
    "features": [
      "3D modular tile builder with adjustable lighting and weather effects",
      "Copy-and-paste map sharing via TalesBazaar slabs",
      "Hero Forge integration for importing custom 3D miniatures",
      "Built-in 3D dice rolling, initiative tracking, and hide volumes",
      "Seat system lets players join using the free Guest Edition"
    ],
    "systems": [
      "System-Agnostic"
    ],
    "description_source": "directory"
  },
  {
    "slug": "alchemy-rpg",
    "name": "Alchemy RPG",
    "tagline": "Scene-oriented virtual tabletop built around animated backgrounds, audio, and character trays.",
    "description": "Play your favorite tabletop roleplaying games, create your own, and share them with the world.",
    "url": "https://alchemyrpg.com",
    "pricing_model": "Freemium",
    "price_note": "Free tier available; paid subscription adds scene slots and content features",
    "platforms": [
      "Web",
      "Desktop"
    ],
    "categories": [
      "vtt",
      "audio-ambience",
      "campaign-managers"
    ],
    "maker_type": "Small Team",
    "tags": [
      "Theater of the Mind",
      "Built-In Audio"
    ],
    "features": [
      "Full-screen animated scene backdrops with particle weather overlays",
      "Multi-track ambient soundscape and music mixer",
      "Character action tray with 5e SRD support",
      "Optional tactical grid overlay for mapped encounters",
      "Scene-switching layout usable for online play or streaming"
    ],
    "systems": [
      "Multi-System",
      "D&D 5e",
      "Call of Cthulhu"
    ],
    "description_source": "website"
  },
  {
    "slug": "shard-tabletop",
    "name": "Shard Tabletop",
    "tagline": "Virtual tabletop, character builder, and encounter tool built specifically for D&D 5e and 2024.",
    "description": "A complete virtual tabletop and character sheet dedicated to playing D&D, virtually or in person.",
    "url": "https://www.shardtabletop.com",
    "pricing_model": "Freemium",
    "price_note": "Free tier; subscriptions increase campaign limits and content sharing",
    "platforms": [
      "Web",
      "iOS",
      "Android"
    ],
    "categories": [
      "vtt",
      "character-sheets",
      "combat-trackers",
      "encounter-builders"
    ],
    "maker_type": "Small Team",
    "tags": [
      "D&D 2024",
      "Mobile",
      "Homebrew"
    ],
    "features": [
      "Built for D&D 5e and 2024 rules including Wild Shape and spell upcasting",
      "Runs across web browsers, iOS, and Android",
      "Includes an encounter builder, initiative tracker, and shared battlemaps",
      "Marketplace for third-party 5e publishers such as Kobold Press",
      "Homebrew editor for custom subclasses, monsters, and items"
    ],
    "systems": [
      "D&D 5e",
      "D&D 2024"
    ],
    "description_source": "website"
  },
  {
    "slug": "bag-of-mapping",
    "name": "Bag of Mapping",
    "tagline": "Browser virtual tabletop with grid alignment tools, fog of war, and D&D Beyond roll support.",
    "description": "Quick Virtual Tabletop for all RPG's. Easy to setup map grid, area effects, distance tracking for D&D 5e and PF2e, and more",
    "url": "https://bagofmapping.com",
    "pricing_model": "Freemium",
    "price_note": "Free tier; paid supporter tiers add storage and dynamic lighting",
    "platforms": [
      "Web"
    ],
    "categories": [
      "vtt",
      "combat-trackers"
    ],
    "maker_type": "Indie",
    "tags": [
      "D&D Beyond Sync",
      "In-Person TV Table"
    ],
    "features": [
      "Visual grid alignment tool for matching battlemap images to a grid",
      "Fog of war, dynamic lighting, and line-of-sight controls",
      "Built-in initiative tracker with monster HP and notes",
      "Browser extension support for sending rolls from D&D Beyond",
      "Player view usable on phones, tablets, and desktop browsers"
    ],
    "systems": [
      "System-Agnostic",
      "D&D 5e"
    ],
    "description_source": "website"
  },
  {
    "slug": "tableplop",
    "name": "Tableplop",
    "tagline": "Browser virtual tabletop with custom character sheet templates, fog of war, and combat tools.",
    "description": "Free, easy-to-use virtual tabletop and toolset for pen-and-paper roleplaying games.",
    "url": "https://www.tableplop.com",
    "pricing_model": "Freemium",
    "price_note": "Free core VTT; optional Patreon subscription adds storage",
    "platforms": [
      "Web"
    ],
    "categories": [
      "vtt",
      "character-sheets",
      "combat-trackers"
    ],
    "maker_type": "Indie",
    "tags": [
      "Mobile",
      "Custom Sheets"
    ],
    "features": [
      "Runs in desktop, tablet, and phone browsers with touch controls",
      "Includes initiative list, token health bars, and spell area templates",
      "Custom character sheet builder supporting inline dice roll formulas",
      "Fog of war and per-token visibility toggles",
      "No client downloads required for GMs or players"
    ],
    "systems": [
      "Multi-System",
      "D&D 5e",
      "System-Agnostic"
    ],
    "description_source": "website"
  },
  {
    "slug": "shmeppy",
    "name": "Shmeppy",
    "tagline": "Browser digital wet-erase battlemat for sketching rooms and moving tokens during play.",
    "description": "Play any tabletop RPG remotely. As easy to use as your wet erase mat: no cartographer degree required.",
    "url": "https://shmeppy.com",
    "pricing_model": "Subscription",
    "price_note": "$5/month for GMs; players join free",
    "platforms": [
      "Web"
    ],
    "categories": [
      "vtt",
      "map-makers"
    ],
    "maker_type": "Indie",
    "tags": [
      "Wet-Erase Map",
      "No Player Account"
    ],
    "features": [
      "Tile painting and wall drawing tools for sketching rooms mid-session",
      "Fog-of-war brush and shared laser pointer",
      "Players join via room link without an account",
      "Labeled tokens and basic grid measurement",
      "Browser-based interface without asset library setup"
    ],
    "systems": [
      "System-Agnostic"
    ],
    "description_source": "website"
  },
  {
    "slug": "quest-portal",
    "name": "Quest Portal",
    "tagline": "Virtual tabletop and campaign notebook with web, iOS, and Android apps.",
    "description": "A virtual tabletop (VTT) for Game Masters who want to boost their storytelling. Create memorable stories, characters and visuals with AI assistance.",
    "url": "https://www.questportal.com",
    "pricing_model": "Freemium",
    "price_note": "Free tier; Pro subscription adds AI assistant and expanded assets",
    "platforms": [
      "Web",
      "iOS",
      "Android"
    ],
    "categories": [
      "vtt",
      "campaign-managers",
      "character-sheets"
    ],
    "maker_type": "Small Team",
    "tags": [
      "Mobile",
      "AI-Assisted"
    ],
    "features": [
      "VTT with scenes, tokens, fog of war, and 3D dice",
      "Web app plus native iOS and Android apps",
      "Campaign notebooks, handouts, and character sheet templates",
      "Optional AI assistant for rules lookups, NPC drafts, and session summaries",
      "Built-in ambient audio playback"
    ],
    "systems": [
      "Multi-System",
      "D&D 5e",
      "Call of Cthulhu"
    ],
    "description_source": "website"
  },
  {
    "slug": "cauldron-vtt",
    "name": "Cauldron VTT",
    "tagline": "Open-source web virtual tabletop with dynamic lighting, fog of war, and self-hosting support.",
    "description": "A free and open source virtual tabletop to play role playing games online.",
    "url": "https://www.cauldron-vtt.net",
    "pricing_model": "Open Source",
    "price_note": "Free and open source (GPL)",
    "platforms": [
      "Web"
    ],
    "categories": [
      "vtt",
      "combat-trackers"
    ],
    "maker_type": "Open Source",
    "tags": [
      "Open Source",
      "Self-Hosted",
      "D&D Beyond Sync"
    ],
    "features": [
      "Includes dynamic lighting, vision-blocking walls, and fog of war",
      "Optional D&D Beyond roll integration via the Cauldron20 browser extension",
      "Built-in initiative tracker, condition markers, and spell templates",
      "Runs in standard web browsers on lower-spec hardware",
      "Source code available for self-hosting"
    ],
    "systems": [
      "System-Agnostic",
      "D&D 5e"
    ],
    "description_source": "website"
  },
  {
    "slug": "arkenforge",
    "name": "Arkenforge Master’s Toolkit",
    "tagline": "Offline desktop map maker, audio mixer, and dual-screen VTT for in-person TV tables.",
    "description": "Arkenforge has everything you need to run your TTRPG games in person with fog of war. Build animated maps, play audio, manage your campaign.",
    "url": "https://arkenforge.com",
    "pricing_model": "One-Time Purchase",
    "price_note": "~$35 one-time desktop purchase; optional paid asset packs",
    "platforms": [
      "Desktop"
    ],
    "categories": [
      "vtt",
      "map-makers",
      "audio-ambience"
    ],
    "maker_type": "Small Team",
    "project_stage": "established",
    "tags": [
      "In-Person TV Table",
      "Works Offline",
      "No Subscription"
    ],
    "features": [
      "Dual-screen GM and Player output calibrated to physical 1-inch mini grids",
      "Built-in battlemap editor with animated assets and dynamic lighting",
      "Supports touchscreen and IR-frame input for physical miniatures",
      "Multi-layer ambient audio and soundscape mixer",
      "Runs offline on desktop without a monthly subscription"
    ],
    "systems": [
      "System-Agnostic"
    ],
    "description_source": "website"
  },
  {
    "slug": "maptool",
    "name": "MapTool (RPTools)",
    "tagline": "Open-source desktop virtual tabletop with vision blocking, lighting, and macro scripting.",
    "description": "100% free, community driven Role Playing Tools.",
    "url": "https://www.rptools.net/toolbox/maptool/",
    "pricing_model": "Open Source",
    "price_note": "Free and open source",
    "platforms": [
      "Desktop"
    ],
    "categories": [
      "vtt",
      "combat-trackers"
    ],
    "maker_type": "Open Source",
    "project_stage": "mature",
    "tags": [
      "Open Source",
      "Works Offline",
      "Macro Scripting"
    ],
    "features": [
      "Cross-platform desktop VTT released as open-source software",
      "Vision-blocking layers, light sources, and fog-of-war controls",
      "Macro scripting language with community-built 5e frameworks",
      "Peer-to-peer hosting without external cloud storage limits",
      "Runs offline for local LAN or TV-table games"
    ],
    "systems": [
      "Multi-System",
      "System-Agnostic"
    ],
    "description_source": "website"
  },
  {
    "slug": "dnd-beyond",
    "name": "D&D Beyond",
    "tagline": "Official Wizards of the Coast web and mobile toolset for D&D 5e and 2024 characters and books.",
    "description": "Play Dungeons & Dragons with digital tools on D&D Beyond: character builder, encounter and campaign management, and Maps VTT for running adventures online or in person.",
    "url": "https://www.dndbeyond.com",
    "pricing_model": "Freemium",
    "price_note": "Free SRD rules; digital sourcebooks and Master Tier sharing cost extra",
    "platforms": [
      "Web",
      "iOS",
      "Android"
    ],
    "categories": [
      "character-sheets",
      "encounter-builders",
      "combat-trackers",
      "rules-utilities"
    ],
    "maker_type": "Studio",
    "project_stage": "mature",
    "tags": [
      "Official 5e License",
      "D&D 2024",
      "Mobile"
    ],
    "features": [
      "Step-by-step character creation with rule validation and calculated modifiers",
      "Interactive character sheets with attack rolls, spell slot tracking, and 3D dice",
      "Searchable library of purchasable 2014 and 2024 D&D sourcebooks",
      "Master Tier campaign sharing lets a subscriber share owned books with players",
      "Includes an encounter builder, combat tracker, and Maps VTT"
    ],
    "systems": [
      "D&D 5e",
      "D&D 2024"
    ],
    "description_source": "website"
  },
  {
    "slug": "dicecloud",
    "name": "DiceCloud",
    "tagline": "Open-source formula-based web character sheet for D&D 5e and custom rules.",
    "description": "DiceCloud is an open-source browser character sheet that calculates stats, abilities, and modifiers using user-defined formulas and libraries. It supports custom homebrew mechanics, conditional buffs, and integration with the Avrae Discord bot.",
    "url": "https://dicecloud.com",
    "pricing_model": "Open Source",
    "price_note": "Free core app; optional Patreon increases character slot limits",
    "platforms": [
      "Web"
    ],
    "categories": [
      "character-sheets"
    ],
    "maker_type": "Open Source",
    "project_stage": "established",
    "tags": [
      "Open Source",
      "Homebrew",
      "Avrae Sync"
    ],
    "features": [
      "Formula-driven attribute engine for standard 5e and custom homebrew rules",
      "Toggleable buffs, magic item effects, and conditional modifiers",
      "Integrates with the Avrae Discord bot for rolling in Discord",
      "Shareable community character libraries and templates",
      "Web interface usable on desktop and mobile browsers"
    ],
    "systems": [
      "D&D 5e"
    ],
    "description_source": "directory"
  },
  {
    "slug": "fight-club-5e",
    "name": "Fight Club 5th Edition",
    "tagline": "Offline mobile character sheet app for D&D 5e with XML compendium imports.",
    "description": "Leave your books, character sheets, and dice bags at home. Fight Club 5th Edition serves as a digital character sheet that can be all you need to play a Dungeons & Dragons 5th Edition game.",
    "url": "https://apps.apple.com/us/app/fight-club-5th-edition/id901057473",
    "pricing_model": "Freemium",
    "price_note": "Free for 1 character; ~$3 one-time unlock for unlimited sheets",
    "platforms": [
      "iOS",
      "Android",
      "macOS"
    ],
    "categories": [
      "character-sheets",
      "rules-utilities"
    ],
    "maker_type": "Indie",
    "project_stage": "established",
    "tags": [
      "Works Offline",
      "Mobile",
      "XML Compendiums"
    ],
    "features": [
      "Runs offline without requiring a cloud account",
      "Tracks spellbooks, hit dice, inventory, and class resources",
      "Imports custom XML compendiums for classes, spells, and feats",
      "Built-in dice roller with saved custom attack rolls",
      "Exports character files to Game Master 5e"
    ],
    "systems": [
      "D&D 5e"
    ],
    "description_source": "website"
  },
  {
    "slug": "demiplane-5e-nexus",
    "name": "Demiplane (5e Nexus)",
    "tagline": "Web digital rulebook reader and character toolset for D&D 5e and 2024 on Demiplane.",
    "description": "The Official Digital Toolset for Dungeons & Dragons on Demiplane",
    "url": "https://app.demiplane.com/nexus/5e",
    "pricing_model": "Freemium",
    "price_note": "Free basic access; digital books and content-sharing subscription cost extra",
    "platforms": [
      "Web"
    ],
    "categories": [
      "character-sheets",
      "rules-utilities"
    ],
    "maker_type": "Studio",
    "tags": [
      "Roll20 Sync",
      "Cross-Linked Rules"
    ],
    "features": [
      "Hyperlinked digital rulebook reader with hover tooltips for game terms",
      "Browser-based character builder and interactive character sheet",
      "Account linking with Roll20",
      "Shared platform alongside other Demiplane TTRPG Nexuses",
      "Campaign content sharing for subscribed groups"
    ],
    "systems": [
      "D&D 5e",
      "D&D 2024"
    ],
    "description_source": "website"
  },
  {
    "slug": "mpmb-character-sheet",
    "name": "MorePurpleMoreBetter (MPMB)",
    "tagline": "JavaScript-powered auto-calculating PDF character sheet for D&D 5e.",
    "description": "MorePurpleMoreBetter (MPMB) is an interactive PDF character sheet that runs inside Adobe Acrobat. It calculates modifiers, populates class and species features, generates spell sheets, and accepts custom JavaScript scripts for additional content.",
    "url": "https://www.flapkan.com",
    "pricing_model": "Freemium",
    "price_note": "SRD version free; Patreon provides newer builds and full content scripts",
    "platforms": [
      "Desktop"
    ],
    "categories": [
      "character-sheets"
    ],
    "maker_type": "Indie",
    "project_stage": "established",
    "tags": [
      "Print Ready",
      "Works Offline",
      "Homebrew"
    ],
    "features": [
      "Interactive PDF using JavaScript to auto-fill class and species features",
      "Generates formatted spell sheets with spell descriptions",
      "Supports custom JavaScript imports for third-party and homebrew content",
      "Includes Color and Printer-Friendly layouts in Letter and A4 sizes",
      "Stored as local offline PDF files"
    ],
    "systems": [
      "D&D 5e"
    ],
    "description_source": "directory"
  },
  {
    "slug": "prismscroll",
    "name": "PrismScroll",
    "tagline": "Mobile character sheet and compendium app supporting 2014 and 2024 D&D 5e rules.",
    "description": "PrismScroll is the last Dungeons and Dragons 5E character manager you will ever need!",
    "url": "https://www.prismscroll.io",
    "pricing_model": "Freemium",
    "price_note": "Free core app; paid pro packs or subscription add features",
    "platforms": [
      "iOS",
      "Android"
    ],
    "categories": [
      "character-sheets",
      "rules-utilities"
    ],
    "maker_type": "Indie",
    "tags": [
      "D&D 2024",
      "Mobile",
      "Works Offline"
    ],
    "features": [
      "Supports 2014 5e and 2024 revised character rules",
      "Step-by-step character creation and level-up workflow",
      "Selectable sheet color themes and dark mode",
      "Includes a spellbook, inventory weight tracker, and dice roller",
      "In-app homebrew editor for custom classes, feats, and magic items"
    ],
    "systems": [
      "D&D 5e",
      "D&D 2024"
    ],
    "description_source": "website"
  },
  {
    "slug": "roll-with-advantage",
    "name": "Roll With Advantage",
    "tagline": "Web D&D 5e level 1–20 build planner with companion dice and loot utilities.",
    "description": "Roll With Advantage is the first level 1–20 D&D build planner: change an earlier level and every later level automatically adjusts.",
    "url": "https://rollwithadvantage.app",
    "pricing_model": "Free",
    "price_note": "Free web suite",
    "platforms": [
      "Web"
    ],
    "categories": [
      "character-sheets",
      "rules-utilities"
    ],
    "maker_type": "Indie",
    "tags": [
      "Build Planner",
      "Free Tools"
    ],
    "features": [
      "Level 1–20 progression planner with automatic recalculation when earlier choices change",
      "Supports planning multiclass combinations, feats, and ASI picks",
      "Includes companion web tools such as a party loot tracker and dice roller",
      "Shareable build links in the browser"
    ],
    "systems": [
      "D&D 5e"
    ],
    "description_source": "website"
  },
  {
    "slug": "5e-companion-app",
    "name": "5e Companion App",
    "tagline": "Offline Android and iOS app combining 5e character sheets, reference tables, and an encounter runner.",
    "description": "Busy DM? An excited player? The 5e Companion App is here for you!",
    "url": "https://play.google.com/store/apps/details?id=com.blastervla.ddencountergenerator",
    "pricing_model": "Freemium",
    "price_note": "Free with ads; one-time purchase removes ads and unlocks extra features",
    "platforms": [
      "Android",
      "iOS"
    ],
    "categories": [
      "character-sheets",
      "combat-trackers",
      "encounter-builders",
      "rules-utilities"
    ],
    "maker_type": "Indie",
    "project_stage": "established",
    "tags": [
      "Works Offline",
      "Mobile"
    ],
    "features": [
      "Offline character creator and interactive sheet manager",
      "Encounter generator and combat initiative tracker",
      "Searchable reference for spells, monsters, magic items, and feats",
      "Custom homebrew editor for monsters, items, and classes",
      "Party manager for tracking player characters"
    ],
    "systems": [
      "D&D 5e"
    ],
    "description_source": "website"
  },
  {
    "slug": "fast-character",
    "name": "Fast Character",
    "tagline": "Web generator that creates printable D&D 5e characters and NPCs.",
    "description": "Characters instantly for Dungeons and Dragons (D&D) Fifth Edition (5e) and other RPGs tabletop sytems.",
    "url": "https://fastcharacter.com",
    "pricing_model": "Free",
    "price_note": "Free; no account required",
    "platforms": [
      "Web"
    ],
    "categories": [
      "character-sheets",
      "homebrew-generators"
    ],
    "maker_type": "Indie",
    "tags": [
      "No Account Required",
      "Print Ready"
    ],
    "features": [
      "Generates complete level 1–20 D&D 5e character sheets",
      "Lets users select or randomize class, race, background, level, and stat method",
      "Calculates spells, attacks, proficiency bonuses, and starting equipment",
      "Outputs printer-friendly PDFs and browser-viewable sheets"
    ],
    "systems": [
      "D&D 5e"
    ],
    "description_source": "website"
  },
  {
    "slug": "legendkeeper",
    "name": "LegendKeeper",
    "tagline": "Web campaign wiki with pinned nested maps, whiteboards, and player permission controls.",
    "description": "LegendKeeper is a world building website and campaign manager for D&D and other tabletop RPGs. Build your world's wiki, maps and timelines, then share them with your table.",
    "url": "https://www.legendkeeper.com",
    "pricing_model": "Subscription",
    "price_note": "~$9/month for GMs; players join the GM's world free",
    "platforms": [
      "Web"
    ],
    "categories": [
      "campaign-managers",
      "map-makers"
    ],
    "maker_type": "Small Team",
    "project_stage": "established",
    "tags": [
      "Interactive Maps",
      "Player Sharing"
    ],
    "features": [
      "Supports uploading large map images with nested pins linked to wiki pages",
      "Infinite whiteboard canvas for plotting factions and story connections",
      "GM-secret visibility toggles to hide unrevealed text from players",
      "Block editor with @mentions and offline-capable sync",
      "Includes campaign timelines and reusable page templates"
    ],
    "systems": [
      "System-Agnostic"
    ],
    "description_source": "website"
  },
  {
    "slug": "obsidian-ttrpg",
    "name": "Obsidian (TTRPG Setup)",
    "tagline": "Local-first Markdown note application extensible with community TTRPG plugins.",
    "description": "Obsidian stores notes as local Markdown files on the user's device and supports linking, search, and graph views. Community plugins such as Fantasy Statblocks, Initiative Tracker, Leaflet Maps, and Calendarium add tabletop RPG functions.",
    "url": "https://obsidian.md",
    "pricing_model": "Free",
    "price_note": "Free for personal use; optional paid Sync and Publish add-ons",
    "platforms": [
      "Desktop",
      "iOS",
      "Android"
    ],
    "categories": [
      "campaign-managers",
      "combat-trackers"
    ],
    "maker_type": "Small Team",
    "project_stage": "mature",
    "tags": [
      "Works Offline",
      "Local First",
      "Mod Ecosystem"
    ],
    "features": [
      "Stores campaign notes locally as plain Markdown files",
      "Supports bidirectional [[wiki links]] and a graph view of linked notes",
      "Community TTRPG plugins add Leaflet maps, statblocks, calendars, and initiative tracking",
      "Canvas board for visual flowcharts and session prep layouts",
      "Local full-text search across campaign folders"
    ],
    "systems": [
      "System-Agnostic"
    ],
    "description_source": "directory"
  },
  {
    "slug": "world-anvil",
    "name": "World Anvil",
    "tagline": "Web worldbuilding encyclopedia with structured lore templates, timelines, calendars, and maps.",
    "description": "World Anvil is a browser-based worldbuilding and campaign management platform with structured article templates for settings, deities, organizations, items, and settlements. It also includes map pinning, custom calendars, timelines, and player campaign portals.",
    "url": "https://www.worldanvil.com",
    "pricing_model": "Freemium",
    "price_note": "Free public tier; Guild subscriptions add private worlds and extra tools",
    "platforms": [
      "Web"
    ],
    "categories": [
      "campaign-managers",
      "homebrew-generators"
    ],
    "maker_type": "Small Team",
    "project_stage": "mature",
    "tags": [
      "Worldbuilding",
      "Player Sharing",
      "Interactive Maps"
    ],
    "features": [
      "Structured article templates for deities, settlements, items, and organizations",
      "Interactive map pins, custom fantasy calendars, and visual timelines",
      "Player-facing campaign portal with journals, quests, and secret sections",
      "Statblock sheets and VTT export helpers",
      "Supports organizing public or private setting wikis"
    ],
    "systems": [
      "System-Agnostic"
    ],
    "description_source": "directory"
  },
  {
    "slug": "kanka",
    "name": "Kanka",
    "tagline": "Open-source modular web campaign manager with role-based player permissions.",
    "description": "Organize your RPG campaigns, characters, maps, and timelines in one worldbuilding tool. Trusted by 425,000+ game masters, writers, and worldbuilders.",
    "url": "https://kanka.io",
    "pricing_model": "Freemium",
    "price_note": "Free tier; paid Boost subscriptions add theming and extra storage",
    "platforms": [
      "Web"
    ],
    "categories": [
      "campaign-managers"
    ],
    "maker_type": "Open Source",
    "project_stage": "established",
    "tags": [
      "Open Source",
      "Player Sharing",
      "Modular"
    ],
    "features": [
      "Entity modules for NPCs, locations, quests, families, and journals",
      "Per-campaign module toggles to hide unused sections",
      "Player role permissions and private GM-only notes on entries",
      "Interactive map markers, custom calendars, and Discord webhook integration",
      "Free tier with no fixed cap on basic campaign entries"
    ],
    "systems": [
      "System-Agnostic"
    ],
    "description_source": "website"
  },
  {
    "slug": "obsidian-portal",
    "name": "Obsidian Portal",
    "tagline": "Web campaign hub with a shared wiki, adventure logs, character roster, and session calendar.",
    "description": "Create campaign websites for tabletop roleplaying games. Manage your group and your campaign lore better, and enjoy a better game.",
    "url": "https://www.obsidianportal.com",
    "pricing_model": "Freemium",
    "price_note": "Free tier available; Ascendant subscription adds unlimited campaigns and styling",
    "platforms": [
      "Web"
    ],
    "categories": [
      "campaign-managers"
    ],
    "maker_type": "Small Team",
    "project_stage": "established",
    "tags": [
      "Player Sharing",
      "Adventure Logs",
      "Campaign Wiki"
    ],
    "features": [
      "Hosted campaign site with player-editable wiki and adventure logs",
      "Character roster, NPC tracker, and private GM-only text blocks",
      "Campaign calendar with session scheduling and email reminders",
      "Custom CSS theming and map pinning on paid plans"
    ],
    "systems": [
      "System-Agnostic"
    ],
    "description_source": "website"
  },
  {
    "slug": "the-goblins-notebook",
    "name": "The Goblin's Notebook",
    "tagline": "Web GM binder for session notes, cross-linked entities, maps, and statblocks.",
    "description": "The Goblin's Notebook. The structured workspace for your tabletop RPG campaign notes for pre-session planning, in-session note taking and post-session recapping",
    "url": "https://www.the-goblin.net",
    "pricing_model": "Freemium",
    "price_note": "Free tier available; Patreon tiers add storage and map limits",
    "platforms": [
      "Web"
    ],
    "categories": [
      "campaign-managers"
    ],
    "maker_type": "Indie",
    "tags": [
      "Campaign Binder",
      "Player Sharing"
    ],
    "features": [
      "Tabbed note layout for referencing session prep during play",
      "Inline #tagging automatically cross-links NPCs, places, and quests",
      "Interactive pinned maps and drag-and-drop outline trees",
      "Player-view mode for sharing selected handouts and public notes"
    ],
    "systems": [
      "System-Agnostic"
    ],
    "description_source": "website"
  },
  {
    "slug": "scabard",
    "name": "Scabard",
    "tagline": "Web campaign manager that generates visual relationship graphs between NPCs, factions, and locations.",
    "description": "Scabard is a browser-based campaign organizer focused on tracking connections across characters, groups, events, and places. It builds visual relationship graphs automatically from linked entries and supports GM-only secret blocks.",
    "url": "https://www.scabard.com",
    "pricing_model": "Freemium",
    "price_note": "Free tier; Hero subscriptions add unlimited pages and private secrets",
    "platforms": [
      "Web"
    ],
    "categories": [
      "campaign-managers"
    ],
    "maker_type": "Indie",
    "tags": [
      "Relationship Graphs",
      "Player Sharing"
    ],
    "features": [
      "Generates visual relationship graphs linking NPCs, factions, and locations",
      "GM-only secret text blocks hidden from players until revealed",
      "Session planner linking encounters and NPCs",
      "Map image pinning and campaign timeline tracking"
    ],
    "systems": [
      "System-Agnostic"
    ],
    "description_source": "directory"
  },
  {
    "slug": "fantasia-archive",
    "name": "Fantasia Archive",
    "tagline": "Open-source offline desktop worldbuilding manager with structured lore templates.",
    "description": "Fantasia Archive - The Free, Offline World Building and Documenting Tool",
    "url": "https://fantasiaarchive.com",
    "pricing_model": "Open Source",
    "price_note": "Free and open source (MIT)",
    "platforms": [
      "Desktop"
    ],
    "categories": [
      "campaign-managers"
    ],
    "maker_type": "Open Source",
    "tags": [
      "Open Source",
      "Works Offline",
      "Local First"
    ],
    "features": [
      "Offline desktop application storing campaign data locally",
      "Structured templates for cultures, magic systems, characters, and items",
      "Relationship trees and cross-referencing between entries",
      "Custom tags, categories, and local search"
    ],
    "systems": [
      "System-Agnostic"
    ],
    "description_source": "website"
  },
  {
    "slug": "campfire-writing",
    "name": "Campfire Writing",
    "tagline": "Modular worldbuilding tool where individual lore modules can be unlocked separately or via subscription.",
    "description": "Campfire is a place to read, write, and publish books. Discover new stories with bonus content, write your novel, and publish with best-in-class royalties.",
    "url": "https://www.campfirewriting.com",
    "pricing_model": "Freemium",
    "price_note": "Free starter limits; individual lifetime module purchases or subscription",
    "platforms": [
      "Web",
      "Desktop",
      "iOS",
      "Android"
    ],
    "categories": [
      "campaign-managers"
    ],
    "maker_type": "Small Team",
    "project_stage": "established",
    "tags": [
      "Modular",
      "Worldbuilding"
    ],
    "features": [
      "Separate unlockable modules for Characters, Maps, Magic, Timelines, and more",
      "Visual boards for character arcs, species, and faction trees",
      "Available on web, desktop, iOS, and Android with cloud sync",
      "Supports one-time module purchases or recurring subscriptions"
    ],
    "systems": [
      "System-Agnostic"
    ],
    "description_source": "website"
  },
  {
    "slug": "inkarnate",
    "name": "Inkarnate",
    "tagline": "Browser-based map editor for fantasy world maps, cities, regional charts, and top-down battlemaps.",
    "description": "Create fantasy maps online. With Inkarnate you can create world maps, regional maps and city maps for dungeons & dragons, fantasy books and more! FREE SIGN-UP!",
    "url": "https://inkarnate.com",
    "pricing_model": "Freemium",
    "price_note": "Free tier available; Pro (~$25/year) adds art styles and up to 8K exports",
    "platforms": [
      "Web"
    ],
    "categories": [
      "map-makers"
    ],
    "maker_type": "Small Team",
    "project_stage": "mature",
    "tags": [
      "World Maps",
      "Battlemaps",
      "Community Gallery"
    ],
    "features": [
      "Art styles for World, Regional, City, Watercolor, and Battlemap layouts",
      "Library of fantasy stamps, terrain textures, and lighting tools",
      "Option to clone and edit public community-shared maps",
      "Exports gridded and gridless images for VTT use",
      "Runs in the browser with cloud project storage"
    ],
    "systems": [
      "System-Agnostic"
    ],
    "description_source": "website"
  },
  {
    "slug": "dungeondraft",
    "name": "Dungeondraft",
    "tagline": "Offline desktop battlemap editor with wall snapping, lighting, and custom asset pack support.",
    "description": "Dungeondraft is a one-time-purchase desktop map editor for Windows, macOS, and Linux. It includes snapping room, wall, cave, and water tools, dynamic shadows, multi-level floor support, custom asset packs, and Universal VTT (.dd2vtt) export.",
    "url": "https://dungeondraft.net",
    "pricing_model": "One-Time Purchase",
    "price_note": "$19.99 one-time purchase",
    "platforms": [
      "Desktop"
    ],
    "categories": [
      "map-makers"
    ],
    "maker_type": "Indie",
    "project_stage": "established",
    "tags": [
      "No Subscription",
      "VTT Lighting Export",
      "Custom Assets"
    ],
    "features": [
      "Room, wall, door, cave, and water-shoreline drafting tools",
      "Exports Universal VTT (.dd2vtt) files with walls and lighting for Foundry and Roll20",
      "Supports third-party custom asset packs such as Forgotten Adventures",
      "Includes shadows, lighting layers, and multi-level floor editing",
      "Runs offline on Windows, macOS, and Linux"
    ],
    "systems": [
      "System-Agnostic"
    ],
    "description_source": "directory"
  },
  {
    "slug": "dungeon-alchemist",
    "name": "Dungeon Alchemist",
    "tagline": "Desktop 3D-to-2D battlemap maker that procedurally populates room interiors as you draw.",
    "description": "Dungeon Alchemist is a mapmaking application for tabletop RPG's that enables you to make amazing, high-quality maps in seconds!",
    "url": "https://www.dungeonalchemist.com",
    "pricing_model": "One-Time Purchase",
    "price_note": "~$44.99 one-time purchase on Steam",
    "platforms": [
      "Desktop"
    ],
    "categories": [
      "map-makers"
    ],
    "maker_type": "Small Team",
    "project_stage": "established",
    "tags": [
      "3D Engine",
      "VTT Lighting Export",
      "Procedural"
    ],
    "features": [
      "Procedurally populates walls, lighting, furniture, and props by room theme",
      "Exports walls and lighting to Foundry VTT, Roll20, Fantasy Grounds, and Owlbear",
      "First-person 3D camera mode for taking scene screenshots",
      "Steam Workshop integration for community maps and 3D assets",
      "Exports MP4/WebM animated battlemaps, 2D images, and print PDFs"
    ],
    "systems": [
      "System-Agnostic"
    ],
    "description_source": "website"
  },
  {
    "slug": "wonderdraft",
    "name": "Wonderdraft",
    "tagline": "Offline desktop cartography program for fantasy world and regional maps.",
    "description": "Wonderdraft is a one-time-purchase desktop map maker focused on world and regional cartography. It provides landmass generators, coastline brushes, mountain and tree stamps, river paths, custom font labels, and support for third-party symbol packs.",
    "url": "https://www.wonderdraft.net",
    "pricing_model": "One-Time Purchase",
    "price_note": "$29.99 one-time desktop purchase",
    "platforms": [
      "Desktop"
    ],
    "categories": [
      "map-makers"
    ],
    "maker_type": "Indie",
    "project_stage": "established",
    "tags": [
      "World Maps",
      "Works Offline",
      "No Subscription"
    ],
    "features": [
      "Procedural landmass generator and coastline raise/lower brushes",
      "Terrain coloring brushes, mountain stamps, and river path tools",
      "Custom labels, windroses, scale bars, and parchment themes",
      "Supports custom symbol packs and exports up to 8K resolution",
      "Runs offline with a one-time purchase"
    ],
    "systems": [
      "System-Agnostic"
    ],
    "description_source": "directory"
  },
  {
    "slug": "dungeon-scrawl",
    "name": "Dungeon Scrawl",
    "tagline": "Browser dungeon editor for crosshatched, blueprint, and isometric tabletop maps.",
    "description": "No sign-up needed. Free D&D map maker that runs in your browser. Draw or generate dungeons, battle maps, taverns, and towns in minutes. Export or send to Roll20.",
    "url": "https://www.dungeonscrawl.com",
    "pricing_model": "Freemium",
    "price_note": "Free web editor; Pro subscription adds textures, lighting, and Roll20 sync",
    "platforms": [
      "Web"
    ],
    "categories": [
      "map-makers"
    ],
    "maker_type": "Small Team",
    "project_stage": "established",
    "tags": [
      "No Account Required",
      "OSR Style"
    ],
    "features": [
      "Vector dungeon carving with automatic crosshatching and wall shadows",
      "Style presets including black-and-white, blueprint, and isometric views",
      "Multi-layer editing for multi-floor dungeons and secret areas",
      "Grid-aligned PNG, PDF, and VTT image exports",
      "Usable in the browser without creating an account"
    ],
    "systems": [
      "System-Agnostic"
    ],
    "description_source": "website"
  },
  {
    "slug": "watabou-generators",
    "name": "Watabou's Procgen Arcana",
    "tagline": "Suite of web procedural generators for fantasy cities, villages, regions, mansions, and dungeons.",
    "description": "Watabou's Procgen Arcana is a collection of browser-based procedural map generators created by Oleg Dolya. It includes Medieval Fantasy City Generator, Perilous Shores, One Page Dungeon, Village Generator, and Mansion layouts with vector and raster exports.",
    "url": "https://watabou.itch.io",
    "pricing_model": "Free",
    "price_note": "Free (Pay-What-You-Want on itch.io)",
    "platforms": [
      "Web"
    ],
    "categories": [
      "map-makers",
      "homebrew-generators"
    ],
    "maker_type": "Indie",
    "project_stage": "established",
    "tags": [
      "No Account Required",
      "Procedural"
    ],
    "features": [
      "Medieval Fantasy City Generator with walls, wards, rivers, and citadels",
      "One Page Dungeon generator with numbered room keys, traps, and notes",
      "Perilous Shores regional map generator and village/mansion floorplan tools",
      "Exports SVG, PNG, and JSON files for editing or VTT import",
      "Runs in the browser without an account"
    ],
    "systems": [
      "System-Agnostic"
    ],
    "description_source": "directory"
  },
  {
    "slug": "azgaar-map-generator",
    "name": "Azgaar's Fantasy Map Generator",
    "tagline": "Open-source browser world map generator simulating continents, climates, states, cultures, and routes.",
    "description": "Free web app that helps fantasy writers, game masters, and cartographers create and edit fantasy maps",
    "url": "https://azgaar.github.io/Fantasy-Map-Generator/",
    "pricing_model": "Open Source",
    "price_note": "Free and open source (MIT)",
    "platforms": [
      "Web"
    ],
    "categories": [
      "map-makers",
      "campaign-managers"
    ],
    "maker_type": "Open Source",
    "project_stage": "established",
    "tags": [
      "Open Source",
      "World Maps",
      "Procedural"
    ],
    "features": [
      "Generates worlds with heightmaps, biomes, rivers, states, and trade routes",
      "Links individual settlements directly to Watabou city map views",
      "Editors for heightmaps, borders, cultures, religions, and diplomacy",
      "Exports SVG, PNG, GeoJSON, and editable .map save files",
      "Open-source and runs locally in the browser"
    ],
    "systems": [
      "System-Agnostic"
    ],
    "description_source": "website"
  },
  {
    "slug": "dungeonfog",
    "name": "DungeonFog",
    "tagline": "Web battlemap editor with room-level GM notes, lighting, and a map-viewer mode.",
    "description": "Unleash creativity with DungeonFog - the ultimate TTRPG map-making tool. Design custom battle and world maps for Dungeons & Dragons, Pathfinder, Cthulhu, and more. Craft epic adventures now!",
    "url": "https://www.dungeonfog.com",
    "pricing_model": "Freemium",
    "price_note": "Free tier available; monthly subscription unlocks full props and commercial exports",
    "platforms": [
      "Web"
    ],
    "categories": [
      "map-makers",
      "campaign-managers",
      "vtt"
    ],
    "maker_type": "Small Team",
    "tags": [
      "Battlemaps",
      "GM Room Notes",
      "VTT Export"
    ],
    "features": [
      "Attaches GM room notes, traps, and secret door details to map areas",
      "Line-of-sight lighting and multi-level building layers",
      "Exports to Foundry VTT, Roll20, and printable gridded PDFs",
      "Built-in live map-viewer mode with fog-of-war reveals"
    ],
    "systems": [
      "System-Agnostic"
    ],
    "description_source": "website"
  },
  {
    "slug": "canvas-of-kings",
    "name": "Canvas of Kings",
    "tagline": "Desktop path-based map maker that procedurally populates buildings, trees, shadows, and weather.",
    "description": "Canvas of Kings is a minimalistic mapmaking tool that focuses on randomness and auto-generated elements on user-definable and interactive paths, plots and rooms.",
    "url": "https://store.steampowered.com/app/2498570/Canvas_of_Kings/",
    "pricing_model": "One-Time Purchase",
    "price_note": "~$19.99 one-time purchase on Steam",
    "platforms": [
      "Desktop"
    ],
    "categories": [
      "map-makers"
    ],
    "maker_type": "Indie",
    "tags": [
      "No Subscription",
      "Dynamic Lighting"
    ],
    "features": [
      "Path and plot tools automatically place trees, fences, houses, and stalls",
      "Adjustable day/night lighting, shadows, rain, snow, and fog layers",
      "Supports regional town layouts and top-down battlemaps",
      "Steam Workshop custom assets and image, video, and VTT exports"
    ],
    "systems": [
      "System-Agnostic"
    ],
    "description_source": "website"
  },
  {
    "slug": "worldographer",
    "name": "Worldographer",
    "tagline": "Desktop hex-crawl map editor linking world hexes to child regional, city, and dungeon maps.",
    "description": "Worldographer (successor to Hexographer) is a desktop cartography tool for hex-based wilderness campaigns. Users can generate continents, drill down from individual world hexes into child maps, attach per-hex GM notes, and run built-in settlement or dungeon generators.",
    "url": "https://worldographer.com",
    "pricing_model": "Freemium",
    "price_note": "Free edition available; one-time Pro licenses for World, City, and Battlemap suites",
    "platforms": [
      "Desktop"
    ],
    "categories": [
      "map-makers",
      "homebrew-generators"
    ],
    "maker_type": "Indie",
    "project_stage": "established",
    "tags": [
      "Hex-Crawl",
      "Works Offline",
      "World Maps"
    ],
    "features": [
      "Multi-level maps linking parent world hexes to child regional and settlement maps",
      "Built-in generators for settlements, shops, NPCs, and dungeons",
      "Per-hex GM notes and random encounter table attachments",
      "Includes classic and modern fantasy icon sets plus custom icon import"
    ],
    "systems": [
      "System-Agnostic"
    ],
    "description_source": "directory"
  },
  {
    "slug": "the-homebrewery",
    "name": "The Homebrewery",
    "tagline": "Open-source web Markdown editor for formatting D&D 5e sourcebook-style documents.",
    "description": "The Homebrewery is an open-source browser editor that renders Markdown into two-column D&D 5e book layouts. It includes preset snippets for statblocks, spell lists, and class tables, supports Google Drive sync, and prints to PDF.",
    "url": "https://homebrewery.naturalcrit.com",
    "pricing_model": "Open Source",
    "price_note": "Free and open source",
    "platforms": [
      "Web"
    ],
    "categories": [
      "homebrew-generators"
    ],
    "maker_type": "Open Source",
    "project_stage": "mature",
    "tags": [
      "Open Source",
      "Print Ready",
      "Homebrew"
    ],
    "features": [
      "Split-screen Markdown editor rendering 5e sourcebook page layouts",
      "Snippets for statblocks, spell lists, class tables, and page stains",
      "Google Drive sync, shareable read-only links, and PDF print export",
      "Customizable CSS themes for 5e book styles and user layouts"
    ],
    "systems": [
      "D&D 5e",
      "System-Agnostic"
    ],
    "description_source": "directory"
  },
  {
    "slug": "gm-binder",
    "name": "GM Binder",
    "tagline": "Web Markdown publishing tool for formatting, versioning, and sharing tabletop RPG homebrew.",
    "description": "GM Binder is a browser-based Markdown editor that formats homebrew subclasses, spells, and adventures in tabletop sourcebook styles. It adds document version snapshots, collections, custom CSS themes, and a browsable public library.",
    "url": "https://www.gmbinder.com",
    "pricing_model": "Freemium",
    "price_note": "Free core editor; optional Patreon adds themes and storage",
    "platforms": [
      "Web"
    ],
    "categories": [
      "homebrew-generators"
    ],
    "maker_type": "Small Team",
    "project_stage": "established",
    "tags": [
      "Print Ready",
      "Homebrew",
      "Community Gallery"
    ],
    "features": [
      "Split-pane Markdown editor with 5e sourcebook styling and snippets",
      "Document version snapshots and shareable collections",
      "Searchable public library of user-published subclasses and adventures",
      "PDF export and reusable custom CSS themes"
    ],
    "systems": [
      "D&D 5e",
      "System-Agnostic"
    ],
    "description_source": "directory"
  },
  {
    "slug": "donjon",
    "name": "Donjon",
    "tagline": "Web collection of random generators for D&D 5e dungeons, treasure, NPCs, shops, and calendars.",
    "description": "A collection of random generators for Dungeons & Dragons and other tabletop role-playing games",
    "url": "https://donjon.bin.sh",
    "pricing_model": "Free",
    "price_note": "Free; no account required",
    "platforms": [
      "Web"
    ],
    "categories": [
      "homebrew-generators",
      "encounter-builders",
      "map-makers"
    ],
    "maker_type": "Indie",
    "project_stage": "mature",
    "tags": [
      "No Account Required",
      "Procedural"
    ],
    "features": [
      "Random 5e dungeon generator producing maps with rooms, traps, doors, and treasure",
      "5e treasure hoard, magic item, encounter, and spell-list lookup tools",
      "Generators for taverns, NPCs, quest hooks, names, and fantasy calendars",
      "Runs in the browser without login or account setup"
    ],
    "systems": [
      "D&D 5e",
      "Pathfinder 1e",
      "System-Agnostic"
    ],
    "description_source": "website"
  },
  {
    "slug": "eigengraus-generator",
    "name": "Eigengrau's Generator",
    "tagline": "Open-source procedural web generator for fantasy towns, shops, factions, and linked NPCs.",
    "description": "A generator unlike any other, Eigengrau's Generator procedurally generates towns and NPCs, all in paragraphs suitable to read out to players.",
    "url": "https://eigengrausgenerator.com",
    "pricing_model": "Open Source",
    "price_note": "Free and open source",
    "platforms": [
      "Web"
    ],
    "categories": [
      "homebrew-generators",
      "campaign-managers"
    ],
    "maker_type": "Open Source",
    "project_stage": "established",
    "tags": [
      "Open Source",
      "Procedural"
    ],
    "features": [
      "Generates fantasy towns with districts, buildings, factions, and local rumors",
      "Populates taverns, smithies, and temples with priced menus and linked NPCs",
      "Outputs hyperlinked descriptive text for table reference",
      "Exports settlements to Markdown, HTML, or JSON"
    ],
    "systems": [
      "System-Agnostic"
    ],
    "description_source": "website"
  },
  {
    "slug": "kassoon-dnd",
    "name": "Kassoon D&D 5e Tools",
    "tagline": "Web collection of D&D 5e generators for towns, shops, NPCs, backstories, and encounters.",
    "description": "Kassoon D&D 5e Tools is a browser suite of 5e prep generators covering towns, shops with item prices, NPCs, character backstories, encounters, and loot tables.",
    "url": "https://www.kassoon.com/dnd/",
    "pricing_model": "Free",
    "price_note": "Free web tools; optional Patreon adds saving and exporting",
    "platforms": [
      "Web"
    ],
    "categories": [
      "homebrew-generators",
      "encounter-builders"
    ],
    "maker_type": "Indie",
    "project_stage": "established",
    "tags": [
      "No Account Required",
      "Procedural"
    ],
    "features": [
      "Town and magic shop generator with 5e item pricing",
      "Generators for NPCs, backstories, taverns, and quest hooks",
      "5e encounter calculator and monster loot rollers",
      "Browser-based tools usable without an account"
    ],
    "systems": [
      "D&D 5e"
    ],
    "description_source": "directory"
  },
  {
    "slug": "fantasy-name-generators",
    "name": "Fantasy Name Generators",
    "tagline": "Web directory of over 1,400 name and description generators for fantasy RPGs.",
    "description": "Fantasy Name Generators is a browser resource offering more than 1,400 generators for character names across fantasy ancestries and cultures, plus names for taverns, kingdoms, guilds, potions, spells, ships, and short descriptions.",
    "url": "https://www.fantasynamegenerators.com",
    "pricing_model": "Free",
    "price_note": "Free web resource",
    "platforms": [
      "Web"
    ],
    "categories": [
      "homebrew-generators"
    ],
    "maker_type": "Indie",
    "project_stage": "mature",
    "tags": [
      "No Account Required",
      "Procedural"
    ],
    "features": [
      "Over 1,400 name generators covering common RPG races and cultural styles",
      "Generators for taverns, kingdoms, guilds, potions, spells, and ships",
      "Description generators for towns, coats of arms, and prophecies",
      "Accessible in the browser without an account"
    ],
    "systems": [
      "System-Agnostic"
    ],
    "description_source": "directory"
  },
  {
    "slug": "hero-forge",
    "name": "Hero Forge",
    "tagline": "Browser 3D miniature customizer for physical prints, STL downloads, and VTT tokens.",
    "description": "Hero Forge is a web-based 3D character miniature editor allowing users to customize poses, facial expressions, armor layers, weapons, and colors. Finished models can be ordered as physical prints, downloaded as STLs, or exported as 2D/3D VTT tokens.",
    "url": "https://www.heroforge.com",
    "pricing_model": "Freemium",
    "price_note": "Free to design; pay per physical mini, STL download, or Pro portrait/token subscription",
    "platforms": [
      "Web"
    ],
    "categories": [
      "homebrew-generators",
      "character-sheets"
    ],
    "maker_type": "Studio",
    "project_stage": "mature",
    "tags": [
      "3D Minis",
      "VTT Tokens",
      "Print & Digital"
    ],
    "features": [
      "3D miniature editor with selectable weapons, outfits, species, and poses",
      "Color painting tools, lighting booth, and kitbashing on Pro plans",
      "Exports 3D digital minis to TaleSpire, Foundry, and Roll20",
      "Supports physical 3D-printed orders and STL downloads for home printing"
    ],
    "systems": [
      "System-Agnostic"
    ],
    "description_source": "directory"
  },
  {
    "slug": "token-stamp-2",
    "name": "Token Stamp 2",
    "tagline": "Client-side web tool for cropping portrait images into bordered circular VTT tokens.",
    "description": "RPG tool site with token app and dice roller",
    "url": "https://rolladvantage.com/tokenstamp/",
    "pricing_model": "Free",
    "price_note": "Free; no account required",
    "platforms": [
      "Web"
    ],
    "categories": [
      "homebrew-generators",
      "vtt"
    ],
    "maker_type": "Indie",
    "project_stage": "established",
    "tags": [
      "No Account Required",
      "VTT Tokens"
    ],
    "features": [
      "Crops uploaded images into transparent PNG tokens",
      "Includes selectable fantasy borders, rim colors, and frame textures",
      "Supports optional text labels and custom uploaded borders",
      "Runs client-side in the browser with no account required"
    ],
    "systems": [
      "System-Agnostic"
    ],
    "description_source": "website"
  },
  {
    "slug": "syrinscape",
    "name": "Syrinscape",
    "tagline": "Multi-platform tabletop soundboard with licensed soundsets for published D&D 5e modules.",
    "description": "Syrinscape is a revolutionary sound app providing epic sound effects and ambient music for all your favourite tabletop games. Try Syrinscape for FREE today.",
    "url": "https://syrinscape.com",
    "pricing_model": "Freemium",
    "price_note": "Free starter soundsets; SuperSyrin subscription or individual packs",
    "platforms": [
      "Web",
      "Desktop",
      "iOS",
      "Android"
    ],
    "categories": [
      "audio-ambience"
    ],
    "maker_type": "Small Team",
    "project_stage": "mature",
    "tags": [
      "Official 5e License",
      "One-Shot SFX",
      "Online & In-Person"
    ],
    "features": [
      "Licensed soundsets created for published D&D 5e adventure modules",
      "Mixes music, ambient tracks, and one-shot spell or weapon sound effects",
      "Web Player shares synchronized audio with remote players via link",
      "SoundSet Creator allows uploading and triggering custom audio files"
    ],
    "systems": [
      "System-Agnostic"
    ],
    "description_source": "website"
  },
  {
    "slug": "tabletop-audio",
    "name": "Tabletop Audio",
    "tagline": "Free web library of 10-minute ambient tracks and customizable soundboards for tabletop RPGs.",
    "description": "Original, 10 minute ambiences and music for Tabletop Role Playing Games.",
    "url": "https://tabletopaudio.com",
    "pricing_model": "Free",
    "price_note": "Free (Patreon supported)",
    "platforms": [
      "Web"
    ],
    "categories": [
      "audio-ambience"
    ],
    "maker_type": "Indie",
    "project_stage": "mature",
    "tags": [
      "No Account Required",
      "Free Tools",
      "Custom SoundPads"
    ],
    "features": [
      "Over 400 loopable 10-minute ambient tracks across fantasy, horror, and dungeon themes",
      "Interactive SoundPad mixer with individual sliders for music and sound effects",
      "Custom SoundPad builder supporting up to 40 selected sounds",
      "No account required; includes a broadcast link for remote players"
    ],
    "systems": [
      "System-Agnostic"
    ],
    "description_source": "website"
  },
  {
    "slug": "pocket-bard",
    "name": "Pocket Bard",
    "tagline": "Tabletop audio app with adaptive music intensity sliders and ambient weather overlays.",
    "description": "Pocket Bard is an interactive music and sound app for tabletop role-playing games. Each scene is a complete adaptive audio system with music states, a patented intensity slider, layered ambience, and one-shot sound effects — all controlled by the GM in real time.",
    "url": "https://www.pocketbard.app",
    "pricing_model": "Freemium",
    "price_note": "Free fantasy starter set; paid expansion packs or subscription",
    "platforms": [
      "iOS",
      "Android",
      "Desktop"
    ],
    "categories": [
      "audio-ambience"
    ],
    "maker_type": "Small Team",
    "tags": [
      "Adaptive Music",
      "Mobile"
    ],
    "features": [
      "Intensity slider crossfades between exploration and combat music tracks",
      "One-tap Victory/Defeat stingers and weather ambience toggles",
      "Scene-based interface designed for mobile and tablet control",
      "Includes fantasy, tavern, dungeon, and boss-battle soundscapes"
    ],
    "systems": [
      "System-Agnostic"
    ],
    "description_source": "website"
  },
  {
    "slug": "kenku-fm",
    "name": "Kenku FM",
    "tagline": "Desktop audio player and soundboard built to stream local files and web audio into Discord.",
    "description": "Online tabletop audio sharing for Discord",
    "url": "https://www.kenku.fm",
    "pricing_model": "Free",
    "price_note": "Pay-What-You-Want (free download)",
    "platforms": [
      "Desktop",
      "Discord"
    ],
    "categories": [
      "audio-ambience"
    ],
    "maker_type": "Small Team",
    "project_stage": "established",
    "tags": [
      "Discord Ready",
      "No Subscription",
      "Soundboard"
    ],
    "features": [
      "Streams stereo music and ambience into Discord voice channels via a bot token",
      "Manages local audio playlists alongside looping SFX soundboards",
      "Built-in browser captures audio from Tabletop Audio, Spotify, or YouTube",
      "Supports Stream Deck hardware hotkeys"
    ],
    "systems": [
      "System-Agnostic"
    ],
    "description_source": "website"
  },
  {
    "slug": "monument-studios",
    "name": "Monument Studios",
    "tagline": "Tabletop RPG orchestral music albums and the Fantasy+ live ambient mixer app.",
    "description": "Monument Studios sells orchestral fantasy music and ambient audio packs as downloadable DRM-free MP3s and through its Fantasy+ web and mobile mixer app. Licensing options are available for streamed actual-play games.",
    "url": "https://www.monumentstudios.net",
    "pricing_model": "One-Time Purchase",
    "price_note": "Buy albums individually or subscribe to the Fantasy+ app library",
    "platforms": [
      "Web",
      "Desktop",
      "iOS",
      "Android"
    ],
    "categories": [
      "audio-ambience"
    ],
    "maker_type": "Small Team",
    "project_stage": "established",
    "tags": [
      "Own Your Tracks",
      "Soundboard"
    ],
    "features": [
      "Orchestral fantasy combat, boss, and exploration tracks",
      "Fantasy+ web and mobile player layers ambient loops and music",
      "DRM-free downloads usable in Foundry VTT or Kenku FM",
      "Offers licensing options for streamed actual-play campaigns"
    ],
    "systems": [
      "System-Agnostic"
    ],
    "description_source": "directory"
  },
  {
    "slug": "avrae",
    "name": "Avrae",
    "tagline": "Official Discord bot for D&D 5e dice rolls, character sheet sync, and in-chat combat tracking.",
    "description": "Avrae is a Discord bot designed to streamline playing D&D over Discord. Featuring advanced dice, SRD and character sheet integration, and initiative tracking, you'll never need another D&D bot.",
    "url": "https://avrae.io",
    "pricing_model": "Free",
    "price_note": "Free Discord bot (reads owned D&D Beyond content when linked)",
    "platforms": [
      "Discord",
      "Web"
    ],
    "categories": [
      "rules-utilities",
      "combat-trackers",
      "character-sheets"
    ],
    "maker_type": "Studio",
    "project_stage": "mature",
    "tags": [
      "Discord Ready",
      "Official 5e License",
      "Play-by-Post"
    ],
    "features": [
      "Syncs character sheets from D&D Beyond, DiceCloud, and Google Sheets",
      "Runs combat initiative with HP, spell slot, and concentration tracking",
      "Supports community aliases and snippets for automating abilities",
      "Inline commands for spell, monster, item, and rule lookups"
    ],
    "systems": [
      "D&D 5e",
      "D&D 2024"
    ],
    "description_source": "website"
  },
  {
    "slug": "beyond20",
    "name": "Beyond20",
    "tagline": "Open-source browser extension that sends D&D Beyond rolls into Roll20, Foundry VTT, and Discord.",
    "description": "Integrating D&D Beyond seamlessly with Virtual Tabletops",
    "url": "https://beyond20.here-for-more.info",
    "pricing_model": "Open Source",
    "price_note": "Free and open source",
    "platforms": [
      "Browser Extension"
    ],
    "categories": [
      "rules-utilities",
      "vtt"
    ],
    "maker_type": "Open Source",
    "project_stage": "established",
    "tags": [
      "Open Source",
      "D&D Beyond Sync",
      "Browser Extension"
    ],
    "features": [
      "Sends rolls from D&D Beyond to Roll20, Foundry VTT, and Discord",
      "Syncs character HP and monster statblock rolls",
      "Configurable whisper-to-DM, critical hit math, and advantage toggles",
      "Open-source extension for Chrome and Firefox"
    ],
    "systems": [
      "D&D 5e",
      "D&D 2024"
    ],
    "description_source": "website"
  },
  {
    "slug": "dddice",
    "name": "dddice",
    "tagline": "3D digital dice roller with shared rooms, VTT browser extensions, Discord support, and OBS overlays.",
    "description": "Roll 3D dice for tabletop roleplaying games live in your browser. Invite friends to roll live or connect with tools such as Roll20, Foundry VTT, and D&D Beyond to bring your dice collection everywhere.",
    "url": "https://dddice.com",
    "pricing_model": "Freemium",
    "price_note": "Free core roller and rooms; paid creator dice sets and pro themes",
    "platforms": [
      "Web",
      "Browser Extension",
      "Discord"
    ],
    "categories": [
      "rules-utilities"
    ],
    "maker_type": "Small Team",
    "project_stage": "established",
    "tags": [
      "3D Dice",
      "D&D Beyond Sync",
      "Stream Overlays"
    ],
    "features": [
      "Shared real-time 3D dice rooms synced across party members",
      "Integrates with D&D Beyond, Foundry VTT, Owlbear Rodeo, and Roll20",
      "Catalog of custom dice skins and themes",
      "Transparent OBS overlay output for Twitch and YouTube streams"
    ],
    "systems": [
      "System-Agnostic",
      "D&D 5e"
    ],
    "description_source": "website"
  },
  {
    "slug": "open5e",
    "name": "Open5e",
    "tagline": "Open-source searchable D&D 5e SRD and third-party OGL rules database with a public REST API.",
    "description": "Free and open-source library of 5e rules, monsters, spells, etc. Powered by the Open5e API",
    "url": "https://open5e.com",
    "pricing_model": "Open Source",
    "price_note": "Free and open source",
    "platforms": [
      "Web"
    ],
    "categories": [
      "rules-utilities",
      "encounter-builders"
    ],
    "maker_type": "Open Source",
    "project_stage": "established",
    "tags": [
      "Open Source",
      "Developer API",
      "No Account Required"
    ],
    "features": [
      "Searchable reference for 5e SRD monsters, spells, items, and rules",
      "Includes open-licensed entries from Tome of Beasts and Creature Codex",
      "Public JSON REST API for tabletop app developers",
      "Printable reference pages requiring no account"
    ],
    "systems": [
      "D&D 5e",
      "D&D 2024"
    ],
    "description_source": "website"
  },
  {
    "slug": "spellcards-app",
    "name": "Spellcards.app",
    "tagline": "Web utility for creating and printing poker- or tarot-sized D&D 5e spell, item, and monster cards.",
    "description": "Generate free printable reference cards for D&D 5e (2024) spells, monsters, and magic items. Export as PDFs and add homebrew cards via Google Sheets.",
    "url": "https://spellcards.app",
    "pricing_model": "Free",
    "price_note": "Free web tool",
    "platforms": [
      "Web"
    ],
    "categories": [
      "rules-utilities",
      "homebrew-generators"
    ],
    "maker_type": "Indie",
    "tags": [
      "Print Ready",
      "No Account Required",
      "In-Person Table"
    ],
    "features": [
      "Generates printable poker- or tarot-sized cards for spells, items, and monsters",
      "Selectable card colors, icons, and back designs by class or school",
      "Accepts custom homebrew entries alongside SRD presets",
      "Exports front-and-back PDF sheets for home printing"
    ],
    "systems": [
      "D&D 5e"
    ],
    "description_source": "website"
  },
  {
    "slug": "5etools",
    "name": "5e.tools",
    "tagline": "Open-source web D&D 5e and 2024 reference with multi-filter tables, DM screen, and JSON homebrew loader.",
    "description": "5e.tools is an open-source browser reference suite for D&D 5e and 2024 rules. It provides filterable tables for spells, feats, items, and monsters, a customizable multi-panel DM screen, an encounter calculator, an initiative tracker, and local JSON homebrew loading.",
    "url": "https://5e.tools",
    "pricing_model": "Open Source",
    "price_note": "Free and open source",
    "platforms": [
      "Web"
    ],
    "categories": [
      "rules-utilities",
      "encounter-builders",
      "combat-trackers"
    ],
    "maker_type": "Open Source",
    "project_stage": "mature",
    "tags": [
      "Open Source",
      "Homebrew"
    ],
    "features": [
      "Multi-facet filtering across spells, monsters, conditions, and items",
      "Customizable multi-panel DM screen with an initiative tracker",
      "Built-in CR calculator, loot tables, and encounter builder",
      "Loads custom JSON homebrew files locally in the browser"
    ],
    "systems": [
      "D&D 5e",
      "D&D 2024"
    ],
    "description_source": "directory"
  },
  {
    "slug": "openfray",
    "name": "OpenFray",
    "tagline": "Open-source web combat tracker for 2014 and 2024 5e with bundled effects, group saves, and a player view.",
    "description": "OpenFray is a free, open-source combat console for DnD 5e — the combat tracker and initiative tracker that holds the whole fight: creature resources, conditions, concentration, group saves, and honest dice. Compatible with 5.5e and 5e.",
    "url": "https://openfray.app",
    "pricing_model": "Open Source",
    "price_note": "Free and open source (AGPL-3.0)",
    "platforms": [
      "Web",
      "Browser Extension"
    ],
    "categories": [
      "combat-trackers",
      "encounter-builders",
      "rules-utilities"
    ],
    "maker_type": "Open Source",
    "tags": [
      "Open Source",
      "D&D 2024",
      "No Account Required"
    ],
    "features": [
      "Includes D&D 5e (2014), 5.5e (2024) SRD, and Kobold Press bestiaries",
      "Tracks bundled spell effects (such as Bless) and stacking Exhaustion levels",
      "Rolls group saving throws applying resistances and immunities across selected creatures",
      "Shareable player view with GM visibility controls and private Markdown notes",
      "Companion browser extension imports monster statblocks from D&D Beyond"
    ],
    "systems": [
      "D&D 5e",
      "D&D 2024"
    ],
    "description_source": "website"
  },
  {
    "slug": "dm-helper",
    "name": "DM Helper",
    "tagline": "Offline desktop DM screen and dual-window VTT with combat tracking, fog of war, and campaign trees.",
    "description": "DM Helper is a free desktop application for Windows, macOS, and Linux intended for in-person TV tables or streamed sessions. It uses two windows: a GM control window for initiative, campaign trees, and bestiaries, and a player display for static or animated maps, fog of war, and AoE templates.",
    "url": "https://www.dm-helper.com",
    "pricing_model": "Free",
    "price_note": "Free / Pay-What-You-Want on itch.io",
    "platforms": [
      "Desktop"
    ],
    "categories": [
      "combat-trackers",
      "vtt",
      "campaign-managers"
    ],
    "maker_type": "Indie",
    "tags": [
      "Works Offline",
      "In-Person TV Table",
      "D&D Beyond Sync"
    ],
    "features": [
      "Dual-window DM control panel and Player Display for TVs or streams",
      "Initiative tracker with HP, movement, and AoE spell templates",
      "Static and animated battlemap viewer with configurable grid and fog of war",
      "Tree-based campaign organizer for adventures, encounters, NPCs, and maps",
      "Supports D&D Beyond character import and Syrinscape Online integration"
    ],
    "systems": [
      "D&D 5e",
      "System-Agnostic"
    ],
    "description_source": "directory"
  },
  {
    "slug": "casual20",
    "name": "Casual20",
    "tagline": "Web DM tool combining an initiative tracker, encounter builder, monster editor, and SRD reference.",
    "description": "Your D&D initiative tracker tool",
    "url": "https://casual20.com",
    "pricing_model": "Freemium",
    "price_note": "Free core tracker and compendium; optional supporter perks",
    "platforms": [
      "Web"
    ],
    "categories": [
      "combat-trackers",
      "encounter-builders",
      "rules-utilities"
    ],
    "maker_type": "Indie",
    "tags": [
      "Homebrew",
      "Player View"
    ],
    "features": [
      "Web initiative and combat encounter tracker",
      "The Forge editor for creating custom homebrew monsters and saved encounters",
      "Searchable SRD compendium for monsters, spells, and magic items",
      "Player-facing view for sharing combat turn order"
    ],
    "systems": [
      "D&D 5e"
    ],
    "description_source": "website"
  },
  {
    "slug": "battlesim",
    "name": "BattleSim",
    "tagline": "Open-source Monte Carlo combat simulator for testing D&D 5e encounter difficulty.",
    "description": "BattleSim is an open-source web tool by Trekiros that simulates repeated rounds of 5e combat between a configured party and monster roster. Users can adjust tactical assumptions and variance sliders to inspect expected fight length, HP loss, and defeat rates.",
    "url": "https://battlesim-zeta.vercel.app",
    "pricing_model": "Open Source",
    "price_note": "Free and open source; no account required",
    "platforms": [
      "Web"
    ],
    "categories": [
      "encounter-builders",
      "combat-trackers"
    ],
    "maker_type": "Open Source",
    "tags": [
      "Open Source",
      "No Account Required",
      "Encounter Math"
    ],
    "features": [
      "Simulates multi-round 5e combat outcomes rather than relying solely on CR math",
      "Models custom party compositions, classes, levels, and basic combat tactics",
      "Estimates fight duration, damage taken, and resource usage",
      "Variance sliders display outcome spread across simulated runs"
    ],
    "systems": [
      "D&D 5e"
    ],
    "description_source": "directory"
  },
  {
    "slug": "bestiary-builder",
    "name": "Bestiary Builder",
    "tagline": "Open-source 5e monster statblock editor with Avrae YAML automation editing and testing.",
    "description": "Bestiary Builder is an MPL-2.0 open-source web app for creating and sharing custom D&D 5e monster statblocks and bestiaries. It includes a YAML automation editor and in-browser tester for exporting creatures to the Avrae Discord bot.",
    "url": "https://bestiarybuilder.com",
    "pricing_model": "Open Source",
    "price_note": "Free and open source (MPL-2.0); optional Patreon support",
    "platforms": [
      "Web",
      "Discord"
    ],
    "categories": [
      "encounter-builders",
      "homebrew-generators",
      "rules-utilities"
    ],
    "maker_type": "Open Source",
    "tags": [
      "Open Source",
      "Avrae Sync",
      "Bestiaries"
    ],
    "features": [
      "Form-based 5e monster statblock editor grouped into shareable bestiaries",
      "Built-in Avrae YAML automation editor with in-browser testing",
      "Exports directly to Avrae Discord bot commands and JSON",
      "Imports and edits existing 5e.tools JSON creature files"
    ],
    "systems": [
      "D&D 5e"
    ],
    "description_source": "directory"
  },
  {
    "slug": "giffyglyphs-monster-maker",
    "name": "Giffyglyph's Monster Maker",
    "tagline": "Web 5e monster builder using combat levels, ranks, and tactical roles from Darker Dungeons.",
    "description": "Create new monsters for your D&D 5e games with Giffyglyph's Monster Maker",
    "url": "https://giffyglyph.com/monstermaker/app/",
    "pricing_model": "Free",
    "price_note": "Free web app (Patreon / Ko-fi supported)",
    "platforms": [
      "Web"
    ],
    "categories": [
      "encounter-builders",
      "homebrew-generators"
    ],
    "maker_type": "Indie",
    "project_stage": "established",
    "tags": [
      "No Account Required",
      "Boss Design",
      "Homebrew"
    ],
    "features": [
      "Builds creatures by rank: Minions, Grunts, Elites, and Solo Paragons",
      "Scales HP, attack bonuses, save DCs, and damage by combat level",
      "Supports tactical roles (Striker, Controller, Lurker, Supporter, Skirmisher, Defender)",
      "Exports statblock cards, Markdown, and Foundry VTT-compatible data"
    ],
    "systems": [
      "D&D 5e"
    ],
    "description_source": "website"
  },
  {
    "slug": "borealis",
    "name": "Borealis",
    "tagline": "Open-source offline character builder for 2014 and 2024 D&D 5e built with Rust and Tauri.",
    "description": "Borealis is a free, open-source character builder for fifth-edition tabletop RPGs. 2014 and 2024 rules, printable sheets, content import. macOS, Windows, Linux, iPhone and Android. Everything stays on your device.",
    "url": "https://borealisbuilder.com",
    "pricing_model": "Open Source",
    "price_note": "Free and open source on GitHub",
    "platforms": [
      "Desktop",
      "iOS",
      "Android"
    ],
    "categories": [
      "character-sheets"
    ],
    "maker_type": "Open Source",
    "tags": [
      "Open Source",
      "D&D 2024",
      "Works Offline"
    ],
    "features": [
      "Supports both 2014 5e and 2024 rules including Weapon Masteries",
      "Runs locally on Windows, macOS, Linux, iOS, and Android without an account",
      "Multiclass spellbook and spell-slot management with house-rule toggles",
      "Imports Aurora Builder XML packs and .dnd5e character files",
      "Exports color or printer-friendly PDF character sheets and spell cards"
    ],
    "systems": [
      "D&D 5e",
      "D&D 2024"
    ],
    "description_source": "website"
  },
  {
    "slug": "dungeon-masters-vault",
    "name": "Dungeon Master's Vault",
    "tagline": "Open-source web 5e character builder with .orcbrew homebrew pack imports and printable sheets.",
    "description": "Dungeons & Dragons 5th Edition (D&D 5e) character builder/generator and digital character sheet far beyond any other in the multiverse.",
    "url": "https://www.dungeonmastersvault.com",
    "pricing_model": "Open Source",
    "price_note": "Free and open source; optional Patreon adds export styles and offline builds",
    "platforms": [
      "Web"
    ],
    "categories": [
      "character-sheets",
      "homebrew-generators"
    ],
    "maker_type": "Open Source",
    "project_stage": "established",
    "tags": [
      "Open Source",
      "Homebrew",
      "Print Ready"
    ],
    "features": [
      "Step-by-step 5e character creation with automatic modifier calculations",
      "Custom homebrew editor with shareable .orcbrew content packs",
      "Interactive sheet with short/long rest, spell slot, and inventory tracking",
      "Generates printable character sheets, spellbook lists, and item cards",
      "Supports digital dice integrations including dddice"
    ],
    "systems": [
      "D&D 5e"
    ],
    "description_source": "website"
  },
  {
    "slug": "adventurers-codex",
    "name": "Adventurer's Codex",
    "tagline": "Open-source web 5e character sheet and GM party dashboard.",
    "description": "Adventurer's Codex is a GPLv3 web and Android tool for managing D&D 5e character sheets without a full virtual tabletop. Players track skills, spells, equipment, and resources while GMs view a party dashboard with player HP, AC, passive stats, and encounters.",
    "url": "https://adventurerscodex.com",
    "pricing_model": "Open Source",
    "price_note": "Free and open source (GPLv3)",
    "platforms": [
      "Web",
      "Android"
    ],
    "categories": [
      "character-sheets",
      "campaign-managers",
      "combat-trackers"
    ],
    "maker_type": "Open Source",
    "tags": [
      "Open Source",
      "Party Dashboard",
      "In-Person Table"
    ],
    "features": [
      "Web character sheets integrated with D&D 5e SRD spells and items",
      "GM Party Dashboard displaying player HP, AC, and passive stats",
      "Encounter manager, initiative list, and session notes",
      "Tracks encumbrance, currency, spell preparation, and class resources",
      "Open-source under GPLv3"
    ],
    "systems": [
      "D&D 5e"
    ],
    "description_source": "directory"
  },
  {
    "slug": "reroll",
    "name": "Reroll",
    "tagline": "16-bit pixel-art character avatar editor paired with a web and mobile D&D 5e sheet.",
    "description": "Reroll is a visual character sheet app that allows you to create and customize your characters in pixel art.",
    "url": "https://reroll.co",
    "pricing_model": "Freemium",
    "price_note": "Free demo tier; one-time purchase (~$10–$15) unlocks full art and unlimited slots",
    "platforms": [
      "Web",
      "iOS",
      "Android"
    ],
    "categories": [
      "character-sheets",
      "homebrew-generators"
    ],
    "maker_type": "Small Team",
    "tags": [
      "Pixel Art",
      "Mobile",
      "No Subscription"
    ],
    "features": [
      "16-bit pixel-art builder with armor, weapons, pets, and mini bases",
      "Supports core 5e ancestries plus lineages such as Tabaxi, Aasimar, and Genasi",
      "Custom homebrew weapon and gear entries with pixel-art sprites",
      "5e character sheet synced across web, iOS, and Android"
    ],
    "systems": [
      "D&D 5e"
    ],
    "description_source": "website"
  },
  {
    "slug": "character-sheet-online",
    "name": "Character Sheet Online",
    "tagline": "Web digital character sheets with custom template editing and GM synchronization.",
    "description": "Next-Generation VTT for Online or Real Tabletop Games. Create Custom Mobile-friendly Character Sheets, Edit them in Real Time and Share them with your Friends to Play your Games",
    "url": "https://charactersheetonline.com",
    "pricing_model": "Freemium",
    "price_note": "Free starter tier; paid subscriptions increase active campaigns and custom templates",
    "platforms": [
      "Web"
    ],
    "categories": [
      "character-sheets",
      "vtt"
    ],
    "maker_type": "Indie",
    "tags": [
      "Homebrew",
      "Mobile",
      "Live Sync"
    ],
    "features": [
      "Includes D&D 5e sheets and a drag-and-drop custom template editor",
      "Syncs character sheets with GM campaign dashboards in real time",
      "Integrated dice roller with custom formulas and roll history",
      "Browser interface usable on phones, tablets, and desktops"
    ],
    "systems": [
      "Multi-System",
      "D&D 5e"
    ],
    "description_source": "website"
  },
  {
    "slug": "planarally",
    "name": "PlanarAlly",
    "tagline": "Open-source self-hosted virtual tabletop with line-of-sight lighting, multi-floor layers, and fog.",
    "description": "PlanarAlly is an open-source virtual tabletop designed to be self-hosted locally or via Docker. It supports tactical map play in a browser with dynamic vision, multi-floor switching, infinite canvases, asset folders, and initiative tracking.",
    "url": "https://www.planarally.io",
    "pricing_model": "Open Source",
    "price_note": "Free and open source",
    "platforms": [
      "Web",
      "Desktop"
    ],
    "categories": [
      "vtt",
      "combat-trackers"
    ],
    "maker_type": "Open Source",
    "tags": [
      "Open Source",
      "Self-Hosted",
      "Dynamic Lighting"
    ],
    "features": [
      "Line-of-sight lighting, per-token vision, and fog of war",
      "Multi-floor level switching for multi-story buildings and dungeons",
      "Infinite battlemap canvas with folder-based token and asset management",
      "Initiative tracker with status effects, dice roller, and campaign notes",
      "Self-hostable locally for LAN/TV tables or online via Docker"
    ],
    "systems": [
      "System-Agnostic"
    ],
    "description_source": "directory"
  },
  {
    "slug": "lets-role",
    "name": "Let's Role",
    "tagline": "Browser virtual tabletop with an LGPL open-source engine, visual system builder, lighting, and 3D dice.",
    "description": "Play any of your favourite TableTop RPGs directly in your browser, using pictures, pdfs, music, sfx and video.",
    "url": "https://lets-role.com",
    "pricing_model": "Freemium",
    "price_note": "Free core VTT; optional Play Passes add storage and cosmetic items",
    "platforms": [
      "Web",
      "iOS",
      "Android"
    ],
    "categories": [
      "vtt",
      "character-sheets",
      "audio-ambience"
    ],
    "maker_type": "Small Team",
    "project_stage": "established",
    "tags": [
      "Open Source Engine",
      "3D Dice"
    ],
    "features": [
      "Includes dynamic lighting and fog of war on the free tier",
      "LGPL open-source core engine and visual custom System Builder",
      "Interactive character sheets, quickbars, and shared journals",
      "YouTube/ambient music player and customizable 3D dice skins",
      "iOS and Android companion apps for viewing character sheets"
    ],
    "systems": [
      "Multi-System",
      "D&D 5e",
      "Pathfinder 2e",
      "Call of Cthulhu"
    ],
    "description_source": "website"
  },
  {
    "slug": "questline-vtt",
    "name": "Questline VTT",
    "tagline": "Browser virtual tabletop supporting live sessions and asynchronous play-by-post games.",
    "description": "Questline is a virtual tabletop (VTT) for playing TTRPGs online, live or play-by-post. Free for players; GM accounts $5/month after a free 30-day trial.",
    "url": "https://questlinevtt.com",
    "pricing_model": "Subscription",
    "price_note": "$5/month for GMs (30-day free trial); players join free",
    "platforms": [
      "Web"
    ],
    "categories": [
      "vtt",
      "character-sheets",
      "campaign-managers"
    ],
    "maker_type": "Indie",
    "tags": [
      "Play-by-Post",
      "Mobile",
      "No-Code Sheets"
    ],
    "features": [
      "Supports live tactical sessions and asynchronous play-by-post channels",
      "No-code Game Type Editor supporting D&D 5e and 40+ RPG systems",
      "Responsive web layout for phones, tablets, and desktops",
      "Includes battlemaps, fog of war, 3D dice, campaign journals, and audio scenes",
      "Community Asset Depot for buying and selling maps and tokens"
    ],
    "systems": [
      "Multi-System",
      "D&D 5e",
      "Pathfinder 2e"
    ],
    "description_source": "website"
  },
  {
    "slug": "harpy",
    "name": "Harpy",
    "tagline": "Web tabletop platform combining a campaign wiki, play-by-post chat rooms, and a browser VTT.",
    "description": "Harpy is an indie tabletop role-playing platform designed to support every way people play and create. From virtual tabletops and play-by-post to theater of the mind, it also offers creation tools for designers and publishers, and a campaign manager for game masters.",
    "url": "https://harpy.gg",
    "pricing_model": "Freemium",
    "price_note": "Free tier available; paid plans $2–$11/month",
    "platforms": [
      "Web"
    ],
    "categories": [
      "vtt",
      "campaign-managers"
    ],
    "maker_type": "Indie",
    "tags": [
      "Play-by-Post",
      "D&D Beyond Sync"
    ],
    "features": [
      "The Codex wiki stores lore, NPCs, chapters, and worldbuilding entries",
      "Separate In-Character and Out-of-Character chat rooms with turn tracking",
      "Browser VTT supporting static or animated maps, tokens, and fog of war",
      "Integrates with Hero Forge minis and Beyond20 for D&D Beyond rolls",
      "Exports completed play-by-post campaigns to PDF on paid plans"
    ],
    "systems": [
      "System-Agnostic"
    ],
    "description_source": "website"
  },
  {
    "slug": "dynamic-dungeons",
    "name": "Dynamic Dungeons",
    "tagline": "Dual-screen animated battlemap player and map library for in-person TV gaming tables.",
    "description": "Dynamic Dungeons creates animated battle maps and digital tools for Dungeons & Dragons and other tabletop role-playing games. Our collection of immersive fantasy environments helps Dungeon Masters bring their adventures to life on TV screens and digital tabletop displays.",
    "url": "https://dynamicdungeons.com",
    "pricing_model": "One-Time Purchase",
    "price_note": "~$29.99 one-time Editor app on Steam; optional Patreon for 600+ animated maps",
    "platforms": [
      "Desktop"
    ],
    "categories": [
      "vtt",
      "map-makers",
      "audio-ambience"
    ],
    "maker_type": "Small Team",
    "project_stage": "established",
    "tags": [
      "In-Person TV Table",
      "Animated Maps",
      "Works Offline"
    ],
    "features": [
      "Dual-monitor DM control view with private GM-only zoom and session notes",
      "Plays looping animated video battlemaps with ambient audio",
      "Configurable square/hex grid overlays, particle effects, and fog-of-war brush",
      "Storyline playlists link encounters, handouts, and scene transitions",
      "Optional Patreon subscription provides over 600 animated fantasy maps"
    ],
    "systems": [
      "System-Agnostic"
    ],
    "description_source": "website"
  },
  {
    "slug": "mirrorscape",
    "name": "Mirrorscape",
    "tagline": "3D and augmented-reality virtual tabletop using licensed Dwarven Forge and Hero Forge terrain.",
    "description": "Bring your tabletop games to life with immersive 3D augmented reality.",
    "url": "https://www.mirrorscape.com",
    "pricing_model": "Freemium",
    "price_note": "Free app and starter set; digital 3D terrain and mini packs sold individually",
    "platforms": [
      "iOS",
      "Android",
      "Desktop"
    ],
    "categories": [
      "vtt",
      "map-makers"
    ],
    "maker_type": "Small Team",
    "tags": [
      "3D Tabletop",
      "Augmented Reality",
      "Hero Forge Sync"
    ],
    "features": [
      "Augmented Reality mode projects 3D dungeons onto physical tables",
      "Officially licensed digital pieces from Dwarven Forge, Reaper, Fat Dragon, and Hero Forge",
      "Snapping 3D map builder with dynamic lighting and fog of war",
      "Cross-platform multiplayer across mobile, tablet, and Steam PC/Mac",
      "GMs share purchased 3D maps and minis with players during sessions"
    ],
    "systems": [
      "System-Agnostic"
    ],
    "description_source": "website"
  },
  {
    "slug": "campaign-logger",
    "name": "Campaign Logger",
    "tagline": "Web GM session log and campaign organizer using @tags for automatic cross-linking.",
    "description": "The session logging and campaign management tool for role-playing games.",
    "url": "https://www.campaign-logger.com",
    "pricing_model": "Freemium",
    "price_note": "Free starter tier; unlimited plans $5/month or $48/year",
    "platforms": [
      "Web"
    ],
    "categories": [
      "campaign-managers",
      "homebrew-generators"
    ],
    "maker_type": "Small Team",
    "project_stage": "established",
    "tags": [
      "Auto-Linking",
      "Session Logs"
    ],
    "features": [
      "@tag syntax automatically links and indexes NPCs, places, and plot threads",
      "Separates chronological session Logs from structured campaign wiki Pages",
      "Includes prompt and encounter generators plus custom JSON generator support",
      "Exports plain-text and JSON backups"
    ],
    "systems": [
      "System-Agnostic"
    ],
    "description_source": "website"
  },
  {
    "slug": "chronica",
    "name": "Chronica",
    "tagline": "Web campaign manager for quest logs, party inventory, NPC codices, family trees, and pinned maps.",
    "description": "Chronica is an RPG tabletop campaign management site. Privately track all campaign data such as quests, maps, NPCs, shop inventories, kingdom-building and more, in one central online hub for your party.",
    "url": "https://chronica.ventures",
    "pricing_model": "Freemium",
    "price_note": "Free tier (up to 8 players); paid campaign tiers $3–$8/month",
    "platforms": [
      "Web"
    ],
    "categories": [
      "campaign-managers"
    ],
    "maker_type": "Small Team",
    "tags": [
      "Player Sharing",
      "Party Inventory",
      "Interactive Maps"
    ],
    "features": [
      "Shared quest logs, NPC and player codices, and family tree charts",
      "Interactive world and region maps with clickable lore pins",
      "Party inventory, currency tracking, and campaign shop tools",
      "Custom campaign calendars, timelines, and kingdom trackers",
      "Multi-GM collaboration and private GM notes on paid tiers"
    ],
    "systems": [
      "System-Agnostic"
    ],
    "description_source": "website"
  },
  {
    "slug": "fantasy-calendar",
    "name": "Fantasy Calendar",
    "tagline": "Open-source web calendar engine for custom fantasy months, multiple moons, weather, and Discord sync.",
    "description": "Level up your narrative - Track time in your homebrew or pre-made campaign world with the Internet's best fantasy world calendaring tool!",
    "url": "https://fantasy-calendar.com",
    "pricing_model": "Freemium",
    "price_note": "Open-source core with free tier; supporter subscription $2.49/month ($24.99/year)",
    "platforms": [
      "Web",
      "Discord"
    ],
    "categories": [
      "campaign-managers",
      "rules-utilities"
    ],
    "maker_type": "Open Source",
    "project_stage": "established",
    "tags": [
      "Open Source",
      "Worldbuilding",
      "Discord Ready"
    ],
    "features": [
      "Builds custom calendars with user-defined eras, intercalary days, and multiple moons",
      "Seasonal weather simulation and recurring campaign event tracking",
      "Links parent and child regional calendars to advance time together",
      "Discord bot integration and embeddable widgets for campaign wikis",
      "Player sharing with private GM-only event visibility controls"
    ],
    "systems": [
      "System-Agnostic"
    ],
    "description_source": "website"
  },
  {
    "slug": "chronos-builder",
    "name": "Chronos Builder",
    "tagline": "Desktop 3D procedural battlemap maker with genre theme-switching and VTT wall exports.",
    "description": "Chronos Builder is the ultimate tool for creating tabletop role-playing game maps.",
    "url": "https://chronosbuilder.com",
    "pricing_model": "One-Time Purchase",
    "price_note": "~$19.99–$29.99 one-time purchase on Steam; optional DLC packs",
    "platforms": [
      "Desktop"
    ],
    "categories": [
      "map-makers"
    ],
    "maker_type": "Small Team",
    "tags": [
      "3D Engine",
      "VTT Lighting Export",
      "Procedural"
    ],
    "features": [
      "Procedural room builder populates walls, furniture, and props from drawn grids",
      "Switches map themes across Medieval Fantasy, Eastern, Victorian, and Sci-Fi sets",
      "Terrain sculpting, water carving, weather, and dynamic light sources",
      "Exports walls and lighting to Foundry VTT, Roll20, and Fantasy Grounds",
      "Outputs static images, video files, and printable PDFs"
    ],
    "systems": [
      "System-Agnostic"
    ],
    "description_source": "website"
  },
  {
    "slug": "dungen",
    "name": "DunGen",
    "tagline": "Web procedural dungeon and cave map generator with themed room furnishings and VTT exports.",
    "description": "DunGen is a free and high resolution random dungeon generator for Tabletop RPGs",
    "url": "https://dungen.app",
    "pricing_model": "Freemium",
    "price_note": "Free map generation; Patreon unlocks automated VTT walls and higher-resolution exports",
    "platforms": [
      "Web"
    ],
    "categories": [
      "map-makers",
      "homebrew-generators"
    ],
    "maker_type": "Indie",
    "tags": [
      "Procedural",
      "VTT Lighting Export"
    ],
    "features": [
      "Generates multi-room fantasy dungeon and cavern layouts",
      "Configurable map themes, sizes, room motifs, and multi-floor connections",
      "Populates rooms with theme-specific furnishings and clutter",
      "Exports images for Roll20, Foundry VTT, and Fantasy Grounds (with walls on Patreon)"
    ],
    "systems": [
      "System-Agnostic"
    ],
    "description_source": "website"
  },
  {
    "slug": "deepnight-rpg-map",
    "name": "RPG Map Editor II",
    "tagline": "Free browser and desktop dungeon map editor with tile drawing and ray-casted shadows.",
    "description": "RPG Map Editor II is a web and desktop map tool by Sébastien Benard (Deepnight Games) for drawing indoor and dungeon floorplans. It supports rooms, diagonal cavern walls, doors, auto-generated legends, ray-casted lighting, and Watabou One Page Dungeon imports.",
    "url": "https://deepnight.net/tools/rpg-map/",
    "pricing_model": "Free",
    "price_note": "Free in browser; Pay-What-You-Want on itch.io",
    "platforms": [
      "Web",
      "Desktop"
    ],
    "categories": [
      "map-makers"
    ],
    "maker_type": "Indie",
    "project_stage": "established",
    "tags": [
      "No Account Required",
      "Works Offline"
    ],
    "features": [
      "Drag-and-draw tile builder for dungeon and interior floorplans",
      "Automatic ray-casted shadows, ambient fog, textured floors, and visual skins",
      "Supports cavern walls, diagonal corridors, and generated map legend blocks",
      "Imports Watabou One Page Dungeons and exports for Roll20 and Fantasy Grounds",
      "Exported maps may be used for personal or commercial projects"
    ],
    "systems": [
      "System-Agnostic"
    ],
    "description_source": "directory"
  },
  {
    "slug": "mapgen4",
    "name": "Mapgen4",
    "tagline": "Open-source browser terrain painter simulating elevation, rainfall, watersheds, and biomes.",
    "description": "Procedural map generator allowing painting of terrain",
    "url": "https://www.redblobgames.com/maps/mapgen4/",
    "pricing_model": "Open Source",
    "price_note": "Free and open source (Apache-2.0)",
    "platforms": [
      "Web"
    ],
    "categories": [
      "map-makers"
    ],
    "maker_type": "Open Source",
    "project_stage": "established",
    "tags": [
      "Open Source",
      "World Maps",
      "No Account Required"
    ],
    "features": [
      "Simulates elevation, wind, rainfall, biomes, and river watersheds in real time",
      "Painting brushes modify procedural coastlines and mountain ranges",
      "Adjustable oblique and topographic projection controls",
      "Runs in the browser without login or downloads"
    ],
    "systems": [
      "System-Agnostic"
    ],
    "description_source": "website"
  },
  {
    "slug": "hextml",
    "name": "HexTML",
    "tagline": "Free browser hex map editor with nested sub-maps, fog of war, and shared player view.",
    "description": "Online hexmap maker and campaign manager. For DnD or any other tabletop RPG. Maps can be shared in almost real-time with anyone.",
    "url": "https://hextml.playest.net",
    "pricing_model": "Free",
    "price_note": "Free web app (voluntary Patreon support)",
    "platforms": [
      "Web"
    ],
    "categories": [
      "map-makers",
      "vtt"
    ],
    "maker_type": "Indie",
    "tags": [
      "Hex-Crawl",
      "No Account Required",
      "Player Sharing"
    ],
    "features": [
      "Hex and square grid map painting with terrain icons and overlays",
      "Links sub-maps to individual parent hexes for regional drill-down",
      "Shared player view with GM-controlled fog-of-war reveals",
      "Supports tracing over uploaded sketches and importing custom terrain icons"
    ],
    "systems": [
      "System-Agnostic"
    ],
    "description_source": "website"
  },
  {
    "slug": "2-minute-token-editor",
    "name": "2-Minute Token Editor",
    "tagline": "Free browser recoloring tool for top-down character and monster VTT tokens.",
    "description": "Our 2-Minute token editor – customize our growing collection of fantasy heroes and monsters. A token maker for Roll20 and similar virtual tabletops.",
    "url": "https://tools.2minutetabletop.com/token-editor/",
    "pricing_model": "Free",
    "price_note": "Free browser editor; optional paid token packs on main site",
    "platforms": [
      "Web"
    ],
    "categories": [
      "homebrew-generators",
      "vtt"
    ],
    "maker_type": "Small Team",
    "project_stage": "established",
    "tags": [
      "VTT Tokens",
      "No Account Required"
    ],
    "features": [
      "Recolors hair, armor, skin, cloaks, and weapons directly in the browser",
      "Group color-syncing updates matching gear elements together",
      "Downloads transparent PNG tokens for Roll20, Foundry, and Owlbear Rodeo",
      "Covers illustrated tokens for heroes, NPCs, monsters, and mounts"
    ],
    "systems": [
      "System-Agnostic"
    ],
    "description_source": "website"
  },
  {
    "slug": "titancraft",
    "name": "TitanCraft",
    "tagline": "Browser 3D miniature editor for heroes and monsters with pack-based unlimited STL downloads.",
    "description": "The character maker for at-home 3D printing! Unlock asset packs and get unlimited STL exports. Create custom monster and hero miniatures!",
    "url": "https://titancraft.com",
    "pricing_model": "Freemium",
    "price_note": "Free starter assets; asset packs (~$10–$25) unlock unlimited STL downloads for included parts",
    "platforms": [
      "Web"
    ],
    "categories": [
      "homebrew-generators"
    ],
    "maker_type": "Small Team",
    "project_stage": "established",
    "tags": [
      "3D Minis",
      "No Subscription",
      "Print & Digital"
    ],
    "features": [
      "Builds custom humanoids and multi-limbed fantasy monsters in 3D",
      "Purchased asset packs allow unlimited STL downloads of models using those assets",
      "Freeform skeletal bone posing, scaling, and Asset Builder kitbashing",
      "Supports TaleSpire 3D mini exports and physical resin print orders"
    ],
    "systems": [
      "System-Agnostic"
    ],
    "description_source": "website"
  },
  {
    "slug": "5e-magic-shop",
    "name": "5e Magic Shop",
    "tagline": "Web D&D 5e magic shop inventory generator with Sane Magic Item Prices and shareable shop links.",
    "description": "A magic item shop inventory generator based on Sane Magic Item Prices for 5th Edition Dungeons and Dragons. Quickly create shops and share the price list with your players.",
    "url": "https://5emagic.shop",
    "pricing_model": "Freemium",
    "price_note": "Free core generators; Patreon ($3/month) adds persistent shops, custom URLs, and restocking",
    "platforms": [
      "Web"
    ],
    "categories": [
      "homebrew-generators",
      "rules-utilities"
    ],
    "maker_type": "Indie",
    "tags": [
      "Shop Economy",
      "Procedural"
    ],
    "features": [
      "Generates settlement-scaled magic shop inventories priced with Sane Magic Item Prices",
      "Configurable price markups, rarity filters, and shareable player shop links",
      "Paid tiers save persistent shops, restock schedules, and shopkeeper notes",
      "Includes companion 5e travel-time, loot, teleportation circle, and spellbook tools"
    ],
    "systems": [
      "D&D 5e"
    ],
    "description_source": "website"
  },
  {
    "slug": "chartopia",
    "name": "Chartopia",
    "tagline": "Web platform for authoring, nesting, and rolling tabletop RPG random tables.",
    "description": "Chartopia is a browser hub for discovering, writing, and chaining random tables for encounters, dungeon dressing, NPCs, rumors, and loot. Users can roll public community tables or write nested multi-step generators using its template syntax.",
    "url": "https://chartopia.d12dev.com",
    "pricing_model": "Free",
    "price_note": "Free web platform and public library (voluntary Patreon support)",
    "platforms": [
      "Web"
    ],
    "categories": [
      "homebrew-generators"
    ],
    "maker_type": "Indie",
    "project_stage": "established",
    "tags": [
      "Random Tables",
      "Community Gallery"
    ],
    "features": [
      "Searchable library of community-created loot, NPC, and encounter tables",
      "Supports nested sub-tables and dice formulas in multi-step generators",
      "Browser playground tests random tables without an account",
      "Organizes campaign table folders and exports roll results"
    ],
    "systems": [
      "System-Agnostic"
    ],
    "description_source": "directory"
  },
  {
    "slug": "roll-for-fantasy",
    "name": "Roll For Fantasy",
    "tagline": "Free web collection of interactive generators for dungeons, calendars, puzzles, and heraldry.",
    "description": "Roll For Fantasy is a browser suite from the creator of Fantasy Name Generators offering visual builders for dungeons, star maps, coats of arms, and floorplans alongside calendar, puzzle, and magic-system generators and worldbuilding reference guides.",
    "url": "https://rollforfantasy.com",
    "pricing_model": "Free",
    "price_note": "Free web resource; no account required",
    "platforms": [
      "Web"
    ],
    "categories": [
      "homebrew-generators",
      "map-makers"
    ],
    "maker_type": "Indie",
    "tags": [
      "No Account Required",
      "Free Tools",
      "Worldbuilding"
    ],
    "features": [
      "Interactive builders for dungeons, constellations, coats of arms, and floorplans",
      "Fantasy calendar, magic system, and puzzle/riddle generators",
      "Reference guides covering medieval gear, economies, and worldbuilding topics",
      "Accessible in the browser with no account required"
    ],
    "systems": [
      "System-Agnostic"
    ],
    "description_source": "directory"
  },
  {
    "slug": "bardic-tools",
    "name": "Bardic Tools",
    "tagline": "Web soundboard and ambient scene mixer for tabletop sessions with personal audio uploads.",
    "description": "Prep awesome music in seconds, play whole scenes with a click. Because epic RPG music should be a cantrip, not a ritual spell.",
    "url": "https://bardic.tools",
    "pricing_model": "Freemium",
    "price_note": "Free starter kit (10 scenes, no signup); full subscription ~$3/month",
    "platforms": [
      "Web"
    ],
    "categories": [
      "audio-ambience"
    ],
    "maker_type": "Indie",
    "tags": [
      "Soundboard",
      "Discord Ready",
      "Custom Audio"
    ],
    "features": [
      "Drag-and-drop scene builder combining music, ambience, and one-shot SFX",
      "Free starter kit with 10 preset scenes requiring no registration",
      "Up to 50GB of personal audio cloud storage and device sync on paid plans",
      "Browser layout usable on laptops, tablets, and Discord audio routers"
    ],
    "systems": [
      "System-Agnostic"
    ],
    "description_source": "website"
  },
  {
    "slug": "soundtale",
    "name": "SoundTale",
    "tagline": "Tabletop audio app combining adaptive fantasy music, environment sliders, and a remote player receiver.",
    "description": "SoundTale is a desktop, mobile, and web audio app offering 50+ adaptive music styles and 60+ environments with day/night and crowd-density sliders. Remote players connect via room code using the free SoundTale Receiver.",
    "url": "https://www.soundtale.net",
    "pricing_model": "Subscription",
    "price_note": "3-day free trial; $14.99/year GM subscription (players listen free)",
    "platforms": [
      "Desktop",
      "iOS",
      "Android",
      "Web"
    ],
    "categories": [
      "audio-ambience"
    ],
    "maker_type": "Indie",
    "tags": [
      "Adaptive Music",
      "Online & In-Person",
      "No Player Account"
    ],
    "features": [
      "50+ adaptive fantasy music styles designed to vary continuously",
      "60+ environments with live day/night and crowd-intensity sliders",
      "Custom atmosphere builder combining 70+ environment stems and 150+ SFX",
      "Free SoundTale Receiver streams synchronized audio to remote players via room code"
    ],
    "systems": [
      "System-Agnostic"
    ],
    "description_source": "directory"
  },
  {
    "slug": "ambient-mixer",
    "name": "Ambient Mixer",
    "tagline": "8-channel browser soundscape mixer with a library of user-created fantasy atmospheres.",
    "description": "Listen online to relaxing sound atmospheres, ambient music or chilling sound effects. You can even create and mix your own moods, all for free.",
    "url": "https://www.ambient-mixer.com",
    "pricing_model": "Freemium",
    "price_note": "Free web mixer and community library; optional mobile app upgrades",
    "platforms": [
      "Web",
      "iOS",
      "Android"
    ],
    "categories": [
      "audio-ambience"
    ],
    "maker_type": "Small Team",
    "project_stage": "established",
    "tags": [
      "Community Gallery",
      "Custom Mixer",
      "Free Tools"
    ],
    "features": [
      "Searchable library of user-created tavern, dungeon, and wilderness templates",
      "8-channel mixer with individual volume, panning, and random interval sliders",
      "Supports uploading personal audio loops with crossfading",
      "Browser playback requires no account"
    ],
    "systems": [
      "System-Agnostic"
    ],
    "description_source": "website"
  },
  {
    "slug": "anydice",
    "name": "AnyDice",
    "tagline": "Free web dice probability calculator for modeling polyhedral expressions and RPG math.",
    "description": "AnyDice is an advanced dice probability calculator, available online. It is created with roleplaying games in mind.",
    "url": "https://anydice.com",
    "pricing_model": "Free",
    "price_note": "Free web tool (voluntary Ko-fi support)",
    "platforms": [
      "Web"
    ],
    "categories": [
      "rules-utilities",
      "encounter-builders"
    ],
    "maker_type": "Indie",
    "project_stage": "mature",
    "tags": [
      "No Account Required",
      "Probability Calculator"
    ],
    "features": [
      "Evaluates polyhedral dice notation, custom functions, and dice pools",
      "Models advantage, disadvantage, exploding dice, and reroll rules",
      "Outputs probability graphs, means, standard deviations, and at-least tables",
      "No account required; supports shareable script URLs"
    ],
    "systems": [
      "System-Agnostic"
    ],
    "description_source": "website"
  },
  {
    "slug": "dice-maiden",
    "name": "Dice Maiden",
    "tagline": "Open-source Discord dice bot with 5e shorthand, stat generation, and secret GM rolls.",
    "description": "Dice Maiden is an open-source Rust Discord bot focused solely on dice rolling without character-sheet management. It supports advantage/disadvantage shorthand, 4d6-drop-lowest stat rolls, exploding dice, secret GM rolls, and labeled roll macros.",
    "url": "https://github.com/Humblemonk/dicemaiden-rs",
    "pricing_model": "Open Source",
    "price_note": "Free and open source Discord bot (optional Patreon support)",
    "platforms": [
      "Discord"
    ],
    "categories": [
      "rules-utilities"
    ],
    "maker_type": "Open Source",
    "project_stage": "established",
    "tags": [
      "Open Source",
      "Discord Ready"
    ],
    "features": [
      "Discord slash-command dice rolling with no character-sheet setup",
      "Built-in 5e shortcuts including advantage/disadvantage (+d20/-d20) and dndstats",
      "Supports keep/drop highest or lowest, exploding dice, rerolls, and roll labels",
      "Private secret-roll flag for GM checks; self-hostable Rust codebase"
    ],
    "systems": [
      "System-Agnostic",
      "D&D 5e",
      "Pathfinder 2e"
    ],
    "description_source": "directory"
  },
  {
    "slug": "pathbuilder-2e",
    "name": "Pathbuilder 2e",
    "tagline": "Character builder, level 1–20 feat planner, and digital sheet for Pathfinder 2nd Edition.",
    "description": "Pathbuilder 2e is a web, Android, and iOS character builder and digital sheet for Pathfinder 2e including Remaster rules, archetypes, companions, and spells. A paid upgrade unlocks variant rules, pets, custom packs, and GM Mode.",
    "url": "https://pathbuilder2e.com",
    "pricing_model": "Freemium",
    "price_note": "Free core builder; ~$6 one-time upgrade unlocks variants, pets, and GM Mode",
    "platforms": [
      "Web",
      "Android",
      "iOS"
    ],
    "systems": [
      "Pathfinder 2e"
    ],
    "categories": [
      "character-sheets",
      "rules-utilities"
    ],
    "maker_type": "Indie",
    "project_stage": "established",
    "tags": [
      "PF2e Remaster",
      "No Subscription",
      "Mobile"
    ],
    "features": [
      "Pathfinder 2e and Remaster ruleset with level 1–20 build planning",
      "Supports Free Archetype, Dual Class, animal companions, familiars, and custom packs",
      "Interactive sheet with spell slots, conditions, buffs, and 3D dice rolling",
      "GM Mode for running encounters and viewing connected party sheets"
    ],
    "description_source": "directory"
  },
  {
    "slug": "archives-of-nethys-pf2e",
    "name": "Archives of Nethys (PF2e)",
    "tagline": "Official free Paizo-licensed online rules reference for Pathfinder 2nd Edition.",
    "description": "Archives of Nethys is Paizo's officially licensed online System Reference Document for Pathfinder 2e (with sister sites for PF1e and Starfinder). It publishes official ancestries, classes, feats, spells, magic items, hazards, and creatures with multi-facet search and Legacy/Remaster toggles.",
    "url": "https://2e.aonprd.com",
    "pricing_model": "Free",
    "price_note": "Free official Paizo SRD partner",
    "platforms": [
      "Web"
    ],
    "systems": [
      "Pathfinder 2e"
    ],
    "categories": [
      "rules-utilities",
      "encounter-builders"
    ],
    "maker_type": "Small Team",
    "project_stage": "mature",
    "tags": [
      "Official SRD",
      "PF2e Remaster",
      "No Account Required"
    ],
    "features": [
      "Publishes official Pathfinder 2e rules, feats, spells, items, and monsters free online",
      "Multi-facet search and filter tables by trait, level, and rarity",
      "GM Screen reference page with conditions, DCs by level, and subsystems",
      "Includes Legacy and Remaster rule toggles with no account required"
    ],
    "description_source": "directory"
  },
  {
    "slug": "wanderers-guide",
    "name": "Wanderer's Guide",
    "tagline": "Web character builder, digital sheet, and campaign hub for Pathfinder 2nd Edition.",
    "description": "A character builder and digital toolbox for Pathfinder and Starfinder Second Edition.",
    "url": "https://wanderersguide.app",
    "pricing_model": "Freemium",
    "price_note": "Free tier; Patreon unlocks unlimited characters and homebrew sharing",
    "platforms": [
      "Web"
    ],
    "systems": [
      "Pathfinder 2e"
    ],
    "categories": [
      "character-sheets",
      "campaign-managers"
    ],
    "maker_type": "Indie",
    "project_stage": "established",
    "tags": [
      "PF2e Remaster",
      "Homebrew"
    ],
    "features": [
      "Step-by-step Pathfinder 2e character builder with prerequisite checking",
      "Homebrew editor for custom feats, items, spells, and classes",
      "GM campaign dashboard linking party sheets and shared encounter notes",
      "Spellbook, condition tracker, and built-in dice roller"
    ],
    "description_source": "website"
  },
  {
    "slug": "pf2easy",
    "name": "PF2easy",
    "tagline": "Web rules lookup, printable spellbook generator, and encounter builder for Pathfinder 2e.",
    "description": "This tool searches all the actions, spells, feats, etc. in Pathfinder 2nd Edition. Tired of searching in a lot of PDFs? This is FAST and EASY.",
    "url": "https://pf2easy.com",
    "pricing_model": "Free",
    "price_note": "Free web suite",
    "platforms": [
      "Web"
    ],
    "systems": [
      "Pathfinder 2e"
    ],
    "categories": [
      "rules-utilities",
      "encounter-builders"
    ],
    "maker_type": "Indie",
    "tags": [
      "No Account Required",
      "Mobile"
    ],
    "features": [
      "Autocomplete search for PF2e spells, actions, conditions, and monsters",
      "Encounter builder calculating Trivial through Extreme XP budgets",
      "Printable spellbook and feat card generator",
      "Usable on desktop and mobile browsers without an account"
    ],
    "description_source": "website"
  },
  {
    "slug": "mimic-fight-club",
    "name": "Mimic Fight Club",
    "tagline": "Open-source web Pathfinder 2e encounter builder and XP difficulty calculator.",
    "description": "Mimic Fight Club is an open-source client-side browser tool for building Pathfinder 2e encounters. It filters official bestiaries by level, trait, size, and alignment, applies Weak or Elite templates, and calculates Trivial through Extreme encounter severity.",
    "url": "https://mimic-fight-club.github.io",
    "pricing_model": "Open Source",
    "price_note": "Free and open source",
    "platforms": [
      "Web"
    ],
    "systems": [
      "Pathfinder 2e"
    ],
    "categories": [
      "encounter-builders"
    ],
    "maker_type": "Open Source",
    "tags": [
      "Open Source",
      "No Account Required"
    ],
    "features": [
      "Calculates Pathfinder 2e XP budgets and encounter severity tiers",
      "Applies Weak and Elite creature template adjustments",
      "Filters creatures by level, family, traits, and sourcebook",
      "Runs client-side in the browser without an account"
    ],
    "description_source": "directory"
  },
  {
    "slug": "pathcompanion",
    "name": "PathCompanion",
    "tagline": "Web character builder and campaign sheet viewer for Pathfinder 1st Edition.",
    "description": "PathCompanion allows users to manage their Pathfinder 1e characters, applying effects and abilities and seeing the changes to their character in real-time.",
    "url": "https://pathcompanion.com",
    "pricing_model": "Freemium",
    "price_note": "Free tier available; optional Patreon tiers expand slots and features",
    "platforms": [
      "Web"
    ],
    "systems": [
      "Pathfinder 1e"
    ],
    "categories": [
      "character-sheets",
      "campaign-managers"
    ],
    "maker_type": "Indie",
    "tags": [
      "Pathfinder 1e",
      "Auto Math",
      "Live Sync"
    ],
    "features": [
      "Calculates Pathfinder 1e bonus stacking, buffs, and multiclass modifiers",
      "Step-by-step character creation for spells, feats, archetypes, and gear",
      "Shared GM campaign view for inspecting party sheets",
      "Browser interface with cloud save sync"
    ],
    "description_source": "website"
  },
  {
    "slug": "comp-con",
    "name": "COMP/CON",
    "tagline": "Official open-source web and offline PWA companion, mech builder, and combat runner for Lancer.",
    "description": "COMP/CON is the official open-source web companion for the Lancer RPG. It manages pilot sheets, mech hangar loadouts, .lcp supplement and homebrew packs, encounter preparation, and active mission combat tracking, and installs offline as a PWA.",
    "url": "https://compcon.app",
    "pricing_model": "Open Source",
    "price_note": "Free and open source (supports free official .lcp data packs)",
    "platforms": [
      "Web",
      "Desktop"
    ],
    "systems": [
      "Lancer"
    ],
    "categories": [
      "character-sheets",
      "combat-trackers",
      "encounter-builders",
      "rules-utilities"
    ],
    "maker_type": "Open Source",
    "project_stage": "established",
    "tags": [
      "Open Source",
      "Official Companion",
      "Works Offline"
    ],
    "features": [
      "Pilot creation and mech hangar loadout validation",
      "GM Mission Runner with NPC templates and active combat tracking",
      "Imports .lcp content packs for official supplements and homebrew",
      "Installable as an offline-capable PWA"
    ],
    "description_source": "directory"
  },
  {
    "slug": "dholes-house",
    "name": "Dhole's House",
    "tagline": "Web investigator generator, character tracker, and campaign folder hub for Call of Cthulhu 7e.",
    "description": "Dhole's House is a browser tool for Call of Cthulhu 7th Edition that automates half and fifth skill values, Sanity, Luck, and occupations across Classic 1920s, Pulp Cthulhu, Gaslight, Regency, and Modern eras, and exports filled Chaosium-style PDF sheets.",
    "url": "https://www.dholeshouse.org",
    "pricing_model": "Free",
    "price_note": "Free web platform (community/Patreon supported)",
    "platforms": [
      "Web"
    ],
    "systems": [
      "Call of Cthulhu"
    ],
    "categories": [
      "character-sheets",
      "campaign-managers"
    ],
    "maker_type": "Indie",
    "project_stage": "established",
    "tags": [
      "Print Ready",
      "Pulp Cthulhu",
      "Investigator Sheets"
    ],
    "features": [
      "Call of Cthulhu 7e investigator builder with automatic half and fifth skill math",
      "Supports 1920s Classic, Modern, Pulp Cthulhu, Regency, and Gaslight eras",
      "Exports filled Chaosium-style PDF investigator sheets",
      "Includes GM campaign folders, NPC generators, and handout tools"
    ],
    "description_source": "directory"
  },
  {
    "slug": "shadowdarklings",
    "name": "Shadowdarklings",
    "tagline": "Web character generator and digital sheet for Shadowdark RPG.",
    "description": "A character generator for the ShadowDark roleplaying game",
    "url": "https://shadowdarklings.net",
    "pricing_model": "Free",
    "price_note": "Free web app",
    "platforms": [
      "Web"
    ],
    "systems": [
      "Shadowdark / OSR"
    ],
    "categories": [
      "character-sheets",
      "homebrew-generators"
    ],
    "maker_type": "Indie",
    "project_stage": "established",
    "tags": [
      "No Account Required",
      "Print Ready"
    ],
    "features": [
      "Random level 0 gauntlet and level 1–10 Shadowdark character generation",
      "Tracks slot-based encumbrance, talents, spells, and Cursed Scroll supplements",
      "Mobile-usable live sheet plus printable PDF and Foundry VTT JSON export",
      "Requires no account to generate characters"
    ],
    "description_source": "website"
  },
  {
    "slug": "hephaistos",
    "name": "Hephaistos",
    "tagline": "Free web character, starship, drone, and mech builder for Starfinder 1e and 2e.",
    "description": "Hephaistos is a browser-based builder for Paizo's Starfinder 1e and Starfinder 2e. It tracks classes, themes, feats, weapon fusions, bulk, stamina/HP, drones, mechs, and starships, and exports to PDF or Foundry VTT.",
    "url": "https://hephaistos.online",
    "pricing_model": "Free",
    "price_note": "Free web app (Patreon supported)",
    "platforms": [
      "Web"
    ],
    "systems": [
      "Starfinder"
    ],
    "categories": [
      "character-sheets",
      "rules-utilities"
    ],
    "maker_type": "Indie",
    "project_stage": "established",
    "tags": [
      "Starfinder 1e & 2e",
      "Starship Builder",
      "Free Tools"
    ],
    "features": [
      "Character builder covering Starfinder 1e and Starfinder 2e",
      "Starship, mech, drone, and vehicle builders with rule validation",
      "Calculates bulk, credits, stamina/HP, and combat modifiers",
      "Exports to Foundry VTT and printable PDF sheets"
    ],
    "description_source": "directory"
  },
  {
    "slug": "daggerheart-nexus",
    "name": "Daggerheart Nexus (Demiplane)",
    "tagline": "Official Demiplane digital rulebook reader and character sheet tool for Daggerheart.",
    "description": "The Official Digital Toolset for Daggerheart on Demiplane",
    "url": "https://app.demiplane.com/nexus/daggerheart",
    "pricing_model": "Freemium",
    "price_note": "Free starter/SRD access; full digital rulebook purchased separately",
    "platforms": [
      "Web"
    ],
    "systems": [
      "Daggerheart"
    ],
    "categories": [
      "character-sheets",
      "rules-utilities"
    ],
    "maker_type": "Studio",
    "tags": [
      "Official Companion",
      "Roll20 Sync"
    ],
    "features": [
      "Domain card loadout manager for Daggerheart classes and ancestries",
      "Tracks Hope, Stress, HP, and Armor slots on desktop and mobile browsers",
      "Hyperlinked digital rulebook reader with keyword hover tooltips",
      "Supports Roll20 integration and campaign book sharing"
    ],
    "description_source": "website"
  }
];
