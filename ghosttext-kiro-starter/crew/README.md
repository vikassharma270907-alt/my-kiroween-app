# Kiro Crew agents

The same planner, builder and reviewer roles as `.kiro/agents/`, in the JSON shape Kiro Crew reads
(name, description, model, prompt, tools; see kiro.dev/docs/crew/capabilities/agents).

To use them, copy the three files into your Crew agents folder (`~/.kiro/agents/`) or create each agent from
Customize → Agents and paste the prompt. Suggested crew: the planner writes the spec, two builders take
independent tasks in parallel, and the reviewer reads every diff before it is pushed.

Status: written for this repo but not run in Crew during the hackathon. Treat them as starting configs.
