# Jojo’s CPU Adventure

An open-source, interactive 3D motherboard and CPU lesson for curious learners aged 8 and up.

Explore the motherboard, open the CPU, follow an instruction, and discover how tiny electronic circuits can add numbers. Built as a single self-contained HTML file that runs in a browser, including offline.

## Start exploring

Download `index.html` and open it in a modern browser. No installation, account, build tools or external libraries are required.

If this repository has GitHub Pages enabled, open its website link in the repository’s **About** section.

## Four learning depths

| Level | Explore |
| --- | --- |
| Explorer | Motherboard, CPU socket and package, RAM, PCIe, SSD, power regulation, ports, chipset, firmware and cooling |
| Engineer | Silicon die, cores, cache, memory controller and interconnects |
| Computer Scientist | Registers, control unit, decoder, ALU, clock, pipeline and fetch–decode–execute |
| Microscope | Logic gates, transistors, voltage states, binary, bytes and binary addition |

## Activities

- Rotatable and zoomable 3D teaching models with clickable labels.
- Isolate components, separate layers and move between learning depths.
- 28 discoveries with contextual mini-missions.
- Step-by-step `7 + 5` addition, including binary carries.
- A toy `ADD R0, R1, R2` instruction with fetch, decode, execute and write-back.
- A simplified three-stage pipeline simulation.
- A four-bit number builder and AND, OR, XOR and NOT playground.
- A scored 10-question quiz with explanations and answer review.
- Browser-local learning progress and best quiz score.

## Controls

- **Mouse:** drag the model to rotate; scroll to zoom; click labels to select parts.
- **Touch:** drag to rotate; pinch to zoom; tap labels or component buttons.
- **Keyboard:** focus the model, then use arrow keys to rotate and `+` / `−` to zoom. Tab through the buttons and use Enter or Space to activate them.
- **Simulations:** use Play, Pause, One step, Restart and the pace selector.
- **Reset:** Reset view restores the camera; Reset learning progress clears saved discoveries, missions and best score after confirmation.

The component buttons offer an alternative to selecting labels in the model.

## Privacy and offline use

The lesson has no login, advertising, analytics or application server. Its code does not send learning progress anywhere. It uses browser local storage; when storage is unavailable, progress lasts for the current visit. Clearing browser data can remove progress. Progress does not sync across devices, browsers or site addresses.

The app includes only the name “Jojo,” with no surname or full name. External learning-source links require internet. Hosting providers have their own privacy practices.

## Educational model notes

The 3D scenes are simplified conceptual models, not replicas of a specific commercial motherboard or CPU. Shapes, colours, sizes and exploded layers are learning aids.

The four-core single-die CPU and shared cache are examples. Actual processors vary, including chiplets, different cache arrangements and more complex pipelines. Core blocks show functions, not a physical silicon floorplan.

The pipeline uses three simplified stages. Real instructions can take different amounts of time, overlap and stall. One clock tick does not always equal one completed instruction.

The transistor demonstration is a conceptual nMOS switch. Real CMOS logic combines nMOS and pMOS devices. A transistor’s gate terminal is not the same thing as a complete logic gate. Voltage ranges represent binary states; exact thresholds depend on the circuit.

Use the models for learning, not as hardware disassembly instructions.

## Run and publish

This repository contains:

```text
index.html   Complete lesson, styles, content and 3D renderer
README.md    Project guide
LICENSE      MIT licence
```

To publish through GitHub Pages:

1. Keep these files at the top level of a public repository.
2. Open **Settings → Pages**.
3. Set **Source** to **Deploy from a branch**.
4. Choose **main** and **/ (root)**, then save.
5. When deployment completes, open the website URL shown in Pages settings.

No dependency installation or build step is needed.

## Validation

Browser checks covered all 28 lesson challenges, correct and incorrect quiz scoring, progress persistence and reset, model hotspot selection, mouse and keyboard rotation, isolate/explode controls, simulation stepping and playback, binary construction, and all input combinations for the four logic gates.

Desktop and narrow mobile layouts were inspected, with horizontal overflow checks at 390 px and 320 px. This is not a claim of exhaustive browser compatibility or a formal accessibility audit. Physical-device touch testing and further accessibility improvements are welcome.

## Contributing

Corrections, clearer explanations, accessibility improvements and better teaching visuals are welcome. Open an issue describing the problem or submit a pull request.

Please preserve the single-file offline experience, keep explanations age-appropriate, distinguish analogies from physical facts, and avoid adding children’s personal information or tracking.

For changes, check desktop and mobile layouts, keyboard controls, all affected activities, quiz scoring and offline operation. Contributions are welcome under this project’s MIT licence.

## Learning references

- [Arm: CPU architecture](https://www.arm.com/architecture/cpu)
- [Arm: a tour of the Cortex-M3 core](https://developer.arm.com/community/arm-community-blogs/b/architectures-and-processors-blog/posts/a-tour-of-the-cortex-m3-core)
- [Intel: processor technologies](https://www.intel.com/content/www/us/en/support/articles/000006513/processors.html)

These are background references, not endorsements. Linked third-party material remains subject to its own terms.

## Licence

This project is released under the [MIT License](LICENSE).
