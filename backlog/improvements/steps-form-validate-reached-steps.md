# dile-steps-form: option to validate the previous steps when finishing

## Problem

With `freeNavigation`, `dile-steps-form` lets the user jump to any step. Each
`dile-step-form` validates only its own form when it is saved, so the user can
jump to the last step and finish the wizard without validating (or saving) the
previous ones.

This is the desired behavior in some apps. For example, in GES (invoice drafts)
the user may want to change one thing and leave the draft incomplete, and the
server validates the invoice before accepting it. Other apps may want the
opposite: the last step (the normal exit, not the alternative exit) should not
finish while a reached step has invalid data.

## Proposal

An opt-in property of `dile-steps-form`, e.g. `validateReachedSteps`:

- When the last step is submitted (not with the alternative exit), validate
  the forms of the previous steps (`form.validate({ showErrors: false })`).
- If one is not valid, do not save, navigate to the first invalid step, show
  its errors (`validate()` again with errors and focus) and dispatch
  `dile-step-form-invalid` with that step.
- Open questions: validate all previous steps or only the reached ones
  (`reached`); whether previous steps that were never saved must be saved too
  (today each step is saved to its own endpoint only when it is submitted).

## Files

- `packages/crud/components/steps-form/src/DileStepsForm.js`
- `packages/crud/components/steps-form/src/DileStepForm.js` (`validateForm()`)
- `docs/crud/steps-form.md`

## Origin

GES review of frontend validation in wizards (2026-11-30). Not a priority:
GES keeps the current behavior.
