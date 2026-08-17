# Functional Design Questions — publication-core

## Decision reuse

No new question is required for this Construction unit. The approved
`requirements.md`, Application Design contracts, and Units Generation answers
already fix the business workflows, schemas, invariants, failure policy,
deployment model, integration ports, and test boundary. Asking the user to
reselect them would duplicate approved decisions.

## Resolution

Proceed directly with artifact generation. The unit is a non-UI `library`, so
`frontend-components.md` is not applicable. Any implementation ambiguity must be
resolved against `component-methods.md` rather than by inventing a new contract.

