# Cortex: Transparent AI Reasoning Interface

> A real-time streaming architecture designed to mimic and visualize the cognitive "thought process" of generative AI

## Overview

Cortex transforms the traditional "black box" LLM interface into a "glass box" by implementing a strict Tag Protocol that separates the model's internal reasoning from its final output. This creates an o1-like reasoning experience for any capable LLM.

## Core Philosophy

**Traditional LLMs**: Input → ❓ → Output

**Cortex**: Input → 🧠 Visible Reasoning → ✅ Output

### Key Benefits

- **Verify Logic**: See the exact steps the AI took to reach a conclusion
- **Debug Prompts**: Understand where the model might have hallucinated or strayed
- **Reduce Latency Anxiety**: Display "thinking" text immediately for responsive UX

---

## Technical Architecture

### Data Flow

1. **User Input** → Client sends prompt to Backend
2. **System Injection** → Backend injects "Thinking Instruction" into System Prompt
3. **Stream Generation** → Backend yields tokens via Server-Sent Events (SSE)
4. **Client Parsing** → Frontend routes tokens to "Thought Buffer" or "Answer Buffer"

### Tech Stack

**Backend**: Python (FastAPI)
- StreamingResponse for low-latency token delivery
- Integrates with LLM APIs (OpenAI, Anthropic, or Local via Ollama)

**Frontend**: Flutter (Mobile/Desktop) or React (Web)
- Custom Stream Parser
- UI components: ExpansionTile (Flutter) or Accordion (Web)

---

## The Tag Protocol

The fundamental logic that powers Cortex. The LLM wraps its reasoning in XML-style tags.

### System Prompt Injection

```
You are Cortex. Before answering the user, you must perform a comprehensive 
analysis of the request. Output your internal reasoning inside <thinking> tags. 
Close the tags with </thinking> before providing the final answer to the user.
```

### Stream Format Example

```
<thinking>
Identifying user intent...
Checking knowledge base for Python patterns...
Formulating code example...
</thinking>
Here is the Python code you requested: ...
```

---

## Frontend State Machine

The frontend processes tokens as they arrive in real-time.

| State | Trigger | UI Behavior |
|-------|---------|-------------|
| **NEUTRAL** | Initial State | Show "Waiting..." indicator |
| **THINKING** | Token contains `<thinking>` | Create collapsible UI block<br>Pulsing yellow/grey terminal style<br>Route text to `thought_buffer` |
| **ANSWERING** | Token contains `</thinking>` | Close/Collapse thought block<br>Standard chat bubble<br>Route text to `final_buffer` |

---

## UI/UX Specifications

### The "Thinking" Block

**Default State**: Expanded (while generating), Auto-collapses (when `</thinking>` arrives)

**Styling**:
- Monospaced font (Courier/Roboto Mono)
- Smaller text size
- Grey font color
- Distinct background (almost black or very light grey)

**Animations**: Blinking cursor at end of streaming text

### The "Answer" Block

**Styling**: Standard Markdown rendering

**Behavior**: Appears immediately after thought block closes

---

## Implementation Roadmap

### Phase 1: The Skeleton
- [ ] Set up FastAPI environment
- [ ] Create basic endpoint `/chat/stream` with mock streaming response
- [ ] Create basic Frontend that prints raw text to console

### Phase 2: The Parser
- [ ] Implement `StreamParser` class on frontend
- [ ] Build logic to split strings based on `<thinking>` and `</thinking>`
- [ ] Connect Parser to UI State

### Phase 3: Integration
- [ ] Connect FastAPI to real LLM (GPT-4o or Claude 3.5)
- [ ] Refine System Prompt for consistent tag usage
- [ ] Handle edge cases (model forgets to close tags)

### Phase 4: Polish
- [ ] Add smooth animations for transitions
- [ ] Implement "Stop Generation" button
- [ ] Error handling and retry logic

---

## Future Expansion

### Voice Integration
Use the thought buffer to generate "filler words" or silence while the AI processes, then perform TTS only on the final answer.

### Model Agnosticism
Allow users to switch between models (Llama 3, Mistral, GPT-4, Claude) to compare "Thought Processes."

### Analytics Dashboard
Track reasoning patterns, identify common hallucination points, measure thought-to-answer ratios.

---

## Getting Started

### Prerequisites

```bash
# Backend
python 3.8+
pip install fastapi uvicorn

# Frontend (React)
node 16+
npm or yarn

# Frontend (Flutter)
flutter 3.0+
```

### Quick Start

```bash
# Clone the repository
git clone https://github.com/yourusername/cortex.git
cd cortex

# Backend setup
cd backend
pip install -r requirements.txt
uvicorn main:app --reload

# Frontend setup (React)
cd ../frontend-react
npm install
npm start

# Frontend setup (Flutter)
cd ../frontend-flutter
flutter pub get
flutter run
```

---

## Contributing

Contributions are welcome! Please read the [Contributing Guide](Documents/CONTRIBUTING.md) for details on our code of conduct and the process for submitting pull requests.

## License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

---

## Acknowledgments

- Inspired by OpenAI's o1 reasoning models
- Built with modern streaming architectures in mind
- Community feedback and contributions