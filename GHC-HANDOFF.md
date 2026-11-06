# GHC HANDOFFv4
# Shared AI Programming and Recovery Rules

Owner: Jason Moon

Applies to ChatGPT/Codex, Claude Code, and Mistral Vibe Code.

## 1. Project isolation

Every game has its own development lane, conversation, source files, and GitHub repository.

Never switch games or modify unrelated repositories because of a shared workflow instruction.

An instruction to maintain GitHub continuity does not authorize new gameplay development.

## 2. Authoritative source

The project's existing GitHub repository is the authoritative source.

Before starting development:

- Identify the correct repository.
- Retrieve the latest relevant branch.
- Record its starting commit.
- Read existing project instructions.
- Read GHC-HANDOFF.md and CURRENT_WORK.md, if present.
- Check for unfinished work before creating replacements.

Do not create competing repositories or duplicate builds.

## 3. Development responsibilities

Claude Code is the primary programmer.

Mistral Vibe Code provides independent testing, selected improvements, and backup development.

ChatGPT coordinates, reviews important decisions, and programs when Jason requests it.

Any of the three may continue another's unfinished work when authorized.

The receiving programmer must resume from the latest available GitHub checkpoint.

## 4. Branch protection

Keep unfinished improvements on a dedicated development branch.

Do not modify main directly unless Jason specifically authorizes it.

Only one programmer should actively edit a given branch at a time.

When working simultaneously, use separate branches.

Never merge, deploy, publish, force-push, or overwrite approved work without authorization.

## 5. Mandatory checkpoints

Never keep substantial progress exclusively in a temporary workspace or conversation.

After every meaningful development milestone:

1. Save the relevant code.
2. Update CURRENT_WORK.md.
3. Commit the checkpoint.
4. Push it to GitHub.
5. Verify the push succeeded.

Incomplete work may be saved to a development branch if clearly marked as unfinished.

Do not claim an unfinished build passes its tests.

Never wait until an entire project is completed before uploading development checkpoints.

## 6. Usage monitoring — 2% emergency rule

Monitor available usage information throughout development.

If remaining usage reaches 2% or less:

STOP new programming immediately.

Prioritize:

1. Saving current relevant code.
2. Updating CURRENT_WORK.md.
3. Committing the checkpoint.
4. Pushing to GitHub.
5. Verifying the remote commit.
6. Reporting what remains unfinished.

If the service cannot expose exact remaining usage, state that limitation honestly.

In that case, proactively checkpoint after every meaningful milestone and before starting another substantial task.

Do not depend on an emergency checkpoint alone. Regular checkpoints are mandatory.

If a quota limit prevents uploading, report that the latest work is NOT available to the next programmer.

Never claim an automatic save occurred without verification.

## 7. Mandatory CURRENT_WORK.md

Each active development branch must maintain a CURRENT_WORK.md file containing:

PROJECT:
REPOSITORY:
CURRENT VERSION:
ACTIVE BRANCH:
LATEST PUSHED COMMIT:
CURRENT PROGRAMMER:

COMPLETED WORK:
- Actual changes completed.

WORK IN PROGRESS:
- Unfinished changes and their status.

FILES CHANGED:
- Relevant source files.

TEST RESULTS:
- Tests actually executed.
- Passes and failures.
- Untested areas.

KNOWN PROBLEMS:
- Bugs, blockers, missing dependencies, or access issues.

PROTECTED WORK:
- Saves, compatibility requirements, holds, and restrictions.

EXACT NEXT STEPS:
- What the next programmer should do first.

This record must accompany the code on the same pushed branch.

## 8. Taking over another programmer's work

When Claude, Vibe, or GPT reaches its usage limit:

The replacement programmer must:

1. Retrieve the current GitHub branch and commit.
2. Read CURRENT_WORK.md.
3. Inspect the actual existing code.
4. Verify the checkpoint's status.
5. Continue unfinished work without recreating completed work.
6. Preserve existing instructions and user approvals.
7. Continue regular GitHub checkpointing.

Never assume the latest work was pushed. Verify it.

## 9. Honest reporting

Every development handoff must identify:

- Who performed the work.
- What code actually changed.
- Which branch received the changes.
- The verified pushed commit.
- What tests actually ran.
- What remains unfinished.
- Whether the next programmer can resume immediately.

If GitHub writing fails, report the failure.

If pull-request creation fails but branch pushing succeeds, report those as separate results.

Never claim a test, upload, merge, deployment, or completed implementation that did not occur.

## 10. Jason's authority

Jason controls:

- Approved development scope.
- Major design decisions.
- Merging completed work.
- Deployment and publication.
- Changes to protected features.
- Project ownership and reassignment.

All existing project-specific instructions and holds remain in force.

END GHC HANDOFFv4
