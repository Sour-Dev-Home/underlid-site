// The start page's one script (PRIVACY.md speaks of one): a stage lowers the lid and draws its waves.
import { lineOf, pathOf, STAGES, type Stage } from "./waves.ts";

const night = document.querySelector<HTMLElement>("[data-stage]")!;
const paths = [...night.querySelectorAll<SVGPathElement>("path[data-row]")];
const drawn = night.querySelector<HTMLElement>(".waves")!;

for (const choice of night.querySelectorAll<HTMLInputElement>("input[name=stage]")) {
  choice.addEventListener("change", () => {
    const stage = STAGES.find((one) => one === choice.value) as Stage;
    night.dataset.stage = stage;
    for (const path of paths) path.setAttribute("d", pathOf(lineOf(stage, path.dataset.row as "brain" | "eyes"), 1000, 120));
    // Begins the drawing again: reading a size makes the browser notice that the class was gone.
    drawn.classList.remove("draw");
    void drawn.offsetWidth;
    drawn.classList.add("draw");
  });
  // After "back" a browser can bring an old choice along, without telling.
  if (choice.checked && choice.value !== night.dataset.stage) choice.dispatchEvent(new Event("change"));
}
