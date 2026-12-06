---
description: Analyze the supplied reference video into timestamped
  shots, keyframes, colors, composition, particle behavior, and a
  measurable recreation plan.
name: visual-reference-analysis
---

# Visual Reference Analysis Skill

## Inputs

Primary reference: `reference/reference.mp4`.

## Workflow

1.  Verify the file exists and inspect duration, dimensions, frame rate
    and audio.
2.  Extract a contact sheet and selected frames at meaningful intervals;
    use FFmpeg if available.
3.  Watch/inspect the sequence in order. Do not infer unseen frames from
    a single still.
4.  Build a timestamped table: time range, dominant composition, colors,
    subject, particle motion, text/decorations, transition.
5.  Separate:
    -   Observed facts directly supported by frames.
    -   Interpretations of likely animation techniques.
    -   New interaction features requested for the web version.
6.  Identify keyframes for visual comparison and save them under
    `reference/analysis/`.
7.  Update `PROJECT_SPEC.md` or create
    `reference/analysis/SHOT_BREAKDOWN.md` with evidence and
    uncertainty.

## Rules

-   Never invent exact timing, particle counts, font names, or shader
    techniques from appearance alone.
-   If a detail is ambiguous, mark it as uncertain and propose a
    testable approximation.
-   Preserve the original visual hierarchy and pacing before adding
    enhancements.
-   Do not use the reference video itself as the finished page's main
    rendering.
