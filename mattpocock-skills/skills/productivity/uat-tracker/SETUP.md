# Set up

When the project has no `docs/agents/uat-tracker.json`, read [CONFIG-FORMAT.md](CONFIG-FORMAT.md), propose the file, and write it on the user's yes.

- **A new sheet.** Agree the owners, priorities and status words with the user, write the config, then run `new` to build the sheet from it. The user puts it where the testers can reach it and adds the testers on its Names tab. Starting from `new` means the sheet always has every column the script reads.
- **An existing sheet.** Take the config from its header row and its owner and priority values. It needs the waiting-on, size and last-updated columns: tell the user to add any it lacks.

Either way, ask the user what each priority means for this project and record it in the config. A level is set by how much a problem hurts what the product is for, not by its kind: a low-resolution image can be serious on a luxury brochure and minor on an internal tool. Offer these as a starting point:

| Priority | Meaning | Such as |
| --- | --- | --- |
| 1 | Wrong or broken: information is incorrect, or something does not work | A wrong total, a failing button |
| 2 | Seriously harms the experience the product exists to give | A blurred hero image on a sales page, a form that is hard to complete |
| 3 | A minor imperfection | Alignment slightly off, a slow page load |

A request or question takes the priority of the problem it solves.

## The UID column

The UID column sits first, frozen, so testers can quote a row's UID, and locked, so they cannot type one. `new` builds it that way. An existing sheet without one gets it by hand, because a person changes the layout of a client's sheet and the script only fills cells. Tell the user to:

1. Cut the UID column, or insert a new one headed as the config names it, and insert it at column A with Excel's Insert Cut Cells, which carries the sheet's dropdowns, formats and table with it. A script moving the column would not.
2. Fill the UID cells grey and freeze column A.
3. Give the UID cells a Custom data validation with the formula `=FALSE` and an input message saying it is filled in automatically. Excel then refuses typed entries, while the script, which writes the file directly, and sorting and filtering are unaffected. A paste still gets through; `ids` stops on the duplicate or prefix-less UID that usually leaves.

Sheet protection is the wrong tool here, because Excel will not sort a protected range that holds locked cells.

## Before rollout

Give the user this checklist to agree with the team and the client; none of it is built or tracked unless they say so.

- **Record one training video**, so every user gets the same message and can rewatch it.
- **Brief the users who will train their colleagues early**, since peers persuade better than outsiders, but only when given time to prepare.
- **Give the client's developers a short AI briefing**: what in the AI parts they should expect to change and what to leave alone. A model is changed only when the current one is being retired, not at every new release, and any prompt or model change runs the full test suite first.
