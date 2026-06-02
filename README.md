<div align="center">

![OXORAY Logo](docs/logo.png)

# 🚀 OXORAY

**Agentic OS for LinkedIn Automation & Lead Generation**

[![GitHub stars](https://img.shields.io/github/stars/anurag-m1/OXORAY.svg?style=flat-square&logo=github)](https://github.com/anurag-m1/OXORAY/stargazers)
[![GitHub forks](https://img.shields.io/github/forks/anurag-m1/OXORAY.svg?style=flat-square&logo=github)](https://github.com/anurag-m1/OXORAY/network/members)
[![Open Issues](https://img.shields.io/github/issues/anurag-m1/OXORAY.svg?style=flat-square&logo=github)](https://github.com/anurag-m1/OXORAY/issues)

</div>

---

## 🏗️ System Architecture & Flowchart

OXORAY operates as a stateful, autonomous engine. It leverages Bayesian Active Learning, Large Language Models, and stealth browser automation to source, qualify, and engage with leads autonomously.

```mermaid
graph TD
    User([User / Operator]) -->|Configures Campaign| CLI[CLI Tool]
    User -->|Views CRM Dashboard| Frontend[Next.js Frontend]
    
    CLI --> CRM[(Django CRM Database)]
    Frontend --> CRM
    
    subgraph OXORAY Engine
        Engine[Task Engine Worker]
        Pipeline[ML Qualification Pipeline]
        Browser[Playwright Browser Automation]
        Agent[ReAct Follow-up Agent]
        
        Engine -->|Schedules Tasks| Pipeline
        Engine -->|Schedules Tasks| Agent
        
        Pipeline -->|1. Navigate & Scrape| Browser
        Pipeline -->|2. Score Embeddings| ML_Model[Gaussian Process Regressor]
        Pipeline -->|3. Qualify Candidates| LLM[LLM API]
        
        Agent -->|Reads Chat History| CRM
        Agent -->|Drafts Responses| LLM
        Agent -->|Sends Messages| Browser
        
        Browser <-->|Interacts| LinkedIn[(LinkedIn)]
    end
    
    Pipeline -->|Updates Profile State| CRM
    Browser -->|Stores Messages| CRM
```

## 📂 Project Structure

```text
OXORAY/
├── cli/                   # Command-line interface for campaign management
├── crm/                   # Django CRM apps (Leads, Deals, Companies)
├── docs/                  # Project documentation and guides
├── frontend/              # Next.js web dashboard and UI
├── linkedin/              # Core Agentic Engine
│   ├── actions/           # Browser interaction scripts (connect, message)
│   ├── agents/            # ReAct conversational follow-up agent
│   ├── api/               # LinkedIn internal Voyager API client
│   ├── browser/           # Playwright session and stealth management
│   ├── db/                # Database interactions and queries
│   ├── ml/                # ML Pipeline: Gaussian Process, FastEmbed
│   ├── pipeline/          # Sourcing and qualification logic
│   └── engine.py          # Background task queue worker loop
├── tests/                 # Test suite (pytest)
├── manage.py              # Django CLI entrypoint
├── local.yml              # Docker Compose development config
└── Makefile               # Development shortcuts (setup, run, test)
```

## 🚀 Quick Start

**Prerequisites:** Docker, Python 3.12+, and Git.

1. **Clone the repository:**
   ```bash
   git clone https://github.com/anurag-m1/OXORAY.git
   cd OXORAY
   ```

2. **Run with Docker:**
   ```bash
   docker run --pull always -it -p 5900:5900 -p 8000:8000 -v ~/.oxoray/data:/app/data ghcr.io/anurag-m1/oxoray:latest
   ```

3. **View the Engine Live:**
   Open [http://localhost:8000/engine.html](http://localhost:8000/engine.html) in your browser to monitor the automation stream.

For full installation instructions, architecture details, and ML pipeline deep-dives, see the [Documentation directory](./docs/).
