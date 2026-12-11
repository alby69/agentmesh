# Documento Tecnico di Implementazione: Orchestrazione Multi-Agente in AgentMesh

**Repository**: `alby69/agentmesh`  
**Versione**: 1.0.0  
**Data**: 11 Dicembre 2026  
**Obiettivo**: Integrare e orchestrare agenti eterogenei (Google Minis, OpenAI Dots, Meta Muse, xAI Grokbot) in un'architettura unificata, scalabile e osservabile.

---

## 1. Panoramica dell'Architettura

AgentMesh adotta un'architettura **event-driven** basata sul modello di elaborazione grafica parallela bulk-synchronous (Pregel BSP). Per garantire l'interoperabilità tra agenti di fornitori diversi, il sistema si basa su due standard aperti fondamentali:
1. **Protocollo A2A (Agent2Agent)**: Consente agli agenti di scoprire, autenticare e coordinare le azioni in modo sicuro attraverso confini organizzativi.
2. **Model Context Protocol (MCP)**: Funge da livello di standardizzazione per connettere gli agenti a strumenti, risorse esterne e basi di conoscenza (es. integrazione con sistemi come Wiki-Forge) in modo uniforme.

### Componenti Core
- **Orchestrator (Supervisor Node)**: Gestisce il routing dei task, la validazione del grafo di esecuzione e il fallback in caso di errore.
- **Message Bus**: Redis o Kafka per la comunicazione asincrona e la gestione delle code di task (Pub/Sub).
- **State Manager**: Database PostgreSQL per il checkpointing dello stato e il supporto "Human-in-the-Loop".

---

## 2. Specifiche dei Nodi Agente

Ogni agente è registrato nel mesh come un "Worker Node" con capacità e permessi specifici.

| Agente | Ruolo nel Mesh | Interfaccia/Protocollo | Caso d'Uso Primario |
| :--- | :--- | :--- | :--- |
| **Google Minis** | `Workspace_Delegator` | A2A + Google Workspace API | Indicizzazione documenti, risposte email contestuali, micro-task di Knowledge Management con contesti isolati. |
| **OpenAI Dots** | `Persistent_Planner` | A2A + Codex CLI Hook | Pianificazione a lungo termine, monitoraggio asincrono di progetti complessi, generazione di report. |
| **Meta Muse** | `Personal_Coordinator` | A2A + Webhook Proattivi | Gestione agenda, promemoria intelligenti, mediazione tra richieste utente e task del mesh. |
| **xAI Grokbot** | `Computer_Use_Executor` | MCP + Headless Browser API | Automazione di interfacce legacy, scraping di portali protetti da login, esecuzione di script terminali in sandbox. |

---

## 3. Guida all'Implementazione

### 3.1 Prerequisiti
- Node.js 22+ / TypeScript (per AgentMesh Studio & Orchestrator Control Plane) o Go 1.24+ / Python 3.11+ (per worker distribuiti).
- Redis (per la coda dei messaggi Pub/Sub) e PostgreSQL (per il checkpointing di stato).
- Credenziali API per i rispettivi fornitori (Google Cloud, OpenAI, Meta, xAI).

### 3.2 Configurazione (`config.yaml`)
Definire i nodi agenti e i loro vincoli di sicurezza nel file di configurazione centrale:

```yaml
mesh:
  name: "enterprise-knowledge-mesh"
  protocol: "a2a-v1.0"
  
agents:
  - id: "mini-hr-onboarding"
    type: "google_minis"
    role: "Workspace_Delegator"
    capabilities: ["drive_read", "gmail_send", "wiki_forge_ingest"]
    scope: "isolated_workspace_folder_hr"
    
  - id: "dot-project-tracker"
    type: "openai_dots"
    role: "Persistent_Planner"
    capabilities: ["codex_cli", "persistent_memory"]
    schedule: "cron(0 9 * * *)" # Esecuzione proattiva giornaliera
    
  - id: "muse-personal-assistant"
    type: "meta_muse"
    role: "Personal_Coordinator"
    capabilities: ["calendar_write", "notification_proactive"]
    
  - id: "grokbot-legacy-scraper"
    type: "xai_grokbot"
    role: "Computer_Use_Executor"
    capabilities: ["browser_automation", "terminal_exec"]
    sandbox: "wasm_strict" # Sandboxing obbligatorio per computer-use
```

### 3.3 Flusso di Orchestrazione e Checkpointing (Superstep BSP)
1. **Superstep 0 (Planning & Discovery)**: L'Orchestrator riceve un task, interroga il registro A2A per risolvere le capacità e inizializza un checkpoint su PostgreSQL/State Manager.
2. **Superstep 1 (Execution & Tooling MCP)**: Gli agenti eseguono i rispettivi tool (es. `grokbot-legacy-scraper` invoca `mcp://internal/portal` dentro sandbox `wasm_strict`).
3. **Human-in-the-Loop Gate**: Le azioni critiche (es. `gmail_send`, scrittura su Wiki-Forge, modifiche in produzione) sospendono il grafo in stato `awaiting_approval` fino a conferma esplicita (`POST /api/v1/runs/:id/approval`).
4. **Superstep N (Commit & Trace)**: Completata l'approvazione, i risultati vengono consolidati e ogni passaggio emette span OpenTelemetry collegati allo stesso `trace_id`.

---

## 4. Sicurezza e Osservabilità

Dato l'uso di agenti con accesso diretto a strumenti e computer (specialmente Grokbot), il framework implementa:

1. **Sandboxing WASM**: Tutti gli agenti di tipo "computer-use" vengono eseguiti in un ambiente WebAssembly isolato per prevenire l'esecuzione di codice maligno o l'accesso non autorizzato al file system host.
2. **Tracciamento Distribuito**: Integrazione nativa con **OpenTelemetry** per tracciare il flusso di una richiesta attraverso i diversi agenti (es. da Muse a Grokbot, fino a Mini), garantendo piena auditabilità.
3. **Checkpointing e Rollback**: Lo stato del grafo di esecuzione viene salvato a ogni superstep. In caso di fallimento o rifiuto umano, il sistema esegue un rollback allo stato valido precedente senza duplicare le azioni (garanzia di idempotenza).

---

## 5. Prossimi Passi (Roadmap)
- [x] Documentare e modellare i nodi eterogenei (`google_minis`, `openai_dots`, `meta_muse`, `xai_grokbot`) e i contratti MCP/A2A.
- [x] Avviare il Control Plane TypeScript (Express + SSE + Pregel BSP Orchestrator) e la dashboard React in tempo reale per monitorare nodi, coda messaggi, trace OpenTelemetry e approvazioni Human-in-the-Loop.
- [ ] Implementare i connettori live verso Google Workspace API, Codex CLI Hook e l'endpoint di produzione di Wiki-Forge.
- [ ] Integrare il runtime WASM esterno (es. Wasmtime/Extism) per l'esecuzione isolata dei tool `computer_use` di Grokbot.
